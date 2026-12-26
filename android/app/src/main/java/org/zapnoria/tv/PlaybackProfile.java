/* SPDX-License-Identifier: Apache-2.0 */
package org.zapnoria.tv;
/** Quality ceilings, not promises of a particular rendition. */
final class PlaybackProfile {
 static final int AUTO=0,HD=1,SAVER=2;
 final int width,height,bitrate; final boolean lowest;
 private PlaybackProfile(int w,int h,int b,boolean l){width=w;height=h;bitrate=b;lowest=l;}
 static PlaybackProfile of(int mode,int count,int slot){
  int w=Integer.MAX_VALUE,h=Integer.MAX_VALUE,b=Integer.MAX_VALUE;
  if(count>1){w=slot==0?1280:count==4?640:854;h=slot==0?720:count==4?360:480;b=slot==0?3000000:count==4?900000:1600000;}
  if(mode==HD){w=Math.min(w,1280);h=Math.min(h,720);b=Math.min(b,3000000);}
  if(mode==SAVER){w=Math.min(w,854);h=Math.min(h,480);b=Math.min(b,1000000);}
  return new PlaybackProfile(w,h,b,count==4&&slot>0);
 }
}
