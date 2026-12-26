/* SPDX-License-Identifier: Apache-2.0 */
package org.zapnoria.tv;
/** One-shot detector of an advancing media clock with no delivered video frames.
 * This is not a measurement of physical speaker-to-display lip sync. */
final class SyncGuard {
 private long previous=-1, advancingMs;
 private boolean recovered;
 void reset(){previous=-1;advancingMs=0;recovered=false;}
 boolean sample(long now,long position,long lastFrame,boolean eligible){
  long delta=previous<0?0:position-previous;previous=position;
  if(!eligible||lastFrame<=0||delta<200||delta>2500){advancingMs=0;return false;}
  advancingMs+=delta;
  if(!recovered&&now-lastFrame>=5500&&advancingMs>=3500){recovered=true;return true;}
  return false;
 }
}
