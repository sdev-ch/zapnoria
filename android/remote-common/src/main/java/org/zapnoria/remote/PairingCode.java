/* SPDX-License-Identifier: Apache-2.0 */
package org.zapnoria.remote;

import java.net.InetAddress;
import java.net.Inet4Address;
import java.util.Locale;

/** Strict, local-only QR payload. Never accepts URLs, hostnames or arbitrary ports. */
public final class PairingCode {
 public static final int PORT=38741;
 public final InetAddress address;
 public final String secret;
 private PairingCode(InetAddress address,String secret){this.address=address;this.secret=secret;}
 public static String encode(String address,String secret){String value="ZAPNORIA:PAIR:1:"+address+":"+PORT+":"+secret;parse(value);return value;}
 public static PairingCode parse(String raw){
  if(raw==null||raw.length()>96)throw new IllegalArgumentException("Invalid pairing code");
  String[] p=raw.split(":",-1);
  if(p.length!=6||!"ZAPNORIA".equals(p[0])||!"PAIR".equals(p[1])||!"1".equals(p[2])||!Integer.toString(PORT).equals(p[4])||!RemoteProtocol.validSecret(p[5]))throw new IllegalArgumentException("Invalid pairing code");
  String[] parts=p[3].split("\\.",-1);if(parts.length!=4)throw new IllegalArgumentException("Invalid IPv4");
  byte[] bytes=new byte[4];for(int i=0;i<4;i++){if(!parts[i].matches("0|[1-9][0-9]{0,2}"))throw new IllegalArgumentException("Invalid IPv4");int n=Integer.parseInt(parts[i]);if(n>255)throw new IllegalArgumentException("Invalid IPv4");bytes[i]=(byte)n;}
  try{InetAddress ip=InetAddress.getByAddress(bytes);if(!(ip instanceof Inet4Address)||!ip.isSiteLocalAddress()||ip.isLoopbackAddress())throw new IllegalArgumentException("Private LAN required");return new PairingCode(ip,p[5].toLowerCase(Locale.ROOT));}catch(java.net.UnknownHostException e){throw new IllegalArgumentException("Invalid IPv4");}
 }
}
