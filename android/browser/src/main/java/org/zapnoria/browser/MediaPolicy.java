package org.zapnoria.browser;
import java.net.URI;
import org.zapnoria.remote.CastLink;
final class MediaPolicy {
 static boolean page(String s){try{if(s==null||s.length()>8192)return false;URI u=new URI(s);return "https".equalsIgnoreCase(u.getScheme())&&u.getHost()!=null&&u.getRawUserInfo()==null;}catch(Exception e){return false;}}
 static boolean web(String s){try{return CastLink.valid(s)&&"https".equalsIgnoreCase(new URI(s).getScheme());}catch(Exception e){return false;}}
 static boolean permanent(String s){try{return web(s)&&new URI(s).getRawQuery()==null;}catch(Exception e){return false;}}
 static boolean media(String s){try{return web(s)&&new URI(s).getPath().toLowerCase(java.util.Locale.ROOT).matches(".*\\.(m3u8|mpd|mp4|webm|m4v|mp3|aac|ogg|opus|flac)$");}catch(Exception e){return false;}}
}
