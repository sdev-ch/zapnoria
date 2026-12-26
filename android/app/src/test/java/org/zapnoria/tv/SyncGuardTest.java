package org.zapnoria.tv;
import org.junit.Test;import static org.junit.Assert.*;
public class SyncGuardTest {
 @Test public void recoversOnlyOnceForAdvancingClockWithoutFrames(){SyncGuard g=new SyncGuard();g.reset();assertFalse(g.sample(1000,1000,1000,true));for(int i=2;i<7;i++)assertFalse(g.sample(i*1000,i*1000,1000,true));assertTrue(g.sample(7000,7000,1000,true));assertFalse(g.sample(8000,8000,1000,true));}
 @Test public void pausesAndSeeksDoNotTrigger(){SyncGuard g=new SyncGuard();g.reset();assertFalse(g.sample(1000,1000,1000,true));assertFalse(g.sample(9000,1000,1000,false));assertFalse(g.sample(10000,19000,1000,true));assertFalse(g.sample(11000,20000,1000,true));}
 @Test public void healthyFramesDoNotTrigger(){SyncGuard g=new SyncGuard();g.reset();for(int i=1;i<20;i++)assertFalse(g.sample(i*1000,i*1000,i*1000-20,true));}
}
