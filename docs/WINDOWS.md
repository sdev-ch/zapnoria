# Windows distribution — 0.1.0

## End-user experience (after successful build and publication)

1. Open the project's Downloads page or GitHub Releases.
2. Download `Zapnoria-0.1.0-Windows-x64-Setup.exe`, verify publisher/hash, run it.
3. Select English or French. Choose current user (default), optionally select installation location. Follow the NSIS wizard and finish.
4. Start Zapnoria from the desktop or Start menu. Choose Add my playlist, or Launch demo. Ctrl+O opens Settings; Ctrl+H opens Home; Ctrl+F opens Search; F11 toggles full screen.
5. Uninstall in Windows Settings → Apps. Configuration is retained by default so users do not lose their vault. Remove app data manually only if desired, after backing up the encrypted vault.

`Zapnoria-0.1.0-Windows-x64-Portable.exe` runs without the installation wizard. Portable means no install, **not** zero traces or a vault automatically stored beside the executable. It uses local app storage. Both packages include Chromium/Node runtime and the HLS.js vendor asset. No runtime download is required to start an already-built installer. Network is still required for online TV.

Target: Windows 10/11 x64 (including Windows 10 22H2, subject to actual OS testing); Windows 10 security support depends on edition/ESU. No 32-bit, Windows 7/8 or ARM64 promise. SmartScreen may warn for unsigned binaries. Do not disable security features. A trusted signing certificate is a release concern, not included in the free packaging solution.

## Developer build on Windows

Install Node.js 22 LTS and download source. Run these commands once from repo root (not for consumers):

```powershell
npm install --ignore-scripts
npm run vendor
npm run check
npm test
npm --prefix desktop install
npm --prefix desktop test
npm --prefix desktop run build:windows
```

Files appear in `desktop/dist/`. Run `npm --prefix desktop start` for development, and `./desktop/tests/install-smoke.ps1` for an **isolated test machine only**; the script installs/uninstalls Zapnoria. Commit the root and desktop package-lock.json once generated and use npm ci on later builds. Review the pinned Electron release and HLS.js security advisories before publication. CI compiles Windows on a Windows runner, not under Wine. The actual native build is not yet executed.

## Architecture and compatibility

The desktop shell is a separate packaging project with no duplicated UI or business logic. It stages web assets and refuses to build without vendored HLS.js. An allowlisted local `zapnoria://app/` protocol serves bundled assets. Renderer Node integration is off, sandbox and context isolation on, navigation and new windows blocked. The narrow desktop IPC bridge supports bounded text import for playlist, API and EPG, with 30s deadline, 15 MB cap, four concurrent calls, no cookies, no arbitrary headers, Basic authentication HTTPS only, and same-origin redirects only. This solves CORS for desktop text imports, not for HLS segments. No open proxy or local TCP server is used in desktop mode. HTTP URL sources may still expose credentials, and mixed content, codecs and stream authorization can limit playback. No native VLC/FFmpeg backend, authenticated video headers, DASH or RTSP support is claimed for desktop. Native Android Media3 remains unchanged.

## Required acceptance evidence before public release

- [ ] Clean Windows 10 x64 and Windows 11 x64 machines: double-click setup, choose EN/FR, next/install/finish, launch without installed Node.js, offline install, verify shortcuts.
- [ ] Repeat install on non-admin account; verify install directory choice, upgrade and uninstall; check config and vault retention, portable first launch.
- [ ] Sign and inspect Authenticode; scan artifacts; verify checksum; test expected SmartScreen behavior. No bypass instructions.
- [ ] Validate M3U URL/file/paste, Xtream (valid/invalid), HTTP Basic HTTPS, XMLTV, HLS/MP4 real authorized streams, no-CORS imports vs CORS playback, HTTP restrictions, encrypted vault and data retention.
- [ ] Compare existing web and Android features with release baseline; run all existing tests and Android lint/device tests.
- [ ] Measure cold start, first frame, zapping p50/p95, CPU/RAM, dropped frames, UI motion and accessibility on low-end hardware. Record exact machines and results.
- [ ] Commit both lockfiles; verify exact dependency versions/licenses; review security, name clearance and signing. Review and publish draft release manually only after validation.

References: https://www.electronjs.org/docs/latest/tutorial/security/ ; https://www.electron.build/v26/docs/nsis/ ; https://www.electron.build/docs/features/code-signing/ .
