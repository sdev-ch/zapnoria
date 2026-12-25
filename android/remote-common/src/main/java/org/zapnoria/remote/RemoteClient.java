package org.zapnoria.remote;
import java.net.*;import java.io.*;
public final class RemoteClient {
 private RemoteClient(){}
 public static void send(InetAddress ip,int port,String secret,String command)throws Exception{
 if(!RemoteProtocol.validSecret(secret)||!RemoteProtocol.validCommand(command))throw new IOException("invalid");
 try(Socket s=new Socket()){s.setTcpNoDelay(true);s.connect(new InetSocketAddress(ip,port),1500);s.setSoTimeout(2200);
 String nonce=RemoteProtocol.readLine(s.getInputStream());if(!RemoteProtocol.validSecret(nonce))throw new IOException("challenge");
 RemoteProtocol.writeLine(s.getOutputStream(),command+" "+RemoteProtocol.sign(secret,nonce,command,"cmd"));
 if(!RemoteProtocol.verify(secret,nonce,command,"ack",RemoteProtocol.readLine(s.getInputStream())))throw new IOException("authentication");}
 }
}
