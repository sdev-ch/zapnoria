/* SPDX-License-Identifier: Apache-2.0 */
package org.zapnoria.tv;
/** Streaming PCM, one output frame per input frame. No lookahead or sample insertion. */
final class SignalDsp {
 static final int ORIGINAL=0,VOICE=1,NIGHT=2;
 private final float[] low,mid,frame;
 private final float a,b,attack,release;
 private float envelope=0;
 SignalDsp(int rate,int channels){
  low=new float[channels];mid=new float[channels];frame=new float[channels];
  a=(float)Math.exp(-2*Math.PI*180/rate);b=(float)Math.exp(-2*Math.PI*3500/rate);
  attack=(float)Math.exp(-1.0/(rate*.008));release=(float)Math.exp(-1.0/(rate*.15));
 }
 void process(short[] samples,int mode){
  float peak=0;
  for(int c=0;c<samples.length;c++){
   float x=samples[c]/32768f;low[c]=a*low[c]+(1-a)*x;mid[c]=b*mid[c]+(1-b)*x;
   // Voice presence: moderate mid emphasis, low rumble cut, headroom.
   float y=mode==VOICE?.83f*(x-.22f*low[c]+.35f*(mid[c]-low[c])):x;
   frame[c]=y;peak=Math.max(peak,Math.abs(y));
  }
  float k=peak>envelope?attack:release;envelope=k*envelope+(1-k)*peak;
  if(mode==ORIGINAL)return;
  float gain=1;
  if(mode==NIGHT){float threshold=.22f;gain=envelope>threshold?(float)Math.pow(threshold/envelope,.65):1f;gain*=1.12f;}
  for(int c=0;c<samples.length;c++)samples[c]=(short)Math.max(-32768,Math.min(32767,Math.round(frame[c]*gain*32768f)));
 }
}
