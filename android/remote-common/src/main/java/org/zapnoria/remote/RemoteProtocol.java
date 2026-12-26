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
 public static boolean validCommand(String s){return s!=null&&s.matches("PING|UP|DOWN|LEFT|RIGHT|OK|BACK|CHANNEL_UP|CHANNEL_DOWN|PLAY_PAUSE|MENU|INFO|SINGLE|DUAL|QUAD|VOL_UP|VOL_DOWN|NAV_TV|NAV_RADIO|NAV_MEDIA|NAV_GUIDE|NAV_SETTINGS|NAV_FAVORITES|LIST_[0-9]{1,5}|TUNE_[a-f0-9]{32}_[0-9]{1,5}|MUTE|LAST|LIVE|CAST_URL|ADD_TV|ADD_RADIO");}
 private static String hex(byte[] b){char[] out=new char[b.length*2];String alphabet="0123456789abcdef";for(int i=0;i<b.length;i++){out[2*i]=alphabet.charAt((b[i]&255)>>>4);out[2*i+1]=alphabet.charAt(b[i]&15);}return new String(out);}
 public static String sign(String secret,String nonce,String command,String direction)throws GeneralSecurityException{
  if(!validSecret(secret)||!validSecret(nonce)||!validCommand(command)||!("cmd".equals(direction)||"ack".equals(direction)))throw new GeneralSecurityException("invalid protocol");
  byte[] key=new byte[16];for(int i=0;i<16;i++)key[i]=(byte)Integer.parseInt(secret.substring(2*i,2*i+2),16);
  Mac mac=Mac.getInstance("HmacSHA256");mac.init(new SecretKeySpec(key,"HmacSHA256"));return hex(mac.doFinal(("ZAP-REMOTE-1:"+direction+":"+nonce+":"+command).getBytes(StandardCharsets.US_ASCII)));
 }
 public static boolean verify(String secret,String nonce,String command,String direction,String tag){try{return tag!=null&&tag.matches("[a-f0-9]{64}")&&MessageDigest.isEqual(sign(secret,nonce,command,direction).getBytes(StandardCharsets.US_ASCII),tag.getBytes(StandardCharsets.US_ASCII));}catch(Exception e){return false;}}
 public static String readLine(InputStream in)throws IOException{ByteArrayOutputStream b=new ByteArrayOutputStream();for(int i=0;i<128;i++){int c=in.read();if(c=='\n')return b.toString("US-ASCII");if(c<32||c>126)throw new IOException("invalid frame");b.write(c);}throw new IOException("frame too long");}
 public static boolean catalogCommand(String cmd){return cmd!=null&&cmd.matches("LIST_[0-9]{1,5}");}
 public static boolean libraryCommand(String cmd){return "ADD_TV".equals(cmd)||"ADD_RADIO".equals(cmd);}
 private static boolean payloadCommand(String cmd){return catalogCommand(cmd)||"CAST_URL".equals(cmd)||libraryCommand(cmd);}
 public static String sealCatalog(String secret,String nonce,String cmd,String json)throws GeneralSecurityException{
  if(json.getBytes(StandardCharsets.UTF_8).length>45000||!payloadCommand(cmd)||!validSecret(nonce))throw new GeneralSecurityException("catalog bounds");
  byte[] iv=new byte[12];RANDOM.nextBytes(iv);javax.crypto.Cipher c=javax.crypto.Cipher.getInstance("AES/GCM/NoPadding");
  c.init(javax.crypto.Cipher.ENCRYPT_MODE,catalogKey(secret),new javax.crypto.spec.GCMParameterSpec(128,iv));c.updateAAD((nonce+":"+cmd).getBytes(StandardCharsets.US_ASCII));byte[] enc=c.doFinal(json.getBytes(StandardCharsets.UTF_8));byte[] all=new byte[iv.length+enc.length];System.arraycopy(iv,0,all,0,iv.length);System.arraycopy(enc,0,all,iv.length,enc.length);return hex(all);
 }
 private static SecretKeySpec catalogKey(String secret)throws GeneralSecurityException{if(!validSecret(secret))throw new GeneralSecurityException("secret");Mac mac=Mac.getInstance("HmacSHA256");byte[] key=new byte[16];for(int i=0;i<16;i++)key[i]=(byte)Integer.parseInt(secret.substring(2*i,2*i+2),16);mac.init(new SecretKeySpec(key,"HmacSHA256"));return new SecretKeySpec(java.util.Arrays.copyOf(mac.doFinal("ZAP-REMOTE-CATALOG-1".getBytes(StandardCharsets.US_ASCII)),16),"AES");}
 public static String openCatalog(String secret,String nonce,String cmd,String frame)throws GeneralSecurityException{
  if(!validSecret(nonce)||!payloadCommand(cmd)||frame==null||frame.length()<56||frame.length()>90056||frame.length()%2!=0||!frame.matches("[0-9a-f]+"))throw new GeneralSecurityException("catalog bounds");
  byte[] all=new byte[frame.length()/2];for(int i=0;i<all.length;i++)all[i]=(byte)Integer.parseInt(frame.substring(2*i,2*i+2),16);javax.crypto.Cipher c=javax.crypto.Cipher.getInstance("AES/GCM/NoPadding");c.init(javax.crypto.Cipher.DECRYPT_MODE,catalogKey(secret),new javax.crypto.spec.GCMParameterSpec(128,java.util.Arrays.copyOf(all,12)));c.updateAAD((nonce+":"+cmd).getBytes(StandardCharsets.US_ASCII));return new String(c.doFinal(all,12,all.length-12),StandardCharsets.UTF_8);
 }
 public static String readCatalog(InputStream in)throws IOException{ByteArrayOutputStream b=new ByteArrayOutputStream();for(int i=0;i<=90056;i++){int c=in.read();if(c=='\n')return b.toString("US-ASCII");if(c<32||c>126)throw new IOException("invalid catalog frame");b.write(c);}throw new IOException("catalog frame too long");}
 public static void writeLine(OutputStream out,String s)throws IOException{out.write((s+"\n").getBytes(StandardCharsets.US_ASCII));out.flush();}
}
