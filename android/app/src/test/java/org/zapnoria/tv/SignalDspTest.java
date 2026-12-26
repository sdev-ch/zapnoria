package org.zapnoria.tv;
import org.junit.Test;import static org.junit.Assert.*;
public class SignalDspTest {
 @Test public void originalIsExact(){SignalDsp d=new SignalDsp(48000,2);short[] f={-32768,32767};d.process(f,0);assertArrayEquals(new short[]{-32768,32767},f);}
 @Test public void nightReducesSustainedPeaks(){SignalDsp d=new SignalDsp(48000,2);short[] f=new short[2];for(int i=0;i<48000;i++){f[0]=30000;f[1]=-15000;d.process(f,2);}assertTrue(Math.abs(f[0])<18000);assertTrue(Math.abs(f[0]-(-2*f[1]))<=2);}
 @Test public void voiceReducesLowFrequencyRelativeToMid(){assertTrue(rms(1000)>rms(40)*1.12);}
 private double rms(int hz){SignalDsp d=new SignalDsp(48000,1);short[] f=new short[1];double sum=0;for(int i=0;i<48000;i++){f[0]=(short)(10000*Math.sin(2*Math.PI*hz*i/48000));d.process(f,1);if(i>=24000)sum+=f[0]*(double)f[0];}return Math.sqrt(sum/24000);}
}
