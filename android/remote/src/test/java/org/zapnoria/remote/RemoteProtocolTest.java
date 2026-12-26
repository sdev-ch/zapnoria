package org.zapnoria.remote;
import org.junit.Test;import static org.junit.Assert.*;import java.io.*;import java.net.*;
public class RemoteProtocolTest {
 @Test public void authenticationAndReplay() throws Exception {String key=RemoteProtocol.randomHex(),nonce=RemoteProtocol.randomHex(),mac=RemoteProtocol.sign(key,nonce,"UP","cmd");assertTrue(RemoteProtocol.verify(key,nonce,"UP","cmd",mac));assertFalse(RemoteProtocol.verify(key,RemoteProtocol.randomHex(),"UP","cmd",mac));assertFalse(RemoteProtocol.verify(key,nonce,"DOWN","cmd",mac));assertFalse(RemoteProtocol.verify(key,nonce,"UP","ack",mac));assertFalse(RemoteProtocol.verify(RemoteProtocol.randomHex(),nonce,"UP","cmd",mac));assertFalse(RemoteProtocol.validCommand("shell"));}
 @Test public void frameLimit() throws Exception {byte[] b=new byte[150];java.util.Arrays.fill(b,(byte)'A');try{RemoteProtocol.readLine(new ByteArrayInputStream(b));fail("unbounded frame");}catch(IOException expected){}}
 @Test public void roundTrip() throws Exception {String key=RemoteProtocol.randomHex();try(ServerSocket ss=new ServerSocket(0,1,InetAddress.getLoopbackAddress())){java.util.concurrent.FutureTask<Boolean> peer=new java.util.concurrent.FutureTask<>(()->{try(Socket s=ss.accept()){s.setSoTimeout(2200);String n=RemoteProtocol.randomHex();RemoteProtocol.writeLine(s.getOutputStream(),n);String[] f=RemoteProtocol.readLine(s.getInputStream()).split(" ");if(f.length!=2||!RemoteProtocol.verify(key,n,f[0],"cmd",f[1]))return false;RemoteProtocol.writeLine(s.getOutputStream(),RemoteProtocol.sign(key,n,f[0],"ack"));return "OK".equals(f[0]);}});Thread t=new Thread(peer);t.setDaemon(true);t.start();RemoteClient.send(InetAddress.getLoopbackAddress(),ss.getLocalPort(),key,"OK");assertTrue(peer.get(3,java.util.concurrent.TimeUnit.SECONDS));}}

 @Test public void qrPayloadAndRejection() throws Exception {
   String key=RemoteProtocol.randomHex(),payload=PairingCode.encode("192.168.1.42",key);
   PairingCode p=PairingCode.parse(payload);assertEquals("192.168.1.42",p.address.getHostAddress());assertEquals(key,p.secret);
   String[] invalid={"https://example.com",payload.replace("192.168.1.42","8.8.8.8"),payload.replace("192.168.1.42","127.0.0.1"),payload.replace("192.168.1.42","192.168.1.999"),payload.replace("38741","80"),payload.replace(":PAIR:1:",":PAIR:2:"),payload+"\n","ZAPNORIA:PAIR:1:host:38741:"+key};
   for(String bad:invalid){try{PairingCode.parse(bad);fail("invalid code accepted");}catch(IllegalArgumentException expected){}}
 }
 @Test public void realQrEncodeDecode() throws Exception {
   String expected=PairingCode.encode("192.168.1.42",RemoteProtocol.randomHex());
   com.google.zxing.common.BitMatrix m=new com.google.zxing.qrcode.QRCodeWriter().encode(expected,com.google.zxing.BarcodeFormat.QR_CODE,384,384);
   int[] pixels=new int[384*384];for(int y=0;y<384;y++)for(int x=0;x<384;x++)pixels[y*384+x]=m.get(x,y)?0xff000000:0xffffffff;
   com.google.zxing.BinaryBitmap bitmap=new com.google.zxing.BinaryBitmap(new com.google.zxing.common.HybridBinarizer(new com.google.zxing.RGBLuminanceSource(384,384,pixels)));
   assertEquals(expected,new com.google.zxing.qrcode.QRCodeReader().decode(bitmap).getText());
 }

 @Test public void authenticatedCatalogAndCommands() throws Exception {
  String key=RemoteProtocol.randomHex(),nonce=RemoteProtocol.randomHex(),cmd="LIST_40",data="{\"name\":\"Radio Suisse\"}";
  String sealed=RemoteProtocol.sealCatalog(key,nonce,cmd,data);
  assertEquals(data,RemoteProtocol.openCatalog(key,nonce,cmd,sealed));assertFalse(sealed.contains("Radio"));
  assertTrue(RemoteProtocol.validCommand("NAV_SETTINGS"));assertTrue(RemoteProtocol.validCommand("TUNE_"+nonce+"_19999"));assertFalse(RemoteProtocol.validCommand("TUNE_0_3"));assertFalse(RemoteProtocol.validCommand("LIST_-1"));
  for(String bad:new String[]{sealed.substring(0,sealed.length()-2)+(sealed.endsWith("00")?"01":"00"),sealed.substring(0,sealed.length()-2)}){try{RemoteProtocol.openCatalog(key,nonce,cmd,bad);fail("tampered catalog");}catch(java.security.GeneralSecurityException expected){}}
  try{RemoteProtocol.openCatalog(key,RemoteProtocol.randomHex(),cmd,sealed);fail("replayed catalog");}catch(java.security.GeneralSecurityException expected){}
  try{RemoteProtocol.openCatalog(key,nonce,"LIST_0",sealed);fail("wrong page");}catch(java.security.GeneralSecurityException expected){}
 }

 @Test public void castPayloadAuthenticationAndLinkValidation() throws Exception {
  String key=RemoteProtocol.randomHex(),nonce=RemoteProtocol.randomHex(),link="https://example.com/video.m3u8?access=demo";
  assertTrue(CastLink.valid(link));assertFalse(CastLink.valid("file:///secret"));assertFalse(CastLink.valid("https://user:pass@example.com/a"));assertFalse(CastLink.valid("javascript:alert(1)"));
  String frame=RemoteProtocol.sealCatalog(key,nonce,"CAST_URL",link);
  assertEquals(link,RemoteProtocol.openCatalog(key,nonce,"CAST_URL",frame));
  try{RemoteProtocol.openCatalog(key,nonce,"LIST_0",frame);fail("Wrong action");}catch(java.security.GeneralSecurityException expected){}
  try{RemoteProtocol.openCatalog(key,RemoteProtocol.randomHex(),"CAST_URL",frame);fail("Replay");}catch(java.security.GeneralSecurityException expected){}
 }
 @Test public void libraryPayloadIsBoundToAction() throws Exception {String key=RemoteProtocol.randomHex(),nonce=RemoteProtocol.randomHex(),url="https://example.org/radio.mp3";assertTrue(CastLink.permanent(url));assertFalse(CastLink.permanent(url+"?token=temporary"));String sealed=RemoteProtocol.sealCatalog(key,nonce,"ADD_RADIO",url);assertEquals(url,RemoteProtocol.openCatalog(key,nonce,"ADD_RADIO",sealed));try{RemoteProtocol.openCatalog(key,nonce,"ADD_TV",sealed);fail("Wrong action");}catch(java.security.GeneralSecurityException expected){}}
}
