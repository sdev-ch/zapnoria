# Local acceptance guide

## Windows — installed application

For normal users, use a published Setup.exe or portable executable (not available yet). For developer builds, see [Windows guide](WINDOWS.md). For a no-dependency demo, open `Zapnoria-Preview.html` directly. Add the Windows installer acceptance checks in WINDOWS.md to the device matrix.

## Web on Windows, Linux or macOS (developer)

Install Node.js 22 (https://nodejs.org/). Extract the repository into a new folder. In PowerShell or a terminal, run `npm run check`, `npm test`, then `npm install --ignore-scripts`, `npm run vendor`, `npm start`. Browse to `http://127.0.0.1:8080`. Stop the server with Ctrl+C. It listens only on loopback; it is not intended for public hosting.

`npm run preview` creates `Zapnoria-Web.html` with embedded assets. If HLS.js has not been vendored, this preview cannot play HLS in browsers without native HLS. A file:// origin can also impose storage, CORS and WebCrypto limitations; use localhost for the acceptance test.

## Optional browser tests

Python 3, Playwright, Chromium, and FFmpeg for the real-stream smoke test:

```sh
python -m pip install playwright
python -m playwright install chromium
python tests/aurora_browser.py
python tests/browser_smoke.py
```

On Linux, `python -m playwright install --with-deps chromium` installs OS dependencies. Set `CHROMIUM_PATH` to an alternate Chromium executable if required. The simulated test can fall back to an offline bundled document; use `ZAP_REQUIRE_NETWORK=1` on Linux or `$env:ZAP_REQUIRE_NETWORK='1'` in PowerShell to require normal navigation. A fallback pass is not proof of actual network playback.

## Android

Install JDK 17, Android Studio/SDK 35, Build Tools 35.0.0, Gradle 8.11.1 and Android platform-tools. Run `npm install --ignore-scripts` and `npm run vendor` at repository root. Open `android/` in Android Studio or execute:

```sh
gradle -p android :app:assembleDebug :app:lintDebug
adb install -r android/app/build/outputs/apk/debug/app-debug.apk
```

Use an emulator and an actual Android TV with USB or wireless debugging enabled. The debug APK is for testing; do not assume it updates an APK signed by another key. SDK min 23, target 35; modern WebView required.

## Acceptance checklist (record device, OS, player and result)

- [ ] English default; French switch; language survives restart; provider metadata unchanged.
- [ ] Demo, all themes, sound toggle, reduced-motion setting, mobile overflow, remote focus.
- [ ] M3U URL, file and paste; valid and invalid source; empty and large lists.
- [ ] Xtream valid/invalid credentials, live streams and movies; HTTP Basic playlist.
- [ ] Private source survives language switch but not app restart; no credentials in plain export; vault lock/unlock/wrong passphrase.
- [ ] XMLTV current/next, timezone offset; search, favorite, edit, hide, refresh, remove.
- [ ] Actual authorized HLS/MP4 playback; test MPEG-TS/DASH/RTSP on Android; verify error and retry behavior.
- [ ] Physical TV arrows, OK, Back, channel keys, native player, sound, sleep/resume and focus restoration.
- [ ] Measure cold launch, channel switch latency, dropped frames, memory use on target TV.
- [ ] Review outbound connections, HTTPS, WebView bridge, logs and signing before release.

Never commit test subscriptions, playlist URLs, screenshots containing credentials, or the vault.

If port 8080 is already in use, use `$env:PORT='8081'; npm start` in PowerShell or `PORT=8081 npm start` in a POSIX shell, then browse to the printed URL. Generate and commit `package-lock.json` after the first successful dependency install; use `npm ci` thereafter. The lockfile could not be generated in the creation environment due to registry DNS failure.
