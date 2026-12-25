/* SPDX-License-Identifier: Apache-2.0 */
package org.zapnoria.tv;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.os.Handler;
import android.os.Looper;
import android.util.LruCache;
import java.io.*;
import java.net.*;
import java.util.concurrent.*;
import javax.net.ssl.HttpsURLConnection;

/** Best effort, bounded artwork; never runs on the player or UI thread. */
final class ChannelArtwork {
 private final Handler main=new Handler(Looper.getMainLooper());
 private final LruCache<String,Bitmap> cache=new LruCache<String,Bitmap>(2*1024*1024){@Override protected int sizeOf(String k,Bitmap b){return b.getByteCount();}};
 private final ThreadPoolExecutor worker=new ThreadPoolExecutor(1,1,0,TimeUnit.SECONDS,new ArrayBlockingQueue<>(3),new ThreadPoolExecutor.DiscardOldestPolicy());
 private volatile boolean closed;
 interface Result {void accept(Bitmap bitmap);}
 void load(String address,Result result){
  if(closed||address==null||address.length()>2048||!address.startsWith("https://"))return;
  Bitmap cached=cache.get(address);if(cached!=null){result.accept(cached);return;}
  worker.execute(()->{HttpsURLConnection conn=null;try{
   URL url=new URL(address);if(url.getUserInfo()!=null)return;
   conn=(HttpsURLConnection)url.openConnection();conn.setInstanceFollowRedirects(false);conn.setConnectTimeout(1800);conn.setReadTimeout(1800);conn.setRequestProperty("Accept","image/png,image/jpeg,image/webp");
   if(conn.getResponseCode()!=200||conn.getContentLength()>384*1024)return;
   ByteArrayOutputStream out=new ByteArrayOutputStream();try(InputStream in=conn.getInputStream()){byte[] buf=new byte[8192];int n;while((n=in.read(buf))!=-1){if(out.size()+n>384*1024)return;out.write(buf,0,n);}}
   byte[] bytes=out.toByteArray();BitmapFactory.Options o=new BitmapFactory.Options();o.inJustDecodeBounds=true;BitmapFactory.decodeByteArray(bytes,0,bytes.length,o);if(o.outWidth<=0||o.outHeight<=0||o.outWidth>4096||o.outHeight>4096)return;
   o.inSampleSize=1;while(Math.max(o.outWidth,o.outHeight)/o.inSampleSize>256)o.inSampleSize*=2;o.inJustDecodeBounds=false;Bitmap b=BitmapFactory.decodeByteArray(bytes,0,bytes.length,o);if(b==null||closed)return;cache.put(address,b);main.post(()->{if(!closed)result.accept(b);});
  }catch(Exception ignored){}finally{if(conn!=null)conn.disconnect();}});
 }
 void close(){closed=true;worker.shutdownNow();cache.evictAll();}
}
