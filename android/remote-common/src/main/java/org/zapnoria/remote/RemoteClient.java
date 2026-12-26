package org.zapnoria.remote;
import java.net.*;import java.io.*;
public final class RemoteClient {
 private RemoteClient(){}
 public static String catalog(InetAddress ip,int port,String secret,int offset)throws Exception{
  String cmd="LIST_"+offset;if(!RemoteProtocol.catalogCommand(cmd)||!RemoteProtocol.validSecret(secret))throw new IOException("invalid");
  try(Socket s=new Socket()){s.setTcpNoDelay(true);s.connect(new InetSocketAddress(ip,port),1500);s.setSoTimeout(3000);String nonce=RemoteProtocol.readLine(s.getInputStream());if(!RemoteProtocol.validSecret(nonce))throw new IOException("challenge");RemoteProtocol.writeLine(s.getOutputStream(),cmd+" "+RemoteProtocol.sign(secret,nonce,cmd,"cmd"));return RemoteProtocol.openCatalog(secret,nonce,cmd,RemoteProtocol.readCatalog(s.getInputStream()));}
 }
 public static void cast(InetAddress ip,int port,String secret,String url)throws Exception{
  payload(ip,port,secret,"CAST_URL",url);
 }
 public static void addMedia(InetAddress ip,int port,String secret,String cmd,String url)throws Exception{if(!RemoteProtocol.libraryCommand(cmd)||!CastLink.permanent(url))throw new IOException("invalid library URL");payload(ip,port,secret,cmd,url);}
 private static void payload(InetAddress ip,int port,String secret,String cmd,String url)throws Exception{
  if(!RemoteProtocol.validSecret(secret)||!CastLink.valid(url))throw new IOException("invalid");
  try(Socket s=new Socket()){s.setTcpNoDelay(true);s.connect(new InetSocketAddress(ip,port),1500);s.setSoTimeout(3000);String nonce=RemoteProtocol.readLine(s.getInputStream());if(!RemoteProtocol.validSecret(nonce))throw new IOException("challenge");RemoteProtocol.writeLine(s.getOutputStream(),cmd+" "+RemoteProtocol.sign(secret,nonce,cmd,"cmd"));RemoteProtocol.writeLine(s.getOutputStream(),RemoteProtocol.sealCatalog(secret,nonce,cmd,url));if(!RemoteProtocol.verify(secret,nonce,cmd,"ack",RemoteProtocol.readLine(s.getInputStream())))throw new IOException("authentication");}
 }
 public static void send(InetAddress ip,int port,String secret,String command)throws Exception{
 if(!RemoteProtocol.validSecret(secret)||!RemoteProtocol.validCommand(command))throw new IOException("invalid");
 try(Socket s=new Socket()){s.setTcpNoDelay(true);s.connect(new InetSocketAddress(ip,port),1500);s.setSoTimeout(2200);
 String nonce=RemoteProtocol.readLine(s.getInputStream());if(!RemoteProtocol.validSecret(nonce))throw new IOException("challenge");
 RemoteProtocol.writeLine(s.getOutputStream(),command+" "+RemoteProtocol.sign(secret,nonce,command,"cmd"));
 if(!RemoteProtocol.verify(secret,nonce,command,"ack",RemoteProtocol.readLine(s.getInputStream())))throw new IOException("authentication");}
 }
}
