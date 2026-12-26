/* SPDX-License-Identifier: Apache-2.0 */
package org.zapnoria.tv;
import android.content.Context;
import android.net.Uri;
import android.os.SystemClock;
import android.view.KeyEvent;
import android.view.View;
import android.widget.ListView;
import androidx.media3.common.Player;
import androidx.media3.common.util.UnstableApi;
import androidx.media3.exoplayer.ExoPlayer;
import androidx.test.core.app.ActivityScenario;
import androidx.test.ext.junit.runners.AndroidJUnit4;
import androidx.test.platform.app.InstrumentationRegistry;
import org.json.JSONArray;
import org.json.JSONObject;
import org.junit.Test;
import org.junit.runner.RunWith;
import java.lang.reflect.Field;
import java.lang.reflect.Method;
import java.io.File;
import java.io.FileInputStream;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.atomic.AtomicBoolean;
import static org.junit.Assert.*;

@UnstableApi
@RunWith(AndroidJUnit4.class)
public class PulseRuntimeTest {
 static Object field(Object o,String key){try{Field f=o.getClass().getDeclaredField(key);f.setAccessible(true);return f.get(o);}catch(Exception e){throw new AssertionError(e);}}
 static void set(Object o,String key,Object v){try{Field f=o.getClass().getDeclaredField(key);f.setAccessible(true);f.set(o,v);}catch(Exception e){throw new AssertionError(e);}}
 static void call(MainActivity a,String name){try{Method m=MainActivity.class.getDeclaredMethod(name);m.setAccessible(true);m.invoke(a);}catch(Exception e){throw new AssertionError(e);}}
 static void key(MainActivity a,int code){assertTrue(a.dispatchKeyEvent(new KeyEvent(KeyEvent.ACTION_DOWN,code)));}
 @Test public void deviceKeystoreRoundTripAndCiphertext() throws Exception {
    Context ctx=InstrumentationRegistry.getInstrumentation().getTargetContext();
    File f=new File(ctx.getNoBackupFilesDir(),"library.enc");
    // Fresh emulator only; test isolated app data and do not require an IPTV subscription.
    String original=new DeviceLibrary(ctx).load();
    String sample="{\"cfg\":{\"channels\":[],\"sources\":[]},\"probe\":\"ZAP_TEST_PRIVATE_42\"}";
    assertTrue(new DeviceLibrary(ctx).save(sample));
    assertEquals(sample,new DeviceLibrary(ctx).load());
    byte[] bytes=new byte[(int)f.length()];try(FileInputStream in=new FileInputStream(f)){assertEquals(bytes.length,in.read(bytes));}
    assertFalse(new String(bytes,StandardCharsets.ISO_8859_1).contains("ZAP_TEST_PRIVATE_42"));
    if(original!=null&&!original.isEmpty())assertTrue(new DeviceLibrary(ctx).save(original));else assertTrue(f.delete());
 }
 @Test public void launchNativePlaybackAndRemoteDrawer() throws Exception {
    try(ActivityScenario<MainActivity> sc=ActivityScenario.launch(MainActivity.class)){
       AtomicBoolean ready=new AtomicBoolean(false);
       sc.onActivity(a->{
          String mode=InstrumentationRegistry.getArguments().getString("expectedTv");
          if(mode!=null)assertEquals(Boolean.parseBoolean(mode),(boolean)field(a,"television"));
          try{
             Uri fixture=Uri.parse("asset:///demo/aurora.webm");JSONArray list=new JSONArray();
             for(int i=0;i<4;i++){JSONObject c=new JSONObject();c.put("name","Fixture "+(i+1));c.put("url",fixture.toString());c.put("group","Tests");list.put(c);}
             set(a,"lineup",list);set(a,"selectedLocalMedia",fixture);set(a,"channelIndex",0);call(a,"openPlayer");
          }catch(Exception e){throw new AssertionError(e);}
       });
       long until=SystemClock.elapsedRealtime()+25000;
       while(SystemClock.elapsedRealtime()<until&&!ready.get()){
          sc.onActivity(a->{ExoPlayer p=(ExoPlayer)field(a,"player");long[] timing=(long[])field(a,"tuneStarted");ready.set(p!=null&&timing[0]==0L&&p.getPlaybackState()!=Player.STATE_IDLE);});SystemClock.sleep(150);
       }
       assertTrue("Local WebM first frame not rendered",ready.get());
       sc.onActivity(a->call(a,"showControls"));
       InstrumentationRegistry.getInstrumentation().waitForIdleSync();
       sc.onActivity(a->{
          View root=(View)field(a,"root"),dock=(View)field(a,"controls");
          android.widget.ImageButton mark=(android.widget.ImageButton)field(a,"dockAbout");
          assertNotNull(mark);assertTrue(mark.getWidth()>0&&mark.getHeight()>0);
          android.graphics.RectF r=new android.graphics.RectF(mark.getDrawable().getBounds());
          mark.getImageMatrix().mapRect(r);
          assertTrue("AIO aspect ratio "+r.width()/r.height(),Math.abs(r.width()/r.height()-250f/162f)<.13f);
          assertTrue("Discreet AIO artwork",r.width()<=mark.getWidth()*.65f&&r.height()<=mark.getHeight()*.5f);
          assertTrue("Safe dock margins",dock.getLeft()>0&&dock.getRight()<root.getWidth()&&dock.getBottom()<root.getHeight());
          android.widget.LinearLayout row=(android.widget.LinearLayout)field(a,"commandRow");
          assertEquals(Math.round(48*a.getResources().getDisplayMetrics().density),row.getHeight());
          if((boolean)field(a,"television")&&dock.getWidth()>=Math.round(680*a.getResources().getDisplayMetrics().density))assertEquals(android.widget.LinearLayout.HORIZONTAL,((android.widget.LinearLayout)dock).getOrientation());
       });
       sc.onActivity(a->{
          View controls=(View)field(a,"controls");controls.setVisibility(View.GONE);((View)field(a,"playerView")).requestFocus();
          key(a,KeyEvent.KEYCODE_CHANNEL_UP);assertEquals(View.VISIBLE,((View)field(a,"zapBanner")).getVisibility());assertEquals(View.GONE,controls.getVisibility());View banner=(View)field(a,"zapBanner");assertTrue(banner.getLayoutParams().height<=Math.round(38*a.getResources().getDisplayMetrics().density));key(a,KeyEvent.KEYCODE_CHANNEL_DOWN);
          key(a,KeyEvent.KEYCODE_DPAD_LEFT);assertEquals(View.VISIBLE,((View)field(a,"drawer")).getVisibility());
          ListView list=(ListView)field(a,"channelList");assertEquals(4,list.getCount());
          assertTrue(list.performItemClick(list.getChildAt(0),1,1));assertEquals(1,((int[])field(a,"paneChannels"))[0]);
          key(a,KeyEvent.KEYCODE_BACK);assertEquals(View.GONE,((View)field(a,"drawer")).getVisibility());
          key(a,KeyEvent.KEYCODE_LAST_CHANNEL);assertEquals(0,((int[])field(a,"paneChannels"))[0]);
          View primary=(View)field(a,"playerView");android.view.ViewParent stableParent=primary.getParent();key(a,KeyEvent.KEYCODE_PROG_GREEN);assertEquals(2,((int[])field(a,"paneChannels")).length);assertSame(stableParent,primary.getParent());
          key(a,KeyEvent.KEYCODE_DPAD_RIGHT);assertEquals(1,field(a,"selectedPane"));assertEquals(0f,((ExoPlayer)field(a,"player")).getVolume(),0.001f);assertEquals(1f,((ExoPlayer)((java.util.ArrayList<?>)field(a,"extraPlayers")).get(0)).getVolume(),0.001f);
          key(a,KeyEvent.KEYCODE_DPAD_CENTER);assertEquals(View.VISIBLE,((View)field(a,"drawer")).getVisibility());
          key(a,KeyEvent.KEYCODE_BACK);key(a,KeyEvent.KEYCODE_PROG_RED);assertSame(stableParent,primary.getParent());assertEquals(1,((int[])field(a,"paneChannels")).length);assertEquals(1f,((ExoPlayer)field(a,"player")).getVolume(),.001f);
          assertNotNull(field(a,"zapLogo"));assertNotNull(field(a,"zapInitials"));try{Method hud=MainActivity.class.getDeclaredMethod("showGestureHud",String.class,int.class);hud.setAccessible(true);hud.invoke(a,"Volume",65);assertEquals(View.VISIBLE,((View)field(a,"gestureHud")).getVisibility());assertEquals(65,((android.widget.ProgressBar)field(a,"gestureProgress")).getProgress());}catch(Exception e){throw new AssertionError(e);}
          call(a,"closePlayer");assertNull(field(a,"player"));
       });
    }
 }

