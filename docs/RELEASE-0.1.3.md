# Zapnoria 0.1.3 — production gates

The 0.1.3 source branch is not a published or certified release. Do not merge/tag/publish until CI and real-device acceptance pass. Previous public binaries remain immutable. The owner designates 0.1.1.3 for production after acceptance and packaging. Do not publish a development build under that stable tag; align stable artifact metadata in a separately validated release step. No 0.2.0 release without explicit approval.

## UX and functional gates

- Native TV: on 720p/1080p/4K, all dock icons centered vertically, AIO original vector 22dp maximum inner width in a 44dp dedicated button, no focus scaling beyond the bar. Test every theme, all buttons, single/dual/quad, radio and channel drawer.
- Settings: D-pad only, no touch or mouse; test URL/M3U text, file, Xtream, XMLTV, transfer and radio. Close picker with OK and Back; reach submit controls, activate and verify result. Check disabled and hidden controls are skipped. Browser tests simulate the bridge, not real Android.
- Remote: pair once, close and reopen app, force-stop and reopen, restart TV app and phone, disconnect Wi-Fi and reconnect; verify authenticated PING restores control and controls remain visible. Explicitly forget and revoke from TV; old credentials must fail. Saved secrets are stored via Android Keystore and app-private no-backup files. Authentication remains challenge-response; no IPTV URLs transmitted. Current reconnect uses saved TV IPv4: DHCP reassignment of the TV may require a new scan; discovery/mDNS and physical network tests are pending.
- Site: product chapters for live television, cinema, radio and privacy, mobile layouts, screenshots from actual browser suite; reduced-motion mode. French and English acceptance; other languages may fall back to English for new sections.
- Keep all existing functionality and verify supported provider formats with authorized sources, including errors, timeouts and unavailable artwork.

## Store gates (checked 2026-12-26)

- Android mobile and Remote: target API 36; TV target floor is API 34, shared player targets 36. Build signed AABs, upload keys for each application ID, Play App Signing, privacy policy, Data safety declarations reflecting network sources and QR permission, feature graphic, phone/TV screenshots and content rating. Test Android 16 behavior changes and TV quality criteria. New personal developer account testing conditions may apply.
- Microsoft Store: choose MSIX/AppX path (recommended for Store signing and update management) or signed EXE/MSI with trusted certificate for installer and all PE files, silent install, immutable HTTPS URL and Partner Center certification. Existing NSIS/portable packaging is not MSIX yet. Validate install, upgrade, launch, uninstall and playback under Windows 10/11.
- No included IPTV subscription or protected content. Use original/authorized artwork and media in store assets; explain bring-your-own authorized playlists. Verify rights and brand clearance.
- No automatic publication until signed packages and real hardware acceptance are recorded.

## Evidence

This branch adds a D-pad regression in tests/pulse_browser.py. Native Android build, emulator, Windows build/smoke, physical TV/phone and store certification must be verified separately. The 0.1.3 version metadata does not replace evidence.

## Official references

- https://developer.android.com/google/play/requirements/target-sdk
- https://developer.android.com/training/tv/get-started/navigation
- https://developer.android.com/docs/quality-guidelines/tv-app-quality
- https://support.google.com/googleplay/android-developer/answer/11926878
- https://learn.microsoft.com/en-us/windows/apps/package-and-deploy/choose-distribution-path
- https://learn.microsoft.com/en-us/windows/apps/publish/publish-your-app/msi/app-package-requirements
