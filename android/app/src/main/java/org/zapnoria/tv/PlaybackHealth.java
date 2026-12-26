/* SPDX-License-Identifier: Apache-2.0 */
package org.zapnoria.tv;
/** Per-tune local measurements, using caller supplied monotonic milliseconds. */
final class PlaybackHealth {
 long start=-1,ready=-1,firstFrame=-1,waiting=-1,waitTotal;
 int stalls;
 void reset(long now){start=now;ready=-1;firstFrame=-1;waiting=-1;waitTotal=0;stalls=0;}
 void state(long now,boolean isReady,boolean buffering,boolean requested){
  if(start<0)return;
  if(isReady&&ready<0)ready=Math.max(0,now-start);
  boolean waitingNow=ready>=0&&buffering&&requested;
  if(waitingNow&&waiting<0){waiting=now;stalls++;}
  else if(!waitingNow&&waiting>=0){waitTotal+=Math.max(0,now-waiting);waiting=-1;}
 }
 void frame(long now){if(start>=0&&firstFrame<0)firstFrame=Math.max(0,now-start);}
 long stallMs(long now){return waitTotal+(waiting>=0?Math.max(0,now-waiting):0);}
}