 @Test public void dualViewRendersBothLocalFixtures() throws Exception {
    try(ActivityScenario<MainActivity> sc=ActivityScenario.launch(MainActivity.class)){
       sc.onActivity(a->{try{
          Uri fixture=Uri.parse("asset:///demo/aurora.webm");JSONArray list=new JSONArray();
          for(int i=0;i<2;i++){JSONObject c=new JSONObject();c.put("name","Dual "+(i+1));c.put("url",fixture.toString());c.put("group","Tests");list.put(c);}
          set(a,"lineup",list);set(a,"selectedLocalMedia",fixture);set(a,"channelIndex",0);call(a,"openPlayer");
       }catch(Exception e){throw new AssertionError(e);}});
       AtomicBoolean first=new AtomicBoolean(false);
       long end=SystemClock.elapsedRealtime()+25000;
       while(SystemClock.elapsedRealtime()<end&&!first.get()){
          sc.onActivity(a->{ExoPlayer p=(ExoPlayer)field(a,"player");first.set(p!=null&&((long[])field(a,"tuneStarted"))[0]==0L&&p.getPlaybackState()==Player.STATE_READY);});SystemClock.sleep(150);
       }
       assertTrue("Primary first frame",first.get());
       sc.onActivity(a->{View primary=(View)field(a,"playerView");android.view.ViewParent parent=primary.getParent();key(a,KeyEvent.KEYCODE_PROG_GREEN);assertSame(parent,primary.getParent());});
       AtomicBoolean both=new AtomicBoolean(false);end=SystemClock.elapsedRealtime()+25000;
       while(SystemClock.elapsedRealtime()<end&&!both.get()){
          sc.onActivity(a->{java.util.ArrayList<?> extras=(java.util.ArrayList<?>)field(a,"extraPlayers");if(extras.size()!=1)return;ExoPlayer p=(ExoPlayer)extras.get(0);long[] times=(long[])field(a,"tuneStarted");both.set(times[0]==0L&&times[1]==0L&&p.getPlaybackState()==Player.STATE_READY&&p.getCurrentPosition()>0);});SystemClock.sleep(150);
       }
       assertTrue("Both local players must decode, not merely exist",both.get());
       sc.onActivity(a->{assertEquals(0f,((ExoPlayer)((java.util.ArrayList<?>)field(a,"extraPlayers")).get(0)).getVolume(),.001f);call(a,"closePlayer");});
    }
 }

