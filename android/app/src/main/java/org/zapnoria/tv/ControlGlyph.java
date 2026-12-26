/* SPDX-License-Identifier: Apache-2.0 */
package org.zapnoria.tv;

import android.graphics.Canvas;
import android.graphics.Paint;
import android.graphics.Path;
import android.graphics.ColorFilter;
import android.graphics.PixelFormat;
import android.graphics.Rect;
import android.graphics.drawable.Drawable;
import androidx.annotation.NonNull;

/** Compact native counterpart of the local SVG command family. */
final class ControlGlyph extends Drawable {
    private final String kind;private final int size;private final Paint paint=new Paint(Paint.ANTI_ALIAS_FLAG);
    ControlGlyph(String kind,int color){this(kind,color,24);}
    ControlGlyph(String kind,int color,int size){this.kind=kind;this.size=size;paint.setColor(color);paint.setStrokeWidth(1.8f);paint.setStrokeCap(Paint.Cap.ROUND);paint.setStrokeJoin(Paint.Join.ROUND);paint.setStyle(Paint.Style.STROKE);}
    private void path(Canvas c,float... v){Path p=new Path();p.moveTo(v[0],v[1]);for(int i=2;i<v.length;i+=2)p.lineTo(v[i],v[i+1]);c.drawPath(p,paint);}
    @Override public void draw(@NonNull Canvas c){Rect r=getBounds();c.save();c.translate(r.left,r.top);c.scale(r.width()/24f,r.height()/24f);
        switch(kind){
            case "previous":case "back":path(c,15,5,8,12,15,19);break;
            case "next":path(c,9,5,16,12,9,19);break;
            case "exit":path(c,10,4,4,4,4,20,10,20);path(c,10,12,21,12);path(c,16,7,21,12,16,17);break;
            case "pause":path(c,9,5,9,19);path(c,15,5,15,19);break;
            case "play":paint.setStyle(Paint.Style.FILL);path(c,7,5,19,12,7,19,7,5);paint.setStyle(Paint.Style.STROKE);break;
            case "retry":c.drawArc(4,4,20,20,0,300,false,paint);path(c,20,4,20,10,14,10);break;
            case "settings":path(c,4,7,7,7);path(c,12,7,20,7);c.drawCircle(9.5f,7,2.5f,paint);path(c,4,17,12,17);path(c,17,17,20,17);c.drawCircle(14.5f,17,2.5f,paint);break;
            case "search":c.drawCircle(10.5f,10.5f,6.5f,paint);path(c,16,16,21,21);break;
            case "last":path(c,9,5,4,10,9,15);path(c,4,10,14,10);c.drawArc(9,10,19,20,-90,180,false,paint);break;
            case "categories":c.drawRoundRect(3,4,10,11,2,2,paint);c.drawRoundRect(14,4,21,11,2,2,paint);c.drawRoundRect(3,15,10,20,2,2,paint);c.drawRoundRect(14,15,21,20,2,2,paint);break;
            case "channels":c.drawRoundRect(3,4,21,20,3,3,paint);path(c,8,4,8,20);path(c,12,9,17,9);path(c,12,12,17,12);path(c,12,15,17,15);break;
            default:c.drawRoundRect(3,4,21,20,2,2,paint);if(!"one".equals(kind))path(c,12,4,12,20);if("four".equals(kind))path(c,3,12,21,12);
        }c.restore();
    }
    @Override public void setAlpha(int alpha){paint.setAlpha(alpha);invalidateSelf();}
    @Override public void setColorFilter(ColorFilter filter){paint.setColorFilter(filter);invalidateSelf();}
    @Override public int getIntrinsicWidth(){return size;}
    @Override public int getIntrinsicHeight(){return size;}
    @Override public int getOpacity(){return PixelFormat.TRANSLUCENT;}
}
