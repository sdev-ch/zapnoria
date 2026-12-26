package org.zapnoria.browser;
import android.os.SystemClock;
import android.view.View;
import android.webkit.WebView;
import android.widget.Button;
import androidx.test.core.app.ActivityScenario;
import androidx.test.ext.junit.runners.AndroidJUnit4;
import org.junit.Test;
import org.junit.runner.RunWith;
import java.util.concurrent.atomic.AtomicBoolean;
import static org.junit.Assert.*;
@RunWith(AndroidJUnit4.class) public class BrowserRuntimeTest {
 @Test public void nativeWebViewDiscoversMediaWithoutPlaying() throws Exception {
  try(ActivityScenario<BrowserActivity> scenario=ActivityScenario.launch(BrowserActivity.class)){
   scenario.onActivity(a->{WebView web=a.findViewById(android.R.id.content).findViewWithTag("browser_web");assertNotNull(web);assertFalse(web.getSettings().getAllowFileAccess());assertFalse(web.getSettings().getAllowContentAccess());assertTrue(web.getSettings().getMediaPlaybackRequiresUserGesture());web.loadDataWithBaseURL("https://example.test/","<!doctype html><title>Test media</title><a href='https://example.test/live.m3u8'>TV</a><a href='https://example.test/radio.mp3'>Radio</a><a href='https://user:pass@example.test/private.mp4'>Rejected</a>","text/html","UTF-8",null);});
   AtomicBoolean found=new AtomicBoolean(false);long deadline=SystemClock.elapsedRealtime()+20000;
   while(SystemClock.elapsedRealtime()<deadline&&!found.get()){scenario.onActivity(a->{Button b=a.findViewById(android.R.id.content).findViewWithTag("media_scan");found.set(b!=null&&a.getString(R.string.found,2).contentEquals(b.getText()));});SystemClock.sleep(250);}
   assertTrue("Native WebView must discover two authorized-format fixture URLs",found.get());
  }
 }
}
