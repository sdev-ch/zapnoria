/* SPDX-License-Identifier: Apache-2.0 */
package org.zapnoria.remote;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.security.*;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;

/** Small authenticated, replay-resistant command protocol. No credentials or media URLs sent. */
public final class RemoteProtocol {
 private static final SecureRandom RANDOM=new SecureRandom();
 public static String randomHex(){byte[] b=new byte[16];RANDOM.nextBytes(b);return hex(b);}
 public static boolean validSecret(String s){return s!=null&&s.matches("[a-fA-F0-9]{32}");}
 public static boolean validCommand(String s){return s!=null&&s.matches("PING|UP|DOWN|LEFT|RIGHT|OK|BACK|CHANNEL_UP|CHANNEL_DOWN|PLAY_PAUSE|MENU|INFO|SINGLE|DUAL|QUAD|VOL_UP|VOL_DOWN");}
 private static String hex(byte[] b){char[] out=new char[b.length*2];String alphabet="0123456789abcdef";for(int i=0;i<b.length;i++){out[2*i]=alphabet.charAt((b[i]&255)>>>4);out[2*i+1]=alphabet.charAt(b[i]&15);}return new String(out);}
 public static String sign(String secret,String nonce,String command,String direction)throws GeneralSecurityException{
  if(!validSecret(secret)||!validSecret(nonce)||!validCommand(command)||!("cmd".equals(direction)||"ack".equals(direction)))throw new GeneralSecurityException("invalid protocol");
  byte[] key=new byte[16];for(int i=0;i<16;i++)key[i]=(byte)Integer.parseInt(secret.substring(2*i,2*i+2),16);
  Mac mac=Mac.getInstance("HmacSHA256");mac.init(new SecretKeySpec(key,"HmacSHA256"));return hex(mac.doFinal(("ZAP-REMOTE-1:"+direction+":"+nonce+":"+command).getBytes(StandardCharsets.US_ASCII)));
 }
 public static boolean verify(String secret,String nonce,String command,String direction,String tag){try{return tag!=null&&tag.matches("[a-f0-9]{64}")&&MessageDigest.isEqual(sign(secret,nonce,command,direction).getBytes(StandardCharsets.US_ASCII),tag.getBytes(StandardCharsets.US_ASCII));}catch(Exception e){return false;}}
 public static String readLine(InputStream in)throws IOException{ByteArrayOutputStream b=new ByteArrayOutputStream();for(int i=0;i<128;i++){int c=in.read();if(c=='\n')return b.toString("US-ASCII");if(c<32||c>126)throw new IOException("invalid frame");b.write(c);}throw new IOException("frame too long");}
 public static void writeLine(OutputStream out,String s)throws IOException{out.write((s+"\n").getBytes(StandardCharsets.US_ASCII));out.flush();}
}
