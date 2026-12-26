# Zapnoria 0.1.3 — Critical audit, 26 December 2026

## Verified baseline
Run [51892751962](https://github.com/sdev-ch/zapnoria/actions/runs/51892751962): web, Pages, Android compile/lint/unit, Android TV API 34 and phone API 35 runtime, Windows installation/portable and public-preview all succeeded. Release v0.1.3-preview.1 has eight assets. No stable signed-store release. Android 16 runtime remains unverified.

## Critical gaps
* Native player but local WebView libraries: UI is not fully native; physical focus/overscan, typography, audio and latency acceptance required.
* Buffer recovery lacks user-facing evidence. Per-tune local startup, first frame, rebuffer time/count and recovery attempt metrics; live offset when provided, selected rendition metadata (not measured throughput). Seeking may contribute to post-ready buffer events. Web reports actual buffer, resolution, dropped/total frames for the active pane. No analytics transmission.
* Android quality choice: automatic, 720p ceiling, 480p data saver, preserved multiview constraints. These are track selection preferences; single-rendition feeds and provider limitations may override the intended saving. Return to manifest default live position only for live media. No guaranteed lower latency.
* Remote: repeat channel/volume, invalidate queued commands when reconnecting. Existing QR and encrypted local pairing store retained; HMAC does not provide TLS confidentiality. Actual phone-TV Wi-Fi and camera tests pending.
* Four simultaneous real streams, cold start and zapping p50/p95 on low-memory hardware, playlist persistence on power cycle, Android 16 edge-to-edge and store signing are not certified. Avoid invented performance claims.
* Security: prior Windows build logged 8 npm audit findings (7 moderate, 1 high); dependency reachability/patch review needed; no blind force upgrades.
* Local metrics are not an end-to-end network benchmark. A measured acceptance matrix should include 100 channel changes on known authorized streams, 30 minutes dual/quad, loss/recovery, remote latency, memory and CPU. Do not collect channel URLs or credentials.

## Changes / gate
Preview 2 preserves application version 0.1.3, previous releases and all existing features. Tests for health counters and quality ceilings, Web diagnostic fixture screenshot, full previous acceptance pipeline. Native diagnostics must still be tested on physical devices; candidate deployment is separate from immutable binary release.
References: https://developer.android.com/media/media3/exoplayer/analytics and https://developer.android.com/media/media3/exoplayer/track-selection .

### Runtime validation infrastructure
Preview 2 attempt 2: TV passed, phone emulator disconnected twice. Runtime jobs now install the actual preview APK and instrumentation APK from the successful build job, with SHA-256 receipts, no concurrent Gradle compilation, bounded QEMU memory/cores, all five tests mandatory and explicit Android instrumentation success markers. Infrastructure retries remain bounded; no weakened gate. No application change on main for this infrastructure repair. Web test predicates use actual function syntax instead of string eval; CSP unchanged.