 @Test public void coldStartAndInsetsAreSafe() throws Exception {
    try(ActivityScenario<MainActivity> sc=ActivityScenario.launch(MainActivity.class)){
       sc.onActivity(a->{View root=(View)field(a,"root");assertNotNull(root);call(a,"immersive");root.requestApplyInsets();assertNotNull(field(a,"web"));});
       InstrumentationRegistry.getInstrumentation().waitForIdleSync();
       sc.onActivity(a->{View root=(View)field(a,"root");assertTrue(root.isAttachedToWindow());if(android.os.Build.VERSION.SDK_INT>=30&&!(boolean)field(a,"television")){android.view.WindowInsets insets=root.getRootWindowInsets();assertNotNull(insets);android.graphics.Insets bars=insets.getInsets(android.view.WindowInsets.Type.systemBars()|android.view.WindowInsets.Type.displayCutout());assertTrue(root.getPaddingTop()>=bars.top);assertTrue(root.getPaddingBottom()>=bars.bottom);}});
    }
 }

 @Test public void companionAuthenticatedLanAndRevocation() throws Exception {
    java.net.InetAddress ip=null;
    java.util.Enumeration<java.net.NetworkInterface> all=java.net.NetworkInterface.getNetworkInterfaces();
    while(all.hasMoreElements()&&ip==null){java.net.NetworkInterface n=all.nextElement();if(!n.isUp()||n.isLoopback())continue;java.util.Enumeration<java.net.InetAddress> addresses=n.getInetAddresses();while(addresses.hasMoreElements()){java.net.InetAddress a=addresses.nextElement();if(a instanceof java.net.Inet4Address&&a.isSiteLocalAddress()&&!a.isLoopbackAddress()){ip=a;break;}}}
    assertNotNull("Private IPv4 required for LAN test",ip);
    java.util.concurrent.LinkedBlockingQueue<String> commands=new java.util.concurrent.LinkedBlockingQueue<>();
    try(CompanionServer server=new CompanionServer(ip,commands::offer)){
      org.zapnoria.remote.RemoteClient.send(ip,CompanionServer.PORT,server.code,"PING");
      assertNull(commands.poll(100,java.util.concurrent.TimeUnit.MILLISECONDS));
      try{org.zapnoria.remote.RemoteClient.send(ip,CompanionServer.PORT,org.zapnoria.remote.RemoteProtocol.randomHex(),"OK");fail("Wrong pairing code accepted");}catch(java.io.IOException expected){}
      assertNull(commands.poll(100,java.util.concurrent.TimeUnit.MILLISECONDS));
      org.zapnoria.remote.RemoteClient.send(ip,CompanionServer.PORT,server.code,"RIGHT");
      assertEquals("RIGHT",commands.poll(2,java.util.concurrent.TimeUnit.SECONDS));
      RemoteCatalog catalog=RemoteCatalog.parse("[{\"id\":\"local\",\"name\":\"Test TV\",\"kind\":\"tv\"}]");
      server.setCatalog(offset->catalog.page(offset,"local"));
      org.json.JSONObject result=new org.json.JSONObject(org.zapnoria.remote.RemoteClient.catalog(ip,CompanionServer.PORT,server.code,0));
      assertEquals(catalog.revision,result.getString("revision"));assertEquals("Test TV",result.getJSONArray("rows").getJSONObject(0).getString("name"));assertNull(commands.poll(100,java.util.concurrent.TimeUnit.MILLISECONDS));
      org.zapnoria.remote.RemoteClient.send(ip,CompanionServer.PORT,server.code,"NAV_TV");
      assertEquals("NAV_TV",commands.poll(2,java.util.concurrent.TimeUnit.SECONDS));
      java.util.concurrent.LinkedBlockingQueue<String> casts=new java.util.concurrent.LinkedBlockingQueue<>();
      server.setCastReceiver(casts::offer);String link="https://example.com/fixture.m3u8";
      org.zapnoria.remote.RemoteClient.cast(ip,CompanionServer.PORT,server.code,link);
      assertEquals(link,casts.poll(2,java.util.concurrent.TimeUnit.SECONDS));
      java.util.concurrent.LinkedBlockingQueue<String> additions=new java.util.concurrent.LinkedBlockingQueue<>();
      server.setLibraryReceiver((cmd,url)->additions.offer(cmd+" "+url));
      org.zapnoria.remote.RemoteClient.addMedia(ip,CompanionServer.PORT,server.code,"ADD_RADIO","https://example.org/radio.mp3");
      assertEquals("ADD_RADIO https://example.org/radio.mp3",additions.poll(2,java.util.concurrent.TimeUnit.SECONDS));
      try{org.zapnoria.remote.RemoteClient.addMedia(ip,CompanionServer.PORT,server.code,"ADD_TV","https://example.org/live.m3u8?token=x");fail("Temporary link accepted");}catch(java.io.IOException expected){}

      try{org.zapnoria.remote.RemoteClient.cast(ip,CompanionServer.PORT,server.code,"file:///private");fail("Invalid cast accepted");}catch(java.io.IOException expected){}assertNull(casts.poll(100,java.util.concurrent.TimeUnit.MILLISECONDS));
      server.close();
      try{org.zapnoria.remote.RemoteClient.send(ip,CompanionServer.PORT,server.code,"OK");fail("Revoked server accepted command");}catch(java.io.IOException expected){}
    }
 }

