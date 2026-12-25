/* SPDX-License-Identifier: Apache-2.0 */
'use strict';
window.ZSources=Object.freeze({
// Reference catalogs only. Third-party rights and subscription requirements apply.
ch:[['Init7 TV7 — HLS','https://api.init7.net/tvchannels.m3u?rp=true','Active Init7 subscription / network only. HLS; browser CORS not verified.'],['Swiss open catalog — French','https://iptv-ch.github.io/tvopenchfr.m3u','Community list; includes RTP multicast; not a public Web demo.'],['Swiss open catalog — German','https://iptv-ch.github.io/tvopenchde.m3u','Community list; includes network-dependent formats.'],['Swiss open catalog — Italian','https://iptv-ch.github.io/tvopenchit.m3u','Community list; includes network-dependent formats.'],['Swiss open catalog — English','https://iptv-ch.github.io/tvopenchen.m3u','Community list; includes network-dependent formats.'],['Swisscom — SD','https://iptv-ch.github.io/swisscom-sd.m3u','Swisscom home network; multicast not supported in this player.'],['Swisscom — HD','https://iptv-ch.github.io/swisscom-hd.m3u','Swisscom home network; multicast not supported in this player.'],['Swisscom — UHD','https://iptv-ch.github.io/swisscom-uhd.m3u','Swisscom home network; HEVC/multicast limitations.'],['Netplus — HLS','https://iptv-ch.github.io/netplus.m3u8','Check provider authorization; HTTP/CORS may block Web.'],['CityCable — Lausanne','https://iptv-ch.github.io/citycable.m3u','Home network / subscription restrictions may apply.'],['Swiss radio','https://iptv-ch.github.io/ipradioch.m3u','Audio only; codecs and HTTPS vary.']],
// Country identifiers from the upstream directory; no XMLTV bytes included.
epg:'CH FR DE IT AT GB AL AR AU BE BA BR BG CA CL CO CR HR CY CZ DK DO EC FI GR HU IN ID IE IL JP LV LT LU MY MT MX NL NZ NO PA PE PL PT RO RS SG SK ZA KR ES SE TH TR UA AE US US2 US_SPORTS UY VN'.split(' '),
url:code=>'https://epg.lat/files/'+(code==='GB'?'uk':code.toLowerCase())+'.xml.gz',
publicHls:'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8'
});
