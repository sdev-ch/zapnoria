# PULSE — Competitive benchmark and acceptance contract
Reviewed: 2026-12-25. Documentary feature analysis, not hands-on comparative timings. No provider affiliation. Source URLs below are official project/product documentation. Do not copy competitor assets.

## Reference set and design opportunities
| Reference | Documented strengths | Zapnoria action |
|---|---|---|
| [TiviMate](https://play.google.com/store/apps/details?id=ar.tvplayer.tv) | TV-first remote, EPG, multiview, recording, parental controls, catch-up | In-player channel overlay, focus states, multiview, settings PIN now; advanced EPG/catch-up/PVR backlog |
| [Sparkle TV](https://www.sparkleplayer.com/) | Remote customization, timeshift, VOD, multiple sources, Play Next | Contextual buttons now; key mapping, reminders, timeshift and Android home integration backlog |
| [OTT Navigator](https://faq.ott-nav.com/) | Channel grouping, profiles, playback controls, backup, archive, search | Channel search, last channel, settings lock, track options now; per-channel locks, duplicate folding and provider profiles backlog |
| [iMPlayer](https://implayer.tv/) | TV/mobile variants, cloud management, EPG, recording, multiview | Separate profiles now; opt-in synchronization and VOD resume backlog |
| [Zattoo](https://zattoo.com/ch/en/devices/tv-streaming-app-android-googletv) | Directional zapping, number entry, simple direct viewing | Direct live library, channel drawer, number entry, Back stack |
| [Televizo](https://play.google.com/store/apps/details?id=com.ottplay.ottplay) | Phone/tablet/TV, selectable video/audio/subtitle tracks | Native audio/subtitles and gesture playback; video quality selection backlog |
| [VLC](https://docs.videolan.me/vlc-user/android/3.X/en/video/video_player.html) | Touch gestures, speed, media tracks, PiP, lock, sleep timer, sync | Gestures, speed, local documents, picture modes now; gesture lock, PiP, subtitle delay and sleep timer backlog |
| [Kodi IPTV Simple](https://kodi.wiki/view/Add-on:PVR_IPTV_Simple_Client) | M3U/XMLTV, radio, unicast/multicast | Radio category and guides now; multicast engine, recordings and network media backlog |
| [Just Player](https://github.com/moneytoo/Player) | Lightweight ExoPlayer, resize, subtitle integration, touch zoom | Native Media3 and resize modes now; pinch zoom and subtitle files backlog |
| [Jellyfin](https://jellyfin.org/clients/) | Open ecosystem with device-specific clients and personal media server | Local media now; optional authorized NAS/DLNA/media-server integration backlog |
| [Google TV](https://support.google.com/googletv/answer/10267283) | Lean-back discovery and content organization | Resume last channel now; Android recommendations and launcher integration backlog |
| [Android TV design](https://developer.android.com/design/ui/tv/guides/foundations/design-for-tv) / [focus system](https://developer.android.com/design/ui/tv/guides/styles/focus-system) | 10-foot viewing, visible focus and D-pad navigation | High contrast, sparse controls, bounded lists, contextual Back and motion respecting OS settings |

## Requirement register (P0 = release/acceptance blocker; P1 = next hardening; P2 = expansion)
| ID | Priority | Acceptance criterion | Evidence |
|---|---|---|---|
| TV-01 | P0 | Fresh boot opens channel library without promotional landing; empty state leads to source setup | browser bridge + physical |
| TV-02 | P0 | Every visible control reachable using only 5-way D-pad and Back; no focus trap in dropdowns/dialogs | browser + emulator + physical |
| TV-03 | P0 | In fullscreen Up/Down tune, Left/OK opens list without stopping media, Right controls; Back closes top layer | native emulator + physical |
| TV-04 | P0 | Current channel remains highlighted; selecting same channel avoids retune | native + physical |
| TV-05 | P0 | Categories and search accessible without leaving playback; all channels of same media type reachable from filtered view | browser bridge + physical |
| TV-06 | P0 | Number entry validated, no overflow, wrap at ends | JVM + physical |
| TV-07 | P0 | Last channel toggle and resume strip | native emulator + browser |
| TV-08 | P0 | 2/4 panes navigable; only active pane audible; graceful error if decoder/provider rejects | JVM + emulator 2-view + physical 2/4-view |
| TV-09 | P1 | Optional remote shortcuts configurable and documented, basic D-pad always sufficient | manual |
| TV-10 | P1 | Rich channel info with current/next program, favorite/recent filters and accessibility labels | manual |
| MOB-01 | P0 | Portrait and landscape retain active section; no unreachable controls or horizontal overflow | browser + physical |
| MOB-02 | P0 | Tap, double-tap, horizontal fling, vertical volume/brightness; system back and accessibility preserved | physical |
| MOB-03 | P1 | Gesture lock, PiP, safe inset/notch, pinch resize and gesture feedback | physical |
| MOB-04 | P1 | Persistent local video position, media-session integration, audio focus/background audio | physical |
| UX-01 | P0 | 7 settings tabs with inactive forms retained while switching | browser |
| UX-02 | P0 | Theme-aware focus and quiet AIO vector signature; no motion forced on reduced-motion setting | browser + physical |
| UX-03 | P0 | TV transitions limited to short opacity/translation/scale; no animated shader/glow on list focus | source review + physical |
| UX-04 | P1 | Native TV and mobile screens split into small testable components; WebView is not final native architecture | review |
| UX-05 | P1 | 10-foot readability at 720p/1080p/4K; minimum touch targets and contrast WCAG 2.2 AA | visual + physical |
| MEDIA-01 | P0 | Real local video first frame on Android runtime; media selector and radio route | emulator + browser bridge |
| MEDIA-02 | P0 | Audio and subtitle selection, picture format, speed only where seekable, stream info without secret URLs | native build + physical |
| MEDIA-03 | P1 | Network interruption recovers without infinite retry or black screen; explicit decoder error/fallback | network fault test |
| MEDIA-04 | P1 | Compare HLS adaptive bitrate, DASH, MPEG-TS, RTSP, audio-only, subtitles, aspect ratios | authorized fixtures |
| MEDIA-05 | P1 | Live timeshift/catch-up only if source supports and authorized, recording quota and consent | provider test |
| MEDIA-06 | P2 | UDP/RTP multicast, SMB/DLNA, cast, HDMI devices where applicable | physical |
| DATA-01 | P0 | M3U source retention on Android restart, private data not in plaintext export | browser bridge + native Keystore |
| DATA-02 | P0 | Native AES-GCM authenticated round trip and ciphertext not containing secret | emulator |
| DATA-03 | P0 | Corrupt library fails closed; existing data not overwritten on decryption error | emulator/manual |
| DATA-04 | P0 | PIN locks settings after leaving and reload; invalid PIN fails; credentials not in logs | browser + review |
| DATA-05 | P1 | Per-channel rating lock, family profiles, permission recovery/backup | physical |
| DATA-06 | P1 | 20k playlist, 64 MiB decompressed XMLTV cap, filter by channel and time; stale guide visible | stress tests |
| DATA-07 | P1 | Imports cancellable, transactional replacement, duplicate detection and source refresh rollback | failure injection |
| I18N-01 | P0 | Independent locale files; no missing keys crash; French/English and Arabic MA/RTL | syntax + browser |
| I18N-02 | P1 | Complete translation coverage of landing/native/player, native locale resources, long/RTL text | catalog review |
| PERF-01 | P0 | Bound TV rendered tiles to 24; 1200 channels still accessible in native bridge | browser stress |
| PERF-02 | P1 | First-frame latency p50/p95 measured on same authorized streams and hardware | physical bench |
| PERF-03 | P1 | Focus response p95 <=100 ms target, no unbounded memory after 200 zaps | physical bench |
| PERF-04 | P1 | 20 minutes single/dual/quad, frame drops and memory recorded, no crash | physical bench |
| PERF-05 | P1 | Startup cold/warm, low-memory recovery, offline import, no busy UI for network calls | physical bench |
| WEB-01 | P0 | Landing, demo, HTTPS revision, links; direct downloads resolve only to complete public release | web + Pages |
| WEB-02 | P0 | Web does not claim native-only protocols; existing WebM and demo, CORS errors explained | Chromium |
| WIN-01 | P0 | Native Windows runner: both EXEs, install, start, uninstall, portable, hashes and signature report | CI |
| WIN-02 | P1 | Win10/11 physical, DPI 100/150/200%, codec/network coverage, Microsoft Store submission | physical |
| REL-01 | P0 | Immutable preview tag, APK and EXEs from same commit; verify hashes and assets | CI |
| REL-02 | P0 | Android compile/lint/JVM, Android phone+TV emulator, Web regression, Windows smoke, public Pages checks all pass before public preview upload | CI |
| REL-03 | P1 | Persistent preview signing certificate and production signing, reproducible dependency locks, SBOM and store readiness | audit |
| REL-04 | P2 | iPhone/iPad/Apple TV native design after Android acceptance; no claim of existing app | backlog |

## Benchmark protocol
Use one low-end Android TV (2 GB if available), one capable TV/box, one mid-range Android phone and Windows 10/11. Use the exact same authorized channels and local test videos for each player; record device model, Android version, build ID, Wi-Fi/Ethernet, codec, bitrate, provider connection limit and test date. 30 cold and 30 warm starts; 50 channel changes in randomized fixed order; 200 rapid zaps for stability; 20-minute 1/2/4 playback; 100 D-pad interactions. Report p50/p95 rather than best case; distinguish startup from first-frame tune time, report failures separately, no invented measurement. For UI frame timing use Android gfxinfo/Perfetto; for memory dumpsys meminfo; first-frame Logcat ZapnoriaPerf is URL-free. CI emulator results are not measurements of physical hardware.

## Current candidate vs backlog
PULSE adds short theme-aware native transitions, channel search/last channel, tracks, aspect ratio, speed and stream info, resume strip and full same-media lineup. Existing Preview 2 remains available. The first PULSE PR failed Android Java forward-reference compilation; the correction uses a method reference and isolates remote arithmetic in RemoteNavigation. New JVM and instrumented tests are gates; full physical playback, native architecture modularization, complete translations, timeshift, recording, network media and stores are not yet delivered. No benchmarks claim to outperform a commercial product until measured.

### Visual audit of CI capture (PULSE)
The first CI screenshots revealed a narrow metadata grid cell in TV list view and a clipped nine-item phone navigation rail. The follow-up uses explicit TV row placement and six mobile destinations including a More dialog; the mobile test checks that the rail fits and the secondary guide is reachable by touch. These are UI checks, not a physical-device accessibility certification.
