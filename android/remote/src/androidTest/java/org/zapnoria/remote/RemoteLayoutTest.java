package org.zapnoria.remote;
import androidx.test.ext.junit.runners.AndroidJUnit4;
import androidx.test.core.app.ActivityScenario;
import androidx.test.platform.app.InstrumentationRegistry;
import android.view.View;
import android.widget.ImageButton;
import android.graphics.RectF;
import org.junit.Test;import org.junit.runner.RunWith;import static org.junit.Assert.*;
@RunWith(AndroidJUnit4.class) public class RemoteLayoutTest {
 @Test public void nativeDeckAndAioGeometry(){try(ActivityScenario<RemoteActivity> scenario=ActivityScenario.launch(RemoteActivity.class)){
  InstrumentationRegistry.getInstrumentation().waitForIdleSync();
  scenario.onActivity(a->{View root=a.findViewById(android.R.id.content);View l=root.findViewWithTag("volume_rocker"),r=root.findViewWithTag("channel_rocker"),ring=root.findViewWithTag("direction_ring");
   assertNotNull(l);assertNotNull(r);assertNotNull(ring);int[] x=new int[2],y=new int[2];l.getLocationOnScreen(x);r.getLocationOnScreen(y);assertTrue("volume must be left",x[0]+l.getWidth()<=y[0]);int min=Math.round(48*a.getResources().getDisplayMetrics().density);
   for(String id:new String[]{"VOL_UP","VOL_DOWN","CHANNEL_UP","CHANNEL_DOWN","UP","DOWN","LEFT","RIGHT","OK","NAV_TV","NAV_RADIO","NAV_MEDIA","NAV_GUIDE","NAV_FAVORITES","NAV_SETTINGS","phone_catalog"}){View v=root.findViewWithTag(id);assertNotNull(id,v);assertTrue(id+" height",v.getHeight()>=min);assertTrue(id+" width",v.getWidth()>=min);assertNotNull(id+" description",v.getContentDescription()!=null?v.getContentDescription():v instanceof android.widget.Button?((android.widget.Button)v).getText():null);}
   ImageButton logo=root.findViewWithTag("aio_signature");assertNotNull(logo);RectF box=new RectF(logo.getDrawable().getBounds());logo.getImageMatrix().mapRect(box);assertTrue(box.width()>0);assertTrue(Math.abs(box.width()/box.height()-250f/162f)<.15f);assertTrue(box.width()<=logo.getWidth()*.65f);
   assertTrue("disconnected commands disabled",!l.findViewWithTag("VOL_UP").isEnabled());
  });
 }}
}
