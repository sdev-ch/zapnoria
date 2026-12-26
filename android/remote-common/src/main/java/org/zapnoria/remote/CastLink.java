/* SPDX-License-Identifier: Apache-2.0 */
package org.zapnoria.remote;
import java.net.URI;
public final class CastLink {
 private CastLink(){}
 public static boolean permanent(String raw){try{return valid(raw)&&"https".equalsIgnoreCase(new URI(raw).getScheme())&&new URI(raw).getRawQuery()==null;}catch(Exception e){return false;}}
 public static boolean valid(String raw){try{if(raw==null||raw.length()>4096||!raw.equals(raw.trim()))return false;URI uri=new URI(raw);String s=uri.getScheme();return ("http".equalsIgnoreCase(s)||"https".equalsIgnoreCase(s))&&uri.getHost()!=null&&uri.getRawUserInfo()==null&&uri.getRawFragment()==null;}catch(Exception e){return false;}}
}
