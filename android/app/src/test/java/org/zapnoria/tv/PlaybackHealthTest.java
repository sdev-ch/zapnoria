package org.zapnoria.tv;
import org.junit.Test;import static org.junit.Assert.*;
public class PlaybackHealthTest {
 @Test public void startupAndStalls(){PlaybackHealth h=new PlaybackHealth();h.reset(100);h.state(200,false,true,true);assertEquals(0,h.stalls);h.state(600,true,false,true);h.frame(650);assertEquals(500,h.ready);assertEquals(550,h.firstFrame);h.state(1000,false,true,true);h.state(1100,false,true,true);assertEquals(1,h.stalls);assertEquals(200,h.stallMs(1200));h.state(1400,true,false,true);assertEquals(400,h.stallMs(2000));h.reset(3000);assertEquals(0,h.stalls);assertEquals(-1,h.firstFrame);}
 @Test public void pauseDoesNotOpenStall(){PlaybackHealth h=new PlaybackHealth();h.reset(0);h.state(100,true,false,true);h.state(200,false,true,false);assertEquals(0,h.stalls);}
 @Test public void profilesPreserveMultiviewLimits(){assertEquals(Integer.MAX_VALUE,PlaybackProfile.of(0,1,0).bitrate);assertEquals(720,PlaybackProfile.of(1,1,0).height);assertEquals(480,PlaybackProfile.of(2,1,0).height);assertEquals(360,PlaybackProfile.of(2,4,2).height);assertTrue(PlaybackProfile.of(0,4,3).lowest);assertFalse(PlaybackProfile.of(0,2,1).lowest);}
}
