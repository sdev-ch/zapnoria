package org.zapnoria.tv;
import org.junit.Test;
import static org.junit.Assert.*;
public class RemoteNavigationTest {
 @Test public void zappingWrapsAtBothEnds(){assertEquals(0,RemoteNavigation.wrap(419,1,420));assertEquals(419,RemoteNavigation.wrap(0,-1,420));assertEquals(-1,RemoteNavigation.wrap(0,1,0));}
 @Test public void supportsLargeAndNegativeOffsets(){assertEquals(1,RemoteNavigation.wrap(0,1001,10));assertEquals(9,RemoteNavigation.wrap(0,-1001,10));assertTrue(RemoteNavigation.wrap(Integer.MAX_VALUE,Integer.MAX_VALUE,420)>=0);}
 @Test public void directChannelEntryValidatesBounds(){assertEquals(0,RemoteNavigation.channelNumber("1",420));assertEquals(419,RemoteNavigation.channelNumber("420",420));assertEquals(6,RemoteNavigation.channelNumber("00007",420));for(String v:new String[]{"","0","421","-1","1a","123456","１２"})assertEquals(v,-1,RemoteNavigation.channelNumber(v,420));assertEquals(-1,RemoteNavigation.channelNumber(null,420));}
 @Test public void twoPaneHorizontalNavigation(){assertEquals(1,RemoteNavigation.move(0,2,1,0));assertEquals(0,RemoteNavigation.move(1,2,-1,0));assertEquals(0,RemoteNavigation.move(0,2,0,1));assertEquals(1,RemoteNavigation.move(1,2,1,0));}
 @Test public void fourPaneGridNeverWrapsDiagonally(){for(int i=0;i<4;i++)for(int[] v:new int[][]{{1,0},{-1,0},{0,1},{0,-1}}){int n=RemoteNavigation.move(i,4,v[0],v[1]);assertTrue(n>=0&&n<4);assertTrue(n==i||Math.abs(i%2-n%2)+Math.abs(i/2-n/2)==1);}assertEquals(2,RemoteNavigation.move(0,4,0,1));assertEquals(3,RemoteNavigation.move(1,4,0,1));assertEquals(2,RemoteNavigation.move(2,4,-1,0));}
 @Test public void invalidPaneIsNotSelected(){assertEquals(-1,RemoteNavigation.move(0,3,1,0));assertEquals(-1,RemoteNavigation.move(4,4,1,0));assertEquals(0,RemoteNavigation.move(0,1,1,0));assertEquals(1,RemoteNavigation.move(1,4,1,1));}
}
