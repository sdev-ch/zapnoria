/* SPDX-License-Identifier: Apache-2.0 */
package org.zapnoria.tv;
import org.zapnoria.remote.RemoteProtocol;
import java.io.*;
import java.net.*;

/** Explicitly enabled session, bound to private LAN address, bounded one-command frames. */
final class CompanionServer implements AutoCloseable {
 interface Receiver {void command(String command);}
 static final int PORT=org.zapnoria.remote.PairingCode.PORT;
 static final long PAIR_WINDOW_MS=120000L;
 private final long expires=android.os.SystemClock.elapsedRealtime()+PAIR_WINDOW_MS;
 private volatile boolean paired;
 boolean isPaired(){return paired;}
 long remainingMillis(){return Math.max(0,expires-android.os.SystemClock.elapsedRealtime());}
 boolean isExpired(){return !isPaired()&&remainingMillis()==0;}
 final String code;
 private final Runnable onPaired;
 final String address;
 private final ServerSocket listener;
 private final Receiver receiver;
 interface Catalog {String page(int offset);}
 private volatile Catalog catalog=offset->"{}";
 private volatile Receiver castReceiver=value->{};
 void setCastReceiver(Receiver r){castReceiver=r;}
 interface LibraryReceiver {void add(String cmd,String url);}
 private volatile LibraryReceiver libraryReceiver=(cmd,url)->{};
 void setLibraryReceiver(LibraryReceiver r){libraryReceiver=r;}
 private CastHttpServer browserCast;
 void setCatalog(Catalog c){catalog=c;}
 private volatile boolean closed;
 private volatile Socket active;
 private final Thread thread;
 CompanionServer(InetAddress ip,Receiver r)throws IOException{this(ip,r,null,()->{});}
 CompanionServer(InetAddress ip,Receiver r,String saved,Runnable onPaired)throws IOException{
  this.onPaired=onPaired;paired=RemoteProtocol.validSecret(saved);code=paired?saved:RemoteProtocol.randomHex();
  if(!ip.isSiteLocalAddress()||ip.isLoopbackAddress()||!(ip instanceof Inet4Address))throw new IOException("private IPv4 required");
  address=ip.getHostAddress();receiver=r;listener=new ServerSocket();listener.bind(new InetSocketAddress(ip,PORT),4);listener.setSoTimeout(1000);
  try{browserCast=new CastHttpServer(ip,code,()->!isExpired()&&!closed,value->castReceiver.command(value));}catch(IOException ignored){}
  thread=new Thread(this::serve,"zapnoria-remote");thread.setDaemon(true);thread.start();
 }
 private void serve(){long window=0;int accepted=0;while(!closed){if(isExpired()){close();return;}try(Socket s=listener.accept()){
   active=s;if(closed)return;if(!s.getInetAddress().isSiteLocalAddress())continue;s.setSoTimeout(1800);s.setTcpNoDelay(true);
   long now=android.os.SystemClock.elapsedRealtime();if(now-window>=1000){window=now;accepted=0;}if(++accepted>15)continue;
   String nonce=RemoteProtocol.randomHex();RemoteProtocol.writeLine(s.getOutputStream(),nonce);
   String[] frame=RemoteProtocol.readLine(s.getInputStream()).split(" ",-1);
   if(frame.length!=2||!RemoteProtocol.verify(code,nonce,frame[0],"cmd",frame[1]))continue;
   if(closed||isExpired())continue;
   boolean ping="PING".equals(frame[0]);
   if(!paired){if(!ping)continue;paired=true;onPaired.run();}
   if(RemoteProtocol.catalogCommand(frame[0])){String data=catalog.page(Integer.parseInt(frame[0].substring(5)));RemoteProtocol.writeLine(s.getOutputStream(),RemoteProtocol.sealCatalog(code,nonce,frame[0],data));continue;}
   if(RemoteProtocol.libraryCommand(frame[0])){String url=RemoteProtocol.openCatalog(code,nonce,frame[0],RemoteProtocol.readCatalog(s.getInputStream()));if(!org.zapnoria.remote.CastLink.permanent(url))continue;libraryReceiver.add(frame[0],url);}else if("CAST_URL".equals(frame[0])){String url=RemoteProtocol.openCatalog(code,nonce,frame[0],RemoteProtocol.readCatalog(s.getInputStream()));if(!org.zapnoria.remote.CastLink.valid(url))continue;castReceiver.command(url);}else if(!ping)receiver.command(frame[0]);
   RemoteProtocol.writeLine(s.getOutputStream(),RemoteProtocol.sign(code,nonce,frame[0],"ack"));
  }catch(Exception ignored){}finally{active=null;}}}
 @Override public void close(){closed=true;if(browserCast!=null)browserCast.close();try{listener.close();}catch(IOException ignored){}Socket s=active;if(s!=null)try{s.close();}catch(IOException ignored){}}
}
