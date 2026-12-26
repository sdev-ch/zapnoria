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
   scenario.onActivity(a->{WebView web=a.findViewById(android.R.id.content).findViewWithTag("browser_web");assertNotNull(web);assertFalse(web.getSettings().getAllowFileAccess());assertFalse(web.getSettings().getAllowContentAccess());assertTrue(web.getSettings().getMediaPlaybackRequiresUserGesture());web.loadDataWithBaseURL("https://example.test/","<!doctype html><title>Test media</title><a href='https://example.test/live.m3u8'>TV</a><a href='https://example.test/radio.mp3'>Radio</a><a href='https://user:pass@example.test/private.mp4'>Rejected</a>","text/html","UTF-8","https://example.test/");});
   AtomicBoolean found=new AtomicBoolean(false);java.util.concurrent.atomic.AtomicReference<String> evidence=new java.util.concurrent.atomic.AtomicReference<>("none");long deadline=SystemClock.elapsedRealtime()+20000;
   while(SystemClock.elapsedRealtime()<deadline&&!found.get()){scenario.onActivity(a->{Button b=a.findViewById(android.R.id.content).findViewWithTag("media_scan");WebView w=a.findViewById(android.R.id.content).findViewWithTag("browser_web");evidence.set("url="+w.getUrl()+" button="+(b==null?"missing":b.getText()));found.set(b!=null&&a.getString(R.string.found,2).contentEquals(b.getText()));});SystemClock.sleep(250);}
   assertTrue("Native WebView must discover two authorized-format fixture URLs: "+evidence.get(),found.get());
  }
 }

 // Synthetic selected-source properties exercise the real WebView/UI, not provider decoding.
 @Test public void quickCastOnlyForUnambiguousSelectedVideo() throws Exception {
  try(ActivityScenario<BrowserActivity> scenario=ActivityScenario.launch(BrowserActivity.class)){
   for(int n=1;n<=2;n++){
    final int count=n;
    scenario.onActivity(a->{WebView web=a.findViewById(android.R.id.content).findViewWithTag("browser_web");String html="<!doctype html><video id='v'></video><script>Object.defineProperty(document.getElementById('v'),'currentSrc',{value:'https://example.test/film.mp4'});";
     if(count==2)html+="const w=document.createElement('video');document.body.appendChild(w);Object.defineProperty(w,'currentSrc',{value:'https://example.test/other.mp4'});";
     html+="</script>";web.loadDataWithBaseURL("https://example.test/test"+count,html,"text/html","UTF-8","https://example.test/test"+count);});
    AtomicBoolean found=new AtomicBoolean(false);java.util.concurrent.atomic.AtomicReference<String> evidence=new java.util.concurrent.atomic.AtomicReference<>("none");long deadline=SystemClock.elapsedRealtime()+20000;
    while(SystemClock.elapsedRealtime()<deadline&&!found.get()){scenario.onActivity(a->{Button b=a.findViewById(android.R.id.content).findViewWithTag("media_scan");View quick=a.findViewById(android.R.id.content).findViewWithTag("quick_cast");WebView w=a.findViewById(android.R.id.content).findViewWithTag("browser_web");evidence.set("url="+w.getUrl()+" button="+(b==null?"missing":b.getText()));found.set(b!=null&&quick!=null&&a.getString(R.string.found,count).contentEquals(b.getText())&&quick.getVisibility()==(count==1?View.VISIBLE:View.GONE));});SystemClock.sleep(250);}
    assertTrue("Quick Cast must be available only for exactly one selected video: "+evidence.get(),found.get());
   }
  }
 }
}
