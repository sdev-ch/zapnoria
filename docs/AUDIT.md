# 0.1.0 — Consolidation audit

Scope: existing Aurora source, not a new rewrite. Findings are based on source inspection and the tests listed below. This is not a penetration test, legal clearance or production certification.

| Finding | Change | Status |
|---|---|---|
| Version drift: previous preview 0.1.1 | package/UI/native version 0.1.0; Android versionCode 3 | Corrected; native build pending |
| French text embedded in controller | English keys and French catalog; English default; native EN/FR resources | Browser switch tested; native pending |
| Plain JSON restore persisted credentials | All imported sources and restored vault sources private, including orphan source IDs | Simulated regression tested |
| Remember flag could persist common credential-bearing URL patterns | Detect common query, userinfo and Xtream path forms; legacy recognized sources excluded | Unit tested; heuristic incomplete |
| Basic source collisions by URL | Include username in session identifier | Source review |
| Native fetch obscured HTTP 401/403; could downgrade HTTPS | Return HTTP status, reject HTTPS→HTTP import redirects | Source review only |
| Pages auto-published on push | Explicit workflow dispatch, both build jobs required; signed release drafted | Workflow unexecuted |
| Unclear local startup | Loopback-only Node server, portable scripts, EN/FR readme | Local HTTP server checked separately |
| Previous HLS dependency not vendored in this environment | Exact package version; vendor script; no binary claimed | npm install pending |
| Controller remains a large file and French catalog includes trusted markup fragments | Common controller preserved to minimize regression; no duplicate business logic | Follow-up: split view modules and use semantic message keys |

## Release blockers

- Actual network playback and HLS dependency install not validated in this environment; browser navigation blocked, tests used offline fallback and mock provider responses.
- Android SDK and Gradle not available; native compilation, lint, actual TV/mobile testing and performance measurement outstanding.
- GitHub workflows not executed; no repository, Pages URL, signed APK or trademark clearance.
- No real-provider authentication, CORS/mixed-content compatibility matrix, or security review of WebView, vault and network transport beyond source inspection. Credential detection is not comprehensive. Basic import is not Basic-authenticated playback.
- Optional future capabilities remain unimplemented (see README). Default channel fallback metadata remains English; provider content intentionally not translated. French translation is at UI level, not translation of user content.

## Evidence

Run `npm run check`, `npm test`, `python tests/aurora_browser.py`, `python tests/browser_smoke.py`. The last test must pass on an actual local HTTP server with a generated video fixture before release. Capture native and CI results in this file after testing. Browser screenshots use fictional content; screenshots are not native APK evidence.

### Consolidated local execution evidence

- Node.js 22.16.0: `npm run check` passed, `npm test` 10/10 passed.
- Chromium/Playwright: offline bundled UI passed demo, directional navigation, demo zapping, XMLTV guide, mobile layout, mock Xtream live and movies, mock HTTP Basic, private export exclusion, theme/sound, English/French switch retaining the private session, and private JSON restore.
- Local static server: HTTP GET of index and i18n.js succeeded on loopback port 18732 (8080 was in use).
- Real-stream smoke test attempted: blocked at navigation to loopback by Chromium policy (`ERR_BLOCKED_BY_ADMINISTRATOR`), before video could be tested.
- npm lockfile generation attempted: registry DNS resolution failed (`EAI_AGAIN`); HLS.js binary and package-lock.json are not included. Generate and commit a lockfile during the first successful local installation, then change CI to `npm ci`.
- Native Android and GitHub remain unexecuted.

## Windows distribution extension (0.1.0)

Scope: desktop source and distribution configuration, not a native build. Shared Android/Web UI retained; added a desktop-only text-import bridge and native commands. Ten original unit tests and nine new desktop tests passed locally (mock responses and static configuration checks). No Electron runtime or NSIS executable available locally; registry DNS resolution failed. GitHub workflow, actual installer, portable executable, real streams, SmartScreen, Windows 10/11, and signing remain unvalidated. Desktop text import does not remove video CORS or codec restrictions. The two package lockfiles still need generation and review before release. The consumer-facing download hub is generated from the actual repository slug and links become valid only when a draft release is manually published. No binary is embedded in the source archive. See WINDOWS.md.

- Chromium regression re-run after desktop integration: PASS using offline bundled document fallback, including language switch, simulated sources, vault/session exclusion and demo. Actual network playback still blocked. Download hub generator produced the intended versioned asset URLs using a fictitious repository slug; no URL has been published.
