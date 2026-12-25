# Publication runbook — 0.1.0

Do not publish before the local acceptance checklist is signed off. A public GitHub repository is intended to host source, Pages, Windows and APK releases only, not IPTV content or user data. Standard runners for public repositories and Pages are subject to GitHub's free service terms and limits.

1. Clear the project name with official trademark searches and choose a public repository. Review every file and `.gitignore`; remove all credentials, lists, exports and signing keys.
2. The repository is already initialized at https://github.com/sdev-ch/zapnoria. On Windows, use `Publish-to-GitHub.cmd` from this source archive after installing Git and GitHub CLI. The script authenticates using GitHub CLI, clones the existing repository, imports this candidate, shows the change summary, requests approval, then pushes without force. It does not create tags or modify DNS.

3. Inspect Actions. The workflow runs JS checks, unit and browser simulation tests, builds Android debug and runs lint, builds and smoke-tests Windows setup and portable. The Windows artifact is `zapnoria-windows`. The APK artifact is `zapnoria-preview-apk`. The initial GitHub Actions run (51771432345) passed Web and Windows, including the install/uninstall smoke test. Android setup failed because the obsolete SDK tools package was no longer available; the workflow now explicitly requests platform-tools. Recheck the latest run before release.
4. Enable Settings → Pages → Build and deployment → GitHub Actions (one-time repository setting). On `main`, a push or manual workflow run automatically deploys the preview site after the Web checks succeed, independently of native builds. The site is a preview until the public release passes the full acceptance checklist. No custom domain is required. If Pages was enabled after the run, dispatch the workflow again. The workflow generates `downloads.html` with repository-specific release links; links only work after manual release publication. Test the actual HTTPS Pages URL in a browser. Mixed content and CORS may still block a source.
5. Generate a single release key, back it up securely, and never commit it:

```sh
keytool -genkeypair -v -keystore zapnoria.jks -alias zapnoria -keyalg RSA -keysize 2048 -validity 10000
```

Set Actions secrets `ZAP_KEYSTORE_BASE64` (base64 of the key file, without line breaks), `ZAP_STORE_PASSWORD`, `ZAP_KEY_ALIAS`, `ZAP_KEY_PASSWORD`. Use the same key for future updates. Tag only after approval: `git tag v0.1.0` and `git push origin v0.1.0`. The workflow builds and uploads signed `Zapnoria.apk` and `SHA256SUMS.txt` plus Windows Setup/Portable, checksums and signature status to a draft release. Review signatures, hashes, malware scan and installation before manually publishing. Keep `versionCode` monotonically increasing in future versions.

References: https://docs.github.com/en/pages ; https://docs.github.com/en/actions ; https://developer.android.com/studio/publish/app-signing .

Windows signing: configure optional `ZAP_WIN_CSC_LINK` and `ZAP_WIN_CSC_PASSWORD` for an Authenticode certificate if available. No signing identity is supplied by this repository. Unsigned preview artifacts may be flagged by SmartScreen; do not advise users to disable it. A public consumer release requires review of the signature report, dependency lockfiles and security status. See [Windows guide](WINDOWS.md).

GitHub Pages URL: https://sdev-ch.github.io/zapnoria/ . Do not configure a custom domain or add a CNAME file for this release candidate.

NOVA builds the public landing and player into `public-site/`. Run `node scripts/downloads.cjs sdev-ch/zapnoria`, `node scripts/site.cjs`, and `python tests/nova_browser.py` before deployment. See [NOVA report](NOVA.md).

## Public preview distribution

A main-branch commit explicitly marked `[publish-preview]` triggers the preview publishing job after Web, Windows and Android validation. It publishes tag `v0.1.0-preview.2` with the app version still `0.1.0`, the Windows installer and portable executable, debug-signed Android APK, SHA-256 manifests and Windows signature report. No credentials or production signing keys are generated or committed. This is a public **prerelease**, not the stable signed release; Android preview updates may require uninstalling a build signed with a different debug key. Stable tag `v0.1.0` remains gated by the original signing procedure.

## PULSE preview continuity

Keep versionName 0.1.0; Android versionCode is incremented. For reproducible preview upgrades configure repository Actions secrets ZAP_PREVIEW_KEYSTORE_BASE64, ZAP_PREVIEW_STORE_PASSWORD, ZAP_PREVIEW_KEY_ALIAS and ZAP_PREVIEW_KEY_PASSWORD with a dedicated persistent test signing key. Never commit the key or use a production key for debug previews. If the secrets are absent, debug APKs may be signed with ephemeral keys; export an encrypted vault before uninstalling an incompatible earlier APK. Preview 3 must use a new immutable tag and pass Web, Android, Windows and Pages checks. Store publication remains separate; see docs/PULSE.md.
