#!/usr/bin/env bash
# Instrument the exact APK produced in the android job. Do not run Gradle beside QEMU.
set -euo pipefail
expected="$1"
attempt="$2"
state="$RUNNER_TEMP/runtime-$attempt.state"
log="$RUNNER_TEMP/runtime-$attempt.log"
echo started > "$state"
adb start-server
if ! timeout 90 adb wait-for-device; then echo infrastructure > "$state"; exit 1; fi
ready=false
for i in $(seq 1 30); do
  if [ "$(adb get-state 2>/dev/null || true)" = device ] && [ "$(adb shell getprop sys.boot_completed 2>/dev/null | tr -d '\r' || true)" = 1 ]; then ready=true; break; fi
  sleep 2
done
if [ "$ready" != true ]; then echo infrastructure > "$state"; exit 1; fi
mapfile -t app < <(find "$RUNNER_TEMP/runtime-app" -type f -name '*.apk')
mapfile -t tests < <(find "$RUNNER_TEMP/runtime-test" -type f -name '*.apk')
test "${#app[@]}" -eq 1
test "${#tests[@]}" -eq 1
sha256sum "${app[0]}" "${tests[0]}" > "$RUNNER_TEMP/runtime-$attempt-apk-sha256.txt"
set +e
{ adb install -r -t "${app[0]}" && adb install -r -t "${tests[0]}" && timeout 600 adb shell am instrument -w -r -e expectedTv "$expected" -e class org.zapnoria.tv.PulseRuntimeTest org.zapnoria.tv.test/androidx.test.runner.AndroidJUnitRunner; } 2>&1 | tee "$log"
rc=${PIPESTATUS[0]}
set -e
expected_count=$(grep -c '@Test public void' android/app/src/androidTest/java/org/zapnoria/tv/PulseRuntimeTest.java)
test "$expected_count" -ge 5
if [ "$rc" -eq 0 ] && grep -Eq "OK \\($expected_count tests?\\)" "$log" && grep -q 'INSTRUMENTATION_CODE: -1' "$log" && ! grep -Eiq 'FAILURES!!!|INSTRUMENTATION_FAILED|Process crashed|AssertionError' "$log"; then
  if [ "$expected" = false ]; then
    mapfile -t remote < <(find "$RUNNER_TEMP/runtime-remote" -type f -name '*.apk')
    mapfile -t remote_test < <(find "$RUNNER_TEMP/runtime-remote-test" -type f -name '*.apk')
    test "${#remote[@]}" -eq 1
    test "${#remote_test[@]}" -eq 1
    sha256sum "${remote[0]}" "${remote_test[0]}" >> "$RUNNER_TEMP/runtime-$attempt-apk-sha256.txt"
    adb shell am force-stop org.zapnoria.tv
    set +e
    { adb install -r -t "${remote[0]}" && adb install -r -t "${remote_test[0]}" && timeout 180 adb shell am instrument -w -r -e class org.zapnoria.remote.RemoteLayoutTest org.zapnoria.remote.test/androidx.test.runner.AndroidJUnitRunner; } 2>&1 | tee -a "$log" > "$RUNNER_TEMP/runtime-$attempt-remote.log"
    rc=${PIPESTATUS[0]}
    set -e
    cat "$RUNNER_TEMP/runtime-$attempt-remote.log"
    if [ "$rc" -ne 0 ] || ! grep -Eq 'OK \(1 test\)' "$RUNNER_TEMP/runtime-$attempt-remote.log" || ! grep -q 'INSTRUMENTATION_CODE: -1' "$RUNNER_TEMP/runtime-$attempt-remote.log" || grep -Eiq 'FAILURES!!!|INSTRUMENTATION_FAILED|Process crashed|AssertionError' "$RUNNER_TEMP/runtime-$attempt-remote.log"; then
      if [ "$(adb get-state 2>/dev/null || true)" != device ] && ! grep -Eiq 'AssertionError|FAILURES!!!' "$log"; then echo infrastructure > "$state"; else echo failed > "$state"; fi
      exit 1
    fi
  fi
  echo passed > "$state"; exit 0
fi
adb logcat -d -t 300 > "$RUNNER_TEMP/runtime-$attempt-logcat.txt" 2>/dev/null || true
if { [ "$(adb get-state 2>/dev/null || true)" != device ] || grep -Eiq 'not online|device offline|no connected devices|device.*not found|emulator.*disconnected' "$log"; } && ! grep -Eiq 'AssertionError|FAILURES!!!' "$log"; then
  echo infrastructure > "$state"
else
  echo failed > "$state"
fi
exit 1
