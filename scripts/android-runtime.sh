#!/usr/bin/env bash
# Run every instrumentation method in its own process, against the exact built APK.
set -euo pipefail
expected="$1"
attempt="$2"
suite="${3:-player}"
group="${4:-all}"
prefix="$RUNNER_TEMP/runtime-$attempt"
state="$prefix.state"
log="$prefix.log"
echo started > "$state"
: > "$log"
adb_safe(){ timeout --kill-after=5s "$1" adb "${@:2}"; }
classify(){
  local rc="$1" evidence="$2"
  adb_safe 12s logcat -d -t 500 > "$prefix-logcat.txt" 2>&1 || true
  # Android may kill the instrumented process when its external Google fonts provider dies.
  # Require the explicit OS kill reason for this exact package, and no assertion evidence.
  if grep -Fq 'INSTRUMENTATION_RESULT: shortMsg=Process crashed.' "$evidence" &&
     ! grep -Eiq 'AssertionError|FAILURES!!!|INSTRUMENTATION_STATUS_CODE: -2' "$evidence" &&
     grep -F ":$pkg/" "$prefix-logcat.txt" | grep -F 'ActivityManager: Killing ' | grep -Fq 'depends on provider com.google.android.gms/.fonts.provider.FontsProvider in dying proc com.google.android.gms.persistent'; then
    echo external-provider-death > "$state"
  elif grep -Eiq 'AssertionError|FAILURES!!!|INSTRUMENTATION_FAILED|Process crashed|INSTRUMENTATION_STATUS_CODE: -2' "$evidence"; then
    echo failed > "$state"
  # Binder died while the OS was trying to launch instrumentation, before a test began.
  # Do not classify a DeadObjectException inside an actual running test as infrastructure.
  elif grep -Fq 'android.os.DeadObjectException' "$evidence" &&
       grep -Eq 'IActivityManager\$Stub\$Proxy\.startInstrumentation' "$evidence" &&
       grep -Fq 'com.android.commands.am.Instrument.run' "$evidence" &&
       ! grep -Eq '^INSTRUMENTATION_STATUS: test=|^INSTRUMENTATION_STATUS_CODE:' "$evidence"; then
    echo infrastructure > "$state"
  elif grep -Eiq 'INSTRUMENTATION_ABORTED: System has crashed|device offline|device.*not found|not online|no connected devices|emulator.*disconnected' "$evidence" || [ "$(adb_safe 8s get-state 2>/dev/null || true)" != device ]; then
    echo infrastructure > "$state"
  elif [ "$(adb_safe 8s shell getprop sys.boot_completed 2>/dev/null | tr -d '\r' || true)" != 1 ]; then
    echo infrastructure > "$state"
  else
    echo failed > "$state"
  fi
  echo "Runtime failure rc=$rc state=$(cat "$state") evidence=$evidence" >&2
  exit 1
}
adb_safe 20s start-server || { echo infrastructure > "$state"; exit 1; }
adb_safe 90s wait-for-device || { echo infrastructure > "$state"; exit 1; }
ready=false
for i in $(seq 1 20); do
  if [ "$(adb_safe 5s get-state 2>/dev/null || true)" = device ] && [ "$(adb_safe 5s shell getprop sys.boot_completed 2>/dev/null | tr -d '\r' || true)" = 1 ]; then ready=true; break; fi
  sleep 2
done
if [ "$ready" != true ]; then echo infrastructure > "$state"; exit 1; fi
if [ "$suite" = remote ]; then
  appdir=runtime-remote; testdir=runtime-remote-test; pkg=org.zapnoria.remote
  class=org.zapnoria.remote.RemoteLayoutTest
  source=android/remote/src/androidTest/java/org/zapnoria/remote/RemoteLayoutTest.java
  minimum=1
elif [ "$suite" = browser ]; then
  appdir=runtime-browser; testdir=runtime-browser-test; pkg=org.zapnoria.browser
  class=org.zapnoria.browser.BrowserRuntimeTest
  source=android/browser/src/androidTest/java/org/zapnoria/browser/BrowserRuntimeTest.java
  minimum=1
