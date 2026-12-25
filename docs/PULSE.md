# PULSE — 0.1.0 UX overhaul (candidate)

## User acceptance feedback
Preview 2 played TV streams and sample media on a physical TV, but the remote navigation, settings, mobile rotation and playlist retention were inadequate. This candidate must not replace the previous public preview until its acceptance gates pass.

## Benchmark (documentary, not measured)
| Reference | Observed/documented capability | PULSE design decision |
| --- | --- | --- |
| [Zattoo Android TV](https://zattoo.com/ch/en/devices/tv-streaming-app-android-googletv) | Directional zapping and channel numbers | Direct channel screen, overlay list, remote number input |
| [TiviMate](https://play.google.com/store/apps/details?id=ar.tvplayer.tv) | Remote-first IPTV, multiview, parental controls | 2/4 view, active audio, settings PIN |
| [Sparkle TV](https://www.sparkleplayer.com/) | Channel guide, source management, remote customization | Contextual channel drawer, categories, optional controls |
| [VLC Android](https://docs.videolan.me/vlc-user/android/3.X/en/more/settings/extra_video.html) | Touch gestures, local playback, volume/brightness controls | Native document picker, gesture detector, local audio/video |
| [Android TV navigation](https://developer.android.com/training/tv/get-started/navigation) | D-pad reachability, visible focus, Back behavior | Native drawer, focus ring, context-sensitive directional keys |

Multiview is not unique; competing on interaction quality, free features and measured performance is the goal.

## Native TV remote map
In fullscreen single view: Up/Down change channel; Left or OK opens channel list without stopping playback; Right opens controls. Channel +/- and media next/previous are supported where present. Menu/Guide opens the list; Info opens controls. Number keys choose a channel after a short delay or OK. Back closes the current drawer/controls, then multiview, then playback, then the app screen. In 2/4 view arrows select a pane; OK opens the channel list for that pane. Only the selected pane is audible. Red/green/yellow request 1/2/4 panes; blue opens controls when those keys exist. These are optional shortcuts: a basic five-way D-pad is sufficient. Controls are native views, not Web overlays. Decoder and subscription limits can restrict concurrent streams; four panes are experimental. 
## Phone
Separate device profile and adaptive portrait/landscape UI. Native player uses touch gestures: tap controls, double tap or horizontal fling seeks when possible or changes live channel, left/right vertical gestures adjust brightness/volume. Local media uses Android's system document picker. File picker availability varies on TV. Radio is a separate category.
## Persistence & security
Public M3U is remembered by default; on Android, checked M3U sources (including credential-bearing URLs) are saved with Android Keystore AES-GCM and atomic app-private files. Xtream/Basic private credential retention is opt-in. Web and Windows still exclude private sessions from plaintext persistence; encrypted vault remains available. Six-digit settings PIN uses salted PBKDF2, with a short lockout after repeated failures. This is a local settings guard, not a system-level parental control or content-rating system. Keep an encrypted vault backup before uninstalling. Preview builds may use different debug signing keys until an optional dedicated preview signing key is configured.
## Architecture
Shared parser/guide/settings model, device-specific CSS profiles and native Media3 playback. DeviceLibrary.java owns encrypted storage. MainActivity.java currently still owns native playback orchestration: future extraction into smaller remote, playback, multiview and touch modules remains technical debt. Locale dictionaries live in web/locales, Android resources and site/launch.js. English and French are the main translations; other languages cover core controls, not all strings. 
## Acceptance gates
- Automated: existing unit/Chromium tests, simulated TV D-pad/dropdown, tab visibility, remembered lists across reload, PIN, mobile rotation, radio and local picker bridge. Android assembleDebug + lint and Windows installer/portable smoke test. Simulation does not test Android hardware.
- Physical Android TV: test five-way remote only, 20 channels without losing the list, settings tabs and dropdowns, resume saved source after app close and device reboot, local files, radio, two and four live streams for 20 minutes, single audio, recovery from failed decoder and connection limit.
- Phone: portrait/landscape during playback and settings, tap/double tap, slow/fast horizontal gestures, vertical brightness/volume, files, back and system controls.
- Performance: compare identical authorized channels, same hardware/network, cold/warm zapping p50/p95 (20+ transitions), focus response p95, memory and frame drops, 1/2/4 panes. Native Logcat ZapnoriaPerf records first_frame_ms without URLs. No measured benchmark claimed yet. Target: UI focus visibly responds within 100 ms p95; tune time depends on source and hardware; aim for p50 < 2 s with suitable HLS. No guaranteed latency.
- Release: no public upgrade before tests are checked; do not overwrite existing release assets.
## Stores
[Android TV quality](https://developer.android.com/develop/adaptive-apps/quality-guidelines/tv-app-quality) and [target API](https://developer.android.com/google/play/requirements/target-sdk): check current requirements, AAB, production signing, API level, Play Console, privacy/Data safety and TV acceptance before submission. API 35 preview is not a claim of current mobile Play eligibility. [Microsoft Store Win32](https://learn.microsoft.com/en-us/windows/apps/distribute-through-store/how-to-distribute-your-win32-app-through-microsoft-store): choose MSIX or compliant signed EXE, Partner Center and certification. [Apple](https://developer.apple.com/app-store/review/guidelines/): iPhone later, shared protocol model with AVPlayer/SwiftUI-specific UX and Apple testing; not in PULSE scope.

## Expanded quality contract

See [BENCHMARK.md](BENCHMARK.md) for 11 product references, requirements, performance protocol and explicit backlog. Preview 3 now requires Android phone and TV emulator instrumentation in addition to existing build and browser tests. Physical devices remain a separate acceptance gate.
