/* SPDX-License-Identifier: Apache-2.0 */
package org.zapnoria.tv;
import androidx.media3.common.C;
import androidx.media3.common.audio.AudioProcessor;
import androidx.media3.common.audio.BaseAudioProcessor;
import androidx.media3.common.util.UnstableApi;
import java.nio.ByteBuffer;
import java.nio.ByteOrder;

@UnstableApi final class SignalAudioProcessor extends BaseAudioProcessor {
 interface Mode {int current();}
 private final Mode mode;private SignalDsp dsp;private short[] frame;
 SignalAudioProcessor(Mode mode){this.mode=mode;}
 @Override protected AudioFormat onConfigure(AudioFormat format){return format.encoding==C.ENCODING_PCM_16BIT&&format.channelCount>0&&format.channelCount<=8?format:AudioFormat.NOT_SET;}
 @Override protected void onFlush(){if(inputAudioFormat.channelCount>0){frame=new short[inputAudioFormat.channelCount];dsp=new SignalDsp(inputAudioFormat.sampleRate,frame.length);}else{dsp=null;frame=null;}}
 @Override public void queueInput(ByteBuffer input){int n=input.remaining();ByteBuffer output=replaceOutputBuffer(n).order(ByteOrder.nativeOrder());int selected=mode.current();
  if(dsp==null||selected==SignalDsp.ORIGINAL||n%(frame.length*2)!=0){output.put(input);}else{input.order(ByteOrder.nativeOrder());while(input.remaining()>=frame.length*2){for(int c=0;c<frame.length;c++)frame[c]=input.getShort();dsp.process(frame,selected);for(short sample:frame)output.putShort(sample);}}
  output.flip();
 }
 @Override protected void onReset(){dsp=null;frame=null;}
}
