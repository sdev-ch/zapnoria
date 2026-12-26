#!/usr/bin/env bash
set -euo pipefail
outcome="$1"
attempt="$2"
prefix="$RUNNER_TEMP/runtime-$attempt"
state=$(cat "$prefix.state" 2>/dev/null || true)
if [ "$outcome" != failure ] && [ "$outcome" != cancelled ]; then echo false; exit 0; fi
if [ "$state" = external-provider-death ] &&
   ! grep -Eiq 'AssertionError|FAILURES!!!|INSTRUMENTATION_STATUS_CODE: -2' "$prefix.log" &&
   grep -Fq 'depends on provider com.google.android.gms/.fonts.provider.FontsProvider in dying proc com.google.android.gms.persistent' "$prefix-logcat.txt"; then
  echo true; exit 0
fi
if [ "$state" = failed ] || grep -Eiq 'AssertionError|FAILURES!!!|Process crashed|INSTRUMENTATION_FAILED|INSTRUMENTATION_STATUS_CODE: -2' "$prefix.log" 2>/dev/null; then echo false; exit 0; fi
case "$state" in
  infrastructure|started|'') echo true ;;
  *) echo false ;;
esac
