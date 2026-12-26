# Changelog

## 0.1.4 — One media universe (preview candidate)
- Integrate Browser, Cast and Windows Remote with Android TV and Android player.
- Prioritize the selected HTML5 media source; confirmed TV/radio library additions.
- New responsive suite landing and unified downloads, including Browser APK and Chrome ZIP.
- Retain mandatory native HLS/zapping, MultiView, Remote, Browser and Web/Windows checks; verify the deployed revision and complete release assets.
- Preserve original playback by default, optional resource-aware Signal, and previous public releases.


## 0.1.1 — PRISM candidate

- Real web/Windows 1/2/4-view, selected audio, active-pane zapping, resource cleanup.
- Glass player, side drawer, theme-aware creator signature, reduced motion support.
- Version alignment, complete-release discovery and guarded emulator infrastructure retry.
- Public binaries remain gated on the exact commit passing CI. See docs/PRISM.md.

## 0.1.0 — PULSE candidate

- Device-specific TV and phone profiles, native channel drawer, remote shortcuts and experimental 2/4-view.
- Android encrypted playlist retention, optional private credential persistence, settings PIN and seven configuration tabs.
- Radio and native local media; mobile playback gestures and adaptive layout.
- Separate core locale dictionaries and new angular Z identity. Existing public releases retained.
- Candidate validation is required; see [PULSE](docs/PULSE.md).

## 0.1.0 — Aurora, consolidated pre-release candidate

- Retains the previous local Aurora prototype: responsive web/TV/mobile UI, demo, themes, sounds, Xtream live and movies, HTTP Basic playlist import, M3U, XMLTV, private sessions, encrypted vault, favorites, history and channel management.
- English default, French UI catalog and native Android string resources; runtime language switch.
- Imported configurations and restored vault sources remain private; credential-like URLs are excluded from plain persistence/export. Native fetch blocks HTTPS downgrade and reports HTTP status; Basic redirects remain rejected.
- Unified version 0.1.0, Android versionCode 3. Local preview labels 0.1.1 are not public releases.
- Repository documentation, explicit local acceptance gates, GitHub Pages manual deployment and draft signed release.
- No verified native APK or live stream validation in this environment. See docs/AUDIT.md.

### Windows distribution consolidation (still 0.1.0, unpublished)

- Dedicated Electron desktop shell using the shared web UI, English/French native menus and keyboard shortcuts.
- Assisted NSIS offline installer and portable x64 packaging, icon, shortcuts and uninstaller configuration.
- Bounded native desktop playlist/API import, Basic HTTPS only, same-origin redirects, restricted IPC.
- Windows CI build and install/launch/uninstall smoke script; draft release assets, hashes and signature report.
- Static download hub generator, double-click preview and Windows acceptance documentation.
- No Windows binary or native test result claimed.

### NOVA preview (same 0.1.0)
- Separate animated landing and actual shared Web player; no custom DNS.
- Add interactive theme controls, optional sound, AIO attribution, provider integration invitation.
- Add real original WebM sample loops, optional Mux HLS test and local video files.
- Add Swiss source references, country XMLTV GZIP selector, bounded on-demand filtering, core translations in nine additional languages.
- Retain existing features and native entrypoints; stage Pages separately and test before deployment.

- NOVA: Arabic language selector uses 🇲🇦 MA (Morocco) on the landing page and player. CI now checks the exact deployed revision and public landing, player and demo media over HTTPS.

- Integrated the official AIO vector logo across the landing page, player, documentation and download portal; added reduced-motion-aware animation.
- Added opt-in CI publication of a public preview release with platform binaries and checksum manifests; kept stable release signing gates.

### NOVA — quiet credits and Swiss WebTV
- Original AIO vector paths embedded in theme-aware About controls, with no prominent brand placement.
- Credits for technologies, resource catalogs and GitHub hosting.
- Optional Swiss-provider WebTV preset, filtered to HTTPS/non-DASH entries in the browser; actual playback remains provider-dependent.
- Immutable second public preview tag, app version unchanged.
