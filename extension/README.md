# Zapnoria Cast — development candidate, 0.1.3

Chrome desktop, Manifest V3. This prototype is in a development branch, not a published extension or a certified Cast receiver. Load the extension directory via chrome://extensions (developer mode, Load unpacked) only after reviewing the code and testing matching receiver builds.

1. On Windows or Android TV, open Zapnoria Remote pairing. Use the displayed pairing code; on Android TV the QR text may be retrieved with your QR reader. Keep it private. The initial code expires after two minutes unless a Remote session is paired.
2. Open a page containing an authorized, directly accessible media link. Click Find media on this tab. The extension checks video/audio elements, their source tags, explicit media links and already-observed performance resource URLs on that tab only. It does not start playback, access cookies, intercept license calls, defeat DRM, fetch hidden pages or traverse cross-origin frames.
3. Select a candidate or enter a direct URL; grant only the receiver host permission when prompted. The link is sent encrypted to the private LAN receiver; confirm the source domain on the TV/PC. The receiver opens the stream itself. If the source requires browser credentials, custom headers, DRM or unsupported formats, it may fail. Windows uses existing browser-supported playback/HLS; DASH remains Android-only.
4. On Android Chrome, use Share to Zapnoria Remote for a direct link or paste a URL into Remote. Desktop extensions are not supported by standard Android Chrome. A web page URL is not necessarily a media URL.

Optional third-party ad/tracker rules (five example domains) use Chrome declarativeNetRequest, disabled by default. This is not DNS filtering and may break some sites. No system DNS changes or VPN installation. Use only content you are entitled to watch.

Security: fixed private IPv4 ports 38741 (existing Remote protocol) and 38742 (extension HTTP). Challenge-bound HMAC and AES-GCM encrypted URL payload, explicit receiver confirmation, finite nonce cache, replay rejection, bounded frames and timeouts. HTTP is not TLS; network metadata is visible. Pairing code grants remote control: do not share or expose ports to the internet. Windows session is in memory, ends on revoke or app exit. Windows currently chooses the first private IPv4 interface (VPN/multiple adapters may need manual network correction). Firewall may require permission on private networks. The QR generator is vendored from kazuhikoarase/qrcode-generator commit 83b7e8fe3fddd3b0368dbafd6ce56995bd25e3c8, MIT license included.

Google Cast Connect for compatibility with existing Cast senders requires a separate registered receiver and integration, not implemented here: https://developers.google.com/cast/docs/android_tv_receiver . Chrome permissions: https://developer.chrome.com/docs/extensions/develop/concepts/declare-permissions .

### 0.1.4 integration
The Chrome desktop extension is included in the unified preview as a ZIP, published only after CI passes. Use matching 0.1.4 receiver builds. Extract the archive and load unpacked; Chrome Web Store distribution is not yet available. Earlier candidate status is historical.