 @Test public void remoteCatalogExcludesSourcesAndRejectsStaleSelection() throws Exception {
  org.json.JSONArray source=new org.json.JSONArray();
  for(int i=0;i<45;i++)source.put(new org.json.JSONObject().put("id","private-"+i).put("name","Channel "+i).put("group","News").put("kind","tv").put("url","https://secret.example/user/password"));
  RemoteCatalog c=RemoteCatalog.parse(source.toString());
  org.json.JSONObject first=new org.json.JSONObject(c.page(0,"private-0")),last=new org.json.JSONObject(c.page(40,""));
  assertEquals(40,first.getJSONArray("rows").length());assertTrue(first.getJSONArray("rows").getJSONObject(0).getBoolean("active"));assertEquals(5,last.getJSONArray("rows").length());assertFalse(first.toString().contains("secret.example"));assertFalse(first.toString().contains("private-0"));
  assertEquals("private-0",c.resolve(c.revision,0));assertNull(c.resolve(RemoteCatalog.empty().revision,0));assertNull(c.resolve(c.revision,45));
 }

 // A first-frame-only assertion missed a field regression. Require advancing audio AND video across zaps.
 @Test public void continuousAvHlsAfterZapping() throws Exception {
    try(ActivityScenario<MainActivity> sc=ActivityScenario.launch(MainActivity.class)){
       sc.onActivity(a->{try{
          Uri fixture=Uri.parse("asset:///demo/qa-av/stream.m3u8");JSONArray list=new JSONArray();
          for(int i=0;i<3;i++)list.put(new JSONObject().put("name","AV "+i).put("url",fixture.toString()).put("kind","hls").put("media","tv").put("group","Tests"));
          set(a,"lineup",list);set(a,"selectedLocalMedia",fixture);set(a,"channelIndex",0);call(a,"openPlayer");
       }catch(Exception e){throw new AssertionError(e);}});
       for(int zap=0;zap<3;zap++){
          final int expectedChannel=zap;
          if(zap>0)sc.onActivity(a->{key(a,KeyEvent.KEYCODE_CHANNEL_UP);assertEquals(expectedChannel,((int[])field(a,"paneChannels"))[0]);});
          long deadline=SystemClock.elapsedRealtime()+25000;AtomicBoolean progressed=new AtomicBoolean(false);
          final long[] basePosition={-1};final int[] baseVideo={-1},baseAudio={-1};
          while(SystemClock.elapsedRealtime()<deadline&&!progressed.get()){
             sc.onActivity(a->{ExoPlayer p=(ExoPlayer)field(a,"player");
                assertFalse("Default route must not instantiate DSP",(boolean)field(a,"enhancedPlayer"));
                androidx.media3.exoplayer.DecoderCounters v=p.getVideoDecoderCounters(),audio=p.getAudioDecoderCounters();
                if(v!=null)v.ensureUpdated();if(audio!=null)audio.ensureUpdated();
                assertEquals(expectedChannel,((int[])field(a,"paneChannels"))[0]);
                if(p.isPlaying()&&v!=null&&audio!=null){
                    long position=p.getCurrentPosition();int vr=v.renderedOutputBufferCount,ar=audio.renderedOutputBufferCount;
                    if(basePosition[0]<0||position<basePosition[0]||vr<baseVideo[0]||ar<baseAudio[0]){basePosition[0]=position;baseVideo[0]=vr;baseAudio[0]=ar;}
                    progressed.set(position-basePosition[0]>=2000&&vr-baseVideo[0]>=45&&ar-baseAudio[0]>=35);
                }
             });SystemClock.sleep(250);
          }
          assertTrue("Continuous AV decode failed after tune "+zap,progressed.get());
       }
       sc.onActivity(a->call(a,"closePlayer"));
    }
 }
}
