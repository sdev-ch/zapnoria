#!/usr/bin/env bash
# Exit nonzero for any real test failure. Retry only a disconnected/failed emulator.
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
# ADB state can change while Gradle prepares the APK.
set +e
gradle -p android :app:connectedDebugAndroidTest "-Pandroid.testInstrumentationRunnerArguments.expectedTv=$expected" 2>&1 | tee "$log"
rc=${PIPESTATUS[0]}
set -e
if [ "$rc" -eq 0 ]; then echo passed > "$state"; exit 0; fi
if grep -Eiq 'not online|device offline|no connected devices|device.*not found|emulator.*disconnected' "$log" && ! grep -Eiq 'AssertionError|[1-9][0-9]* tests completed, [1-9][0-9]* failed|There (was|were) [1-9][0-9]* failures' "$log"; then
  echo infrastructure > "$state"
else
  echo failed > "$state"
fi
exit "$rc"
