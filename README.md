# ZAPNORIA · 0.1.1 — PRISM

**AIO — [aio.sdev.ch](https://aio.sdev.ch)** · [GitHub](https://github.com/sdev-ch/zapnoria) · [Actions](https://github.com/sdev-ch/zapnoria/actions) · [Releases](https://github.com/sdev-ch/zapnoria/releases) · [Web portal (after deployment)](https://sdev-ch.github.io/zapnoria/)


**Your TV. Your rules.** An open-source personal television player for Windows, Web, Android and Android TV. [Français](docs/README.fr.md) · [Audit](docs/AUDIT.md) · [Local test guide](docs/LOCAL-TEST.md) · [Release guide](docs/RELEASE.md)

![Aurora dashboard](docs/screenshots/Zapnoria-Aurora-TV.png)

Zapnoria provides an original, remote-friendly interface for your authorized IPTV sources. No television subscription, channel catalog, advertising, telemetry or account is supplied by Zapnoria. The fictional channel demo is complemented by original local WebM media in the NOVA showcase; no third-party TV subscription is supplied.

## Windows — for everyone

The planned Windows 10/11 64-bit distribution includes a guided, self-contained NSIS installer and a portable executable. **End users do not install Node.js or run commands.** Download the Setup executable from GitHub Releases once published; choose English/French, install, launch from the Start menu or desktop. The application uses the same Aurora UI and stores preferences locally. See [Windows guide](docs/WINDOWS.md). Windows CI has successfully produced and smoke-tested Setup and Portable packages. The previous public preview is available at [v0.1.0-preview.2](https://github.com/sdev-ch/zapnoria/releases/tag/v0.1.0-preview.2); final signing and physical-device acceptance remain separate.

For a quick offline UI preview on Windows, double-click `Start-Preview.cmd` or `Zapnoria-Preview.html`. This is a browser demo, not the desktop app and not a full streaming test.

## Quick start (Web, developers)

Node.js 22 and npm are required for the full browser player. A standalone preview can be generated without installing dependencies.

```sh
npm run check
npm test
npm install --ignore-scripts
npm run vendor
npm start
```

Open `http://127.0.0.1:8080`. Choose **Launch demo** or **Settings** to add a source. English is the default; switch to French from the top bar or Settings → Interface language. The selection is stored locally; switching language does not reload a private session. Provider metadata is displayed as supplied. Generated fallback channel labels may remain in English.

## Features

- M3U/M3U8 URL, local file, pasted playlist, Xtream-compatible subscription (server, username, password), HTTP Basic playlist import.
- Live television, Xtream movie catalog, favorites, recent channels, categories, search, list/grid and sorting, channel management.
- XMLTV now/next guide and progress; fictional interactive demo; four themes; optional synthesized sounds; directional focus and reduced motion.
- Private sessions by default; optional unencrypted storage for explicitly remembered M3U sources without recognized credentials; manual AES-256-GCM encrypted vault with a passphrase; JSON transfer of remembered sources only.
- Shared local web interface embedded in Android WebView; Media3 native playback with HLS, DASH and RTSP modules.

## Architecture

```text
web/                     Shared UI and player
  app.js                 Application controller and views
  core.js                Playlist parsing, configuration, Xtream, vault
  i18n.js                Language selection and translation runtime
  locales/fr.js           French UI catalog
  style.css, index.html   UI assets
  vendor/                Generated HLS.js runtime (not committed)
desktop/                 Windows Electron shell, NSIS packaging, transport and tests
android/                 Android/Android TV shell and native player
  app/src/main/res/       English and French Android resources
scripts/                 Local server, vendor build, preview, checks
tests/                   Unit tests, simulated UI and local stream smoke test
docs/                    Audit, local testing, publication, screenshots
.github/                 CI workflow and contribution templates
```

## Playback and compatibility

| Source | Web | Android (not device-validated) |
|---|---|---|
| M3U playlist | HTTP(S), subject to CORS and mixed-content rules | Native import |
| HLS / M3U8 | Native HLS or HLS.js | Media3 HLS |
| MP4 / WebM | Browser codecs | Device codecs |
| MPEG-TS | Limited | Media3, device dependent |
| DASH / RTSP | Not supported | Media3 modules |
| HTTP Basic | Playlist import only | Playlist import only |
| Xtream | Live + movies; provider dependent | Same catalog, native playback |

No DRM bypass, custom DRM, compressed XMLTV, Stalker/MAG, Bearer header playback, Xtream series/episodes, catch-up, recording, casting, PiP, multiview, full EPG timeline or automatic remote synchronization yet. GitHub Pages is static and cannot act as a CORS proxy or store private account settings. Use Android for legacy HTTP sources; prefer HTTPS for all credentials.

## Android and publishing

Java 17, Gradle 8.11.1, Android SDK 35. Build with `gradle -p android :app:assembleDebug :app:lintDebug` after installing and vendoring the web dependency. See the [local guide](docs/LOCAL-TEST.md). GitHub Actions builds and tests; Pages deployment is manually initiated after successful web, Windows and Android jobs. A tagged build prepares a draft release with Windows Setup/Portable executables, signature report, signed APK and SHA256 checksums, provided the signing secrets are configured. See [publication steps](docs/RELEASE.md).

**Status:** 0.1.1 public-preview candidate. Source is current; download the latest actually published binaries from [GitHub Releases](https://github.com/sdev-ch/zapnoria/releases). Android/Windows signatures and real-device acceptance remain separate. See [PRISM](docs/PRISM.md).

## Privacy and license

Keep source URLs, account credentials, exports, vaults and signing keys out of the repository. A credential heuristic cannot identify all secret URL formats. Private imports stay in memory; save the encrypted vault explicitly before exiting. The unlocked session is not protected against a compromised device. HTTP exposes data in transit; logos are fetched from their host. No source content is distributed with this software.

Apache-2.0. [Contributing](CONTRIBUTING.md) · [Security](SECURITY.md). The name Zapnoria is provisional until trademark clearance.

Technical references: [Android TV](https://developer.android.com/training/tv/start/start) · [Media3 supported formats](https://developer.android.com/media/media3/exoplayer/supported-formats) · [HLS.js](https://github.com/video-dev/hls.js) · [GitHub Pages](https://docs.github.com/en/pages) · [GitHub Actions](https://docs.github.com/en/actions).

## NOVA Experience — 0.1.0 preview

- [Official project landing page](https://sdev-ch.github.io/zapnoria/) (after successful Pages deployment).
- [Web player](https://sdev-ch.github.io/zapnoria/player.html) and [real media showcase](https://sdev-ch.github.io/zapnoria/player.html?showcase=1).
- Landing: interactive CSS 3D concept, theme controls, optional synthesized sound, responsive layout; preview builds on Actions and releases when published.
- Player: additive NOVA skin, local video file playback (browser/device-supported codecs), 11 Swiss playlist references, 61 country guide choices; optional public Mux HLS test. No TV channels are bundled; third-party sources are selected by the user subject to authorization and network restrictions.
- English and French are the primary languages; nine additional languages translate navigation/core controls and landing essentials with an English fallback. Native OS menus currently remain EN/FR.
- XMLTV .xml/.xml.gz: on-demand, 24 MiB input / 64 MiB expanded maximum, filter to the configured library and 48-hour program horizon. Remote gzip requires HTTPS/CORS. Download and import a local file if direct fetching fails.

See [NOVA implementation and validation](docs/NOVA.md). Designed & developed by [AIO](https://aio.sdev.ch). No IPTV provider affiliation is claimed.

**Credits:** [AIO](https://aio.sdev.ch), [IPTV-CH WebTV](https://github.com/iptv-ch/iptv-ch.github.io), [XMLTV directory](https://ge.m3uiptv.com/epg-tv-xml/), [Mux HLS](https://test-streams.mux.dev/). Thanks to GitHub for source hosting, builds and Pages. External sources are optional and subject to rights and network restrictions.

## PRISM 0.1.1

Web and Windows now have real 1/2/4-view playback with independent sessions, one selected audio source, a glass channel drawer and a discreet By AIO / Open source mark. The showcase uses two original clips and two replay views; provider streams must support simultaneous connections. Android retains native PULSE navigation. See [PRISM](docs/PRISM.md).
