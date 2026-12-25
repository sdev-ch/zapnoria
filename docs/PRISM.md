# PRISM 0.1.1
## Severe self-audit
PULSE Preview 3 was not published: Android TV emulator disconnected from ADB during connectedDebugAndroidTest. Web, Windows, Android build/lint and phone runtime were successful, and Pages was deployed. The previous release links remained on 0.1.0-preview.2. The earlier UI treated the browser as a secondary platform; this was not acceptable.
## Delivered candidate
- Web/Windows actual independent video sessions (1, 2 or 4), HLS per pane, bounded secondary buffers, active pane audio, previous/next and channel drawer for selected pane, cleanup on close, hidden tab pauses wall. Demo has two original loops and two labeled replay views, not four broadcasters.
- Glass surfaces, short opacity/translation transitions, theme-aware inline AIO SVG and “By AIO / Open source” near wordmark. Reduced motion supported. Native TV retains lighter surfaces.
- Android versionCode 5; 0.1.1 versionName, desktop package and player header aligned. Existing local storage keys preserved. Older debug APK signing may require uninstall; export vault first.
- Latest-complete-release resolution across version numbers; fallback is known public Preview 2, never a guessed future download.
- Android runtime gate retries a disconnected emulator once; actual test/assertion failures still block release.
## Acceptance
Existing tests plus Chromium real decoding in two and four simultaneous panes, exactly one unmuted pane, drawer without pausing, returning to single view and disposal. Existing native phone/TV emulator tests, JVM/Lint and Windows install smoke remain mandatory for public release. New public Pages exact revision checks include wall and creator mark. No physical device or provider throughput claims.
## Remaining
The project is a public preview candidate, not a store-certified or stable signed release. Multiview requires supported codecs, device capacity and provider permission. iOS, full native mobile library, persistent production signing, exhaustive translation, full PVR and physical performance remain open. The old standalone HTML in the repository is a historical snapshot; regenerate from scripts/standalone.cjs for the current source. Use the hosted player for demo files.

## AIO edition — same application version 0.1.1

Zapnoria remains the product. AIO is the studio label, not the name of the player. The original supplied vector is preserved. Player shows only the clickable theme-colored mark. Site and documentation use AIO · Open source, with the creator link in the footer or credits. Browser fullscreen uses the document root and a viewport-filling fallback; each wall pane has a channel chooser. Audio changes mute every pane before activating the selected pane. New automated checks cover per-pane channel replacement, fullscreen geometry, single audio and logo-only signature. The published gallery is generated from the same CI browser screenshots. TV/mobile screenshots are bridge simulations, not photos. Old preview builds are not linked as the new version; the archived releases are retained. No physical TV certification claimed.

## AIO visual correction and startup
AIO is the creator label; Zapnoria is the product. Player controls show the original AIO vector only. Native startup and Web startup use the product mark and local progress indication, without a fixed minimum duration. Native Logcat records startup_ui_ms; the browser records zapnoria:first-render. These measurements do not yet establish comparative physical-device performance. Channel art uses bounded visible-page eager hints and lazy/async decoding, not mass IPTV stream prefetching.
