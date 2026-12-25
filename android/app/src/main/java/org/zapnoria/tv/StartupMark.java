/* SPDX-License-Identifier: Apache-2.0 */
package org.zapnoria.tv;

import android.content.Context;
import android.graphics.*;
import android.os.SystemClock;
import android.view.View;

/** Local vector mark. Draws only while attached; no minimum splash duration. */
final class StartupMark extends View {
    private final Paint paint=new Paint(Paint.ANTI_ALIAS_FLAG);
    private final Path z=new Path();
    private final int accent;
    private final boolean animated;
    private final long start=SystemClock.elapsedRealtime();
    private final RectF orbit=new RectF(13,13,115,115);
    private final SweepGradient sweep;
    private final LinearGradient face;
    StartupMark(Context context,int color,boolean motion){
        super(context);accent=color;animated=motion;
        z.moveTo(24,27);z.lineTo(104,27);z.lineTo(104,44);z.lineTo(51,83);z.lineTo(104,83);z.lineTo(104,101);z.lineTo(24,101);z.lineTo(24,84);z.lineTo(78,45);z.lineTo(24,45);z.close();
        sweep=new SweepGradient(64,64,new int[]{0x00200000,accent&0x00ffffff,accent,0xffffffff,accent&0x00ffffff},new float[]{0f,.22f,.52f,.64f,1f});
        face=new LinearGradient(28,27,100,101,Color.WHITE,accent,Shader.TileMode.CLAMP);
        setImportantForAccessibility(IMPORTANT_FOR_ACCESSIBILITY_NO);
    }
    @Override protected void onDraw(Canvas canvas){
        super.onDraw(canvas);float scale=Math.min(getWidth(),getHeight())/128f;
        canvas.save();canvas.translate(getWidth()/2f-64*scale,getHeight()/2f-64*scale);canvas.scale(scale,scale);
        paint.setShader(null);paint.setStyle(Paint.Style.STROKE);paint.setStrokeWidth(1f);paint.setColor((accent&0x00ffffff)|0x26000000);canvas.drawCircle(64,64,51,paint);
        float angle=animated?(SystemClock.elapsedRealtime()-start)%1700L*360f/1700f:25f;
        canvas.save();canvas.rotate(angle,64,64);paint.setShader(sweep);paint.setStrokeWidth(2.4f);canvas.drawOval(orbit,paint);paint.setShader(null);canvas.restore();
        canvas.save();canvas.scale(.57f,.57f,64,64);paint.setStyle(Paint.Style.FILL);paint.setShader(face);canvas.drawPath(z,paint);paint.setShader(null);canvas.restore();canvas.restore();
        if(animated&&isAttachedToWindow()&&getWindowVisibility()==VISIBLE)postInvalidateOnAnimation();
    }
}