else
  appdir=runtime-app; testdir=runtime-test; pkg=org.zapnoria.tv
  class=org.zapnoria.tv.PulseRuntimeTest
  source=android/app/src/androidTest/java/org/zapnoria/tv/PulseRuntimeTest.java
  minimum=7
fi
mapfile -t app < <(find "$RUNNER_TEMP/$appdir" -type f -name '*.apk')
mapfile -t tests < <(find "$RUNNER_TEMP/$testdir" -type f -name '*.apk')
test "${#app[@]}" -eq 1
test "${#tests[@]}" -eq 1
sha256sum "${app[0]}" "${tests[0]}" > "$prefix-apk-sha256.txt"
set +e
{ adb_safe 90s install -r -t "${app[0]}" && adb_safe 90s install -r -t "${tests[0]}"; } 2>&1 | tee "$prefix-install.log"
rc=${PIPESTATUS[0]}
set -e
if [ "$rc" -ne 0 ]; then classify "$rc" "$prefix-install.log"; fi
# Discover all methods, not a hand-selected subset. The minimum guards accidental deletion.
mapfile -t methods < <(sed -nE 's/^[[:space:]]*@Test public void ([A-Za-z0-9_]+)\(.*/\1/p' "$source")
test "${#methods[@]}" -ge "$minimum"
test "${#methods[@]}" -eq "$(grep -c '@Test' "$source")"
test "${#methods[@]}" -eq "$(printf '%s\n' "${methods[@]}" | sort -u | wc -l)"
# All player tests are covered by four disjoint groups. Unknown/new methods go to core.
if [ "$suite" = player ] && [ "$group" != all ]; then
  selected=()
  for method in "${methods[@]}"; do
    case "$method" in
      launchNativePlaybackAndRemoteDrawer) partition=playback ;;
      continuousAvHlsAfterZapping) partition=hls ;;
      dualViewRendersBothLocalFixtures) partition=dual ;;
      *) partition=core ;;
    esac
    if [ "$group" = "$partition" ]; then selected+=("$method"); fi
  done
  methods=("${selected[@]}")
  test "${#methods[@]}" -gt 0
elif [ "$group" != all ]; then
  echo "Invalid suite/group" >&2; exit 1
fi
passed=0
for method in "${methods[@]}"; do
  receipt="$prefix-$method.log"
  echo "RUN $class#$method" | tee -a "$log"
  adb_safe 15s shell am force-stop "$pkg" >> "$log" 2>&1 || classify 1 "$log"
  adb_safe 15s shell am force-stop "$pkg.test" >> "$log" 2>&1 || classify 1 "$log"
  set +e
  adb_safe 110s shell am instrument -w -r -e expectedTv "$expected" -e class "$class#$method" "$pkg.test/androidx.test.runner.AndroidJUnitRunner" 2>&1 | tee "$receipt"
  rc=${PIPESTATUS[0]}
  set -e
  cat "$receipt" >> "$log"
  if [ "$rc" -ne 0 ] || ! grep -Fq 'OK (1 test)' "$receipt" || ! grep -q 'INSTRUMENTATION_CODE: -1' "$receipt" || ! grep -Fq "INSTRUMENTATION_STATUS: test=$method" "$receipt" || ! grep -q 'INSTRUMENTATION_STATUS_CODE: 0' "$receipt" || grep -Eiq 'FAILURES!!!|INSTRUMENTATION_FAILED|INSTRUMENTATION_ABORTED|Process crashed|AssertionError|INSTRUMENTATION_STATUS_CODE: -2' "$receipt"; then
    classify "$rc" "$receipt"
  fi
  passed=$((passed+1))
  echo "PASS $method ($passed/${#methods[@]})" | tee -a "$log"
done
test "$passed" -eq "${#methods[@]}"
echo "All $passed instrumentation methods passed ($suite)" | tee -a "$log"
echo passed > "$state"
