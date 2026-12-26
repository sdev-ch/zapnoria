/* SPDX-License-Identifier: Apache-2.0 */
package org.zapnoria.tv;
import org.zapnoria.remote.RemoteProtocol;
import org.zapnoria.remote.CastLink;
import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.util.*;

/** Explicit LAN session; challenge and encrypted link, never an HTTP media proxy. */
final class CastHttpServer implements AutoCloseable {
 static final int PORT=38742;
 interface Enabled {boolean active();}
 private final ServerSocket listener;private final String key;private final Enabled enabled;private final CompanionServer.Receiver receiver;
 private final Map<String,Long> nonces=new LinkedHashMap<>();private volatile boolean closed;private volatile Socket active;
 CastHttpServer(InetAddress ip,String secret,Enabled enabled,CompanionServer.Receiver receiver)throws IOException{
  this.key=secret;this.enabled=enabled;this.receiver=receiver;listener=new ServerSocket();listener.bind(new InetSocketAddress(ip,PORT),4);
  Thread t=new Thread(this::serve,"zapnoria-cast-http");t.setDaemon(true);t.start();
 }
 private void serve(){long window=0;int requests=0;while(!closed){try(Socket s=listener.accept()){active=s;s.setSoTimeout(1800);long now=android.os.SystemClock.elapsedRealtime();if(now-window>=1000){window=now;requests=0;}if(++requests>12||!s.getInetAddress().isSiteLocalAddress()||!enabled.active())continue;
  InputStream in=s.getInputStream();String request=line(in,2048);String[] parts=request.split(" ");if(parts.length!=3||!parts[2].startsWith("HTTP/1."))continue;int length=0;String origin="";boolean transfer=false;
  for(int i=0;i<48;i++){String h=line(in,2048);if(h.isEmpty())break;if(i==47)throw new IOException("headers");int colon=h.indexOf(':');if(colon<1)throw new IOException("header");String name=h.substring(0,colon).toLowerCase(Locale.ROOT),v=h.substring(colon+1).trim();if(name.equals("content-length"))length=Integer.parseInt(v);if(name.equals("origin"))origin=v;if(name.equals("transfer-encoding"))transfer=true;}
  if(transfer||length<0||length>10000||!origin.isEmpty()&&!origin.matches("chrome-extension://[a-p]{32}")){reply(s,403,"");continue;}
  if(parts[0].equals("GET")&&parts[1].equals("/challenge")&&length==0){for(Iterator<Map.Entry<String,Long>> it=nonces.entrySet().iterator();it.hasNext();)if(it.next().getValue()<now)it.remove();while(nonces.size()>=16)nonces.remove(nonces.keySet().iterator().next());String nonce=RemoteProtocol.randomHex();nonces.put(nonce,now+15000);reply(s,200,nonce);}
  else if(parts[0].equals("POST")&&parts[1].equals("/cast")&&length>0){byte[] b=new byte[length];new DataInputStream(in).readFully(b);String[] frame=new String(b,StandardCharsets.US_ASCII).split(" ",-1);if(frame.length!=3){reply(s,400,"");continue;}Long expiry=nonces.remove(frame[0]);if(expiry==null||expiry<now||!RemoteProtocol.verify(key,frame[0],"CAST_URL","cmd",frame[1])){reply(s,403,"");continue;}String value=RemoteProtocol.openCatalog(key,frame[0],"CAST_URL",frame[2]);if(!CastLink.valid(value)){reply(s,400,"");continue;}receiver.command(value);reply(s,200,RemoteProtocol.sign(key,frame[0],"CAST_URL","ack"));}
  else reply(s,404,"");
 }catch(Exception ignored){}finally{active=null;}}}
 private static String line(InputStream in,int max)throws IOException{ByteArrayOutputStream b=new ByteArrayOutputStream();for(int i=0;i<max;i++){int c=in.read();if(c=='\n')return b.toString("US-ASCII").replace("\r","");if(c<0||c!=13&&(c<32||c>126))throw new IOException("frame");b.write(c);}throw new IOException("line");}
 private static void reply(Socket s,int code,String data)throws IOException{byte[] b=data.getBytes(StandardCharsets.US_ASCII);OutputStream o=s.getOutputStream();o.write(("HTTP/1.1 "+code+" "+(code==200?"OK":"Rejected")+"\r\nContent-Type: text/plain\r\nCache-Control: no-store\r\nConnection: close\r\nContent-Length: "+b.length+"\r\n\r\n").getBytes(StandardCharsets.US_ASCII));o.write(b);o.flush();}
 @Override public void close(){closed=true;try{listener.close();}catch(IOException ignored){}Socket s=active;if(s!=null)try{s.close();}catch(IOException ignored){}}
}
