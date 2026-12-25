/* SPDX-License-Identifier: Apache-2.0 */
package org.zapnoria.tv;

import android.app.Activity;
import android.app.AlertDialog;
import android.graphics.drawable.Drawable;
import android.content.*;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.view.*;
import android.webkit.*;
import android.widget.*;
import androidx.annotation.NonNull;
import androidx.media3.common.*;
import androidx.media3.exoplayer.ExoPlayer;
import androidx.media3.ui.PlayerView;
import androidx.webkit.WebViewAssetLoader;
import org.json.*;
import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

public class MainActivity extends Activity {
    private static final String HOST="appassets.androidplatform.net", ENTRY="https://"+HOST+"/assets/index.html";
    private FrameLayout root, overlay;
    private WebView web;
    private ExoPlayer player;
    private PlayerView playerView;
    private TextView title, status;
    private LinearLayout controls;
    private JSONArray lineup;
    private volatile String interfaceLanguage = "en";
    private int themeAccent = 0xff72f5d9;
    private String localized(int id) { android.content.res.Configuration config = new android.content.res.Configuration(getResources().getConfiguration()); config.setLocale(java.util.Locale.forLanguageTag(interfaceLanguage)); return createConfigurationContext(config).getString(id); }
    private int channelIndex;
    private final Handler handler=new Handler(Looper.getMainLooper());
    private final ExecutorService network=Executors.newFixedThreadPool(2);
    private ValueCallback<Uri[]> chooser;
    private final Runnable hideControls=()->{if(controls!=null)controls.setVisibility(View.INVISIBLE);if(playerView!=null)playerView.requestFocus();};
    @Override public void onCreate(Bundle b){super.onCreate(b);getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);immersive();root=new FrameLayout(this);root.setBackgroundColor(Color.rgb(8,13,24));setContentView(root);
        web=new WebView(this);root.addView(web,new FrameLayout.LayoutParams(-1,-1));WebSettings s=web.getSettings();s.setJavaScriptEnabled(true);s.setDomStorageEnabled(true);s.setAllowFileAccess(false);s.setAllowContentAccess(true);s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);s.setMediaPlaybackRequiresUserGesture(true);s.setSupportMultipleWindows(false);
        WebViewAssetLoader loader=new WebViewAssetLoader.Builder().addPathHandler("/assets/",new WebViewAssetLoader.AssetsPathHandler(this)).build();
        web.setWebViewClient(new WebViewClient(){
            @Override public WebResourceResponse shouldInterceptRequest(WebView view,WebResourceRequest r){Uri u=r.getUrl();if(HOST.equals(u.getHost())){WebResourceResponse resp=loader.shouldInterceptRequest(u);if(resp!=null)return resp;return new WebResourceResponse("text/plain","UTF-8",new ByteArrayInputStream(new byte[0]));}return super.shouldInterceptRequest(view,r);}
            @Override public boolean shouldOverrideUrlLoading(WebView view,String url){return !ENTRY.equals(url);}
            @Override public boolean shouldOverrideUrlLoading(WebView view,WebResourceRequest req){return !ENTRY.equals(req.getUrl().toString());}
            @Override public void onPageFinished(WebView v,String u){if(ENTRY.equals(u)){web.requestFocus();}}
        });
        web.setWebChromeClient(new WebChromeClient(){@Override public boolean onShowFileChooser(WebView v,ValueCallback<Uri[]> cb,FileChooserParams p){if(chooser!=null)chooser.onReceiveValue(null);chooser=cb;try{Intent i=new Intent(Intent.ACTION_OPEN_DOCUMENT);i.setType("*/*");i.addCategory(Intent.CATEGORY_OPENABLE);startActivityForResult(i,43);return true;}catch(ActivityNotFoundException e){chooser=null;cb.onReceiveValue(null);return true;}}});
        web.addJavascriptInterface(new Bridge(),"ZapnoriaNative");web.loadUrl(ENTRY);
    }
    private void immersive(){getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_FULLSCREEN|View.SYSTEM_UI_FLAG_HIDE_NAVIGATION|View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY|View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN|View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION|View.SYSTEM_UI_FLAG_LAYOUT_STABLE);}
    @Override public void onWindowFocusChanged(boolean focus){super.onWindowFocusChanged(focus);if(focus)immersive();}
    @Override protected void onActivityResult(int req,int res,Intent data){super.onActivityResult(req,res,data);if(req==43&&chooser!=null){chooser.onReceiveValue(res==RESULT_OK&&data!=null&&data.getData()!=null?new Uri[]{data.getData()}:null);chooser=null;}}
    private boolean isLocal(){return web!=null&&ENTRY.equals(web.getUrl());}
    private static boolean allowed(String url,boolean rtsp){try{Uri u=Uri.parse(url);String scheme=u.getScheme();return u.getHost()!=null&&("https".equalsIgnoreCase(scheme)||"http".equalsIgnoreCase(scheme)||(rtsp&&"rtsp".equalsIgnoreCase(scheme)));}catch(Exception e){return false;}}
    private final class Bridge {
        @JavascriptInterface public void setLanguage(String language) { runOnUiThread(() -> { if (isLocal()) interfaceLanguage = "fr".equals(language) ? "fr" : "en"; }); }
        @JavascriptInterface public void setTheme(String theme) { runOnUiThread(() -> { if (isLocal()) { switch(theme) { case "violet": themeAccent=0xffc9a6ff; break; case "oled": themeAccent=0xffe0e8ff; break; case "amber": themeAccent=0xffffd08c; break; default: themeAccent=0xff72f5d9; } } }); }
        @JavascriptInterface public void fetchText(String id,String url){if(!id.matches("[0-9]{1,12}"))return;runOnUiThread(()->{if(!isLocal())return;network.submit(()->{try{send(id,true,readUrl(url));}catch(HttpStatusException e){send(id,false,"HTTP "+e.status);}catch(Exception e){send(id,false,localized(R.string.network_error));}});});}
        @JavascriptInterface public void fetchTextAuth(String id,String url,String auth){if(!id.matches("[0-9]{1,12}")||!auth.matches("Basic [A-Za-z0-9+/=]{1,8192}"))return;runOnUiThread(()->{if(!isLocal())return;network.submit(()->{try{send(id,true,readUrl(url,auth));}catch(HttpStatusException e){send(id,false,"HTTP "+e.status);}catch(Exception e){send(id,false,localized(R.string.auth_error));}});});}
        @JavascriptInterface public void play(String json,int index){runOnUiThread(()->{if(!isLocal()||json.length()>8*1024*1024)return;try{JSONArray arr=new JSONArray(json);if(arr.length()==0||arr.length()>20000||index<0||index>=arr.length())return;lineup=arr;channelIndex=index;openPlayer();}catch(JSONException ignored){}});}
        @JavascriptInterface public void copyText(String text){runOnUiThread(()->{if(isLocal()&&text.length()<15*1024*1024){ClipboardManager cm=(ClipboardManager)getSystemService(CLIPBOARD_SERVICE);cm.setPrimaryClip(ClipData.newPlainText("Zapnoria config",text));}});}
        @JavascriptInterface public void shareText(String text){runOnUiThread(()->{if(!isLocal()||text.length()>500000){Toast.makeText(MainActivity.this,localized(R.string.share_large),Toast.LENGTH_LONG).show();return;}Intent i=new Intent(Intent.ACTION_SEND);i.setType("application/json");i.putExtra(Intent.EXTRA_TEXT,text);try{startActivity(Intent.createChooser(i,localized(R.string.share_config)));}catch(ActivityNotFoundException e){Toast.makeText(MainActivity.this,localized(R.string.share_error),Toast.LENGTH_SHORT).show();}});}
    }
    private void send(String id,boolean ok,String text){runOnUiThread(()->{if(isLocal())web.evaluateJavascript("window.zapNativeResult("+JSONObject.quote(id)+","+ok+","+JSONObject.quote(text)+")",null);});}
    private static final class HttpStatusException extends IOException { final int status; HttpStatusException(int status) { this.status=status; } }
    private static String readUrl(String url)throws Exception{return readUrl(url,"");}
    private static String readUrl(String url,String auth)throws Exception{for(int redirects=0;redirects<6;redirects++){if(!allowed(url,false))throw new IOException();HttpURLConnection c=(HttpURLConnection)new URL(url).openConnection();c.setConnectTimeout(12000);c.setReadTimeout(18000);c.setInstanceFollowRedirects(false);c.setRequestProperty("User-Agent","Zapnoria/0.1.0");if(!auth.isEmpty())c.setRequestProperty("Authorization",auth);try{int code=c.getResponseCode();if(code>=300&&code<400){if(!auth.isEmpty())throw new IOException();String loc=c.getHeaderField("Location");if(loc==null)throw new IOException();String nextUrl=new URL(new URL(url),loc).toExternalForm();if(url.startsWith("https:")&&nextUrl.startsWith("http:"))throw new IOException();url=nextUrl;continue;}if(code<200||code>=300)throw new HttpStatusException(code);try(InputStream in=c.getInputStream();ByteArrayOutputStream out=new ByteArrayOutputStream()){byte[] buf=new byte[16384];int n;while((n=in.read(buf))!=-1){if(out.size()+n>15*1024*1024)throw new IOException();out.write(buf,0,n);}return new String(out.toByteArray(),StandardCharsets.UTF_8);}}finally{c.disconnect();}}throw new IOException();}
    private TextView text(String s,int sp){TextView t=new TextView(this);t.setText(s);t.setTextColor(Color.WHITE);t.setTextSize(sp);t.setPadding(dp(12),dp(8),dp(12),dp(8));return t;}
    private int dp(int n){return Math.round(n*getResources().getDisplayMetrics().density);}
    private Button button(String label,Runnable action){Button b=new Button(this);b.setText(label);b.setAllCaps(false);b.setOnClickListener(v->action.run());return b;}
    private void openPlayer(){closePlayer();overlay=new FrameLayout(this);overlay.setBackgroundColor(Color.BLACK);root.addView(overlay,new FrameLayout.LayoutParams(-1,-1));web.setVisibility(View.INVISIBLE);player=new ExoPlayer.Builder(this).build();playerView=new PlayerView(this);playerView.setPlayer(player);playerView.setUseController(false);playerView.setFocusable(true);overlay.addView(playerView,new FrameLayout.LayoutParams(-1,-1));controls=new LinearLayout(this);controls.setOrientation(LinearLayout.VERTICAL);controls.setPadding(dp(14),dp(12),dp(14),dp(14));controls.setBackgroundColor(0xd9111c2e);FrameLayout.LayoutParams panel=new FrameLayout.LayoutParams(-1,-2,Gravity.BOTTOM);overlay.addView(controls,panel);title=text("",22);status=text(localized(R.string.connecting),14);controls.addView(title);controls.addView(status);LinearLayout buttons=new LinearLayout(this);buttons.addView(button(localized(R.string.back),this::closePlayer));buttons.addView(button(localized(R.string.previous),()->zap(-1)));buttons.addView(button(localized(R.string.play_pause),()->{if(player!=null){if(player.isPlaying())player.pause();else player.play();}showControls();}));buttons.addView(button(localized(R.string.next),()->zap(1)));buttons.addView(button(localized(R.string.retry),this::tune));controls.addView(buttons);
        Button about=button(localized(R.string.about),this::showAbout);about.setTextSize(12);about.setTextColor(themeAccent);about.setMinWidth(0);about.setMinimumWidth(0);about.setMinHeight(dp(32));about.setMinimumHeight(dp(32));about.setPadding(dp(8),dp(4),dp(8),dp(4));Drawable mark=getDrawable(R.drawable.aio_signature);if(mark!=null){mark=mark.mutate();mark.setTint(themeAccent);mark.setBounds(0,0,dp(22),dp(14));about.setCompoundDrawablesRelative(mark,null,null,null);about.setCompoundDrawablePadding(dp(6));}LinearLayout.LayoutParams aboutParams=new LinearLayout.LayoutParams(-2,-2);aboutParams.gravity=Gravity.END;controls.addView(about,aboutParams);
        player.addListener(new Player.Listener(){@Override public void onPlaybackStateChanged(int s){if(status!=null){status.setText(s==Player.STATE_BUFFERING?localized(R.string.buffering):s==Player.STATE_READY?localized(R.string.ready):s==Player.STATE_ENDED?localized(R.string.ended):localized(R.string.connecting));if(s==Player.STATE_READY)showControls();}}@Override public void onPlayerError(@NonNull PlaybackException e){if(status!=null){status.setText(localized(R.string.stream_error)+e.getErrorCodeName());showControls();handler.removeCallbacks(hideControls);}}});
        playerView.setOnClickListener(v->{if(controls!=null&&controls.getVisibility()!=View.VISIBLE)showControls();else if(controls!=null)hideControls.run();});playerView.requestFocus();tune();}
    private void showAbout(){handler.removeCallbacks(hideControls);AlertDialog credit=new AlertDialog.Builder(this).setTitle(localized(R.string.about_title)).setMessage(localized(R.string.about_credits)).setNegativeButton(localized(R.string.about_close),null).setPositiveButton("aio.sdev.ch",(d,w)->{try{startActivity(new Intent(Intent.ACTION_VIEW,Uri.parse("https://aio.sdev.ch/")));}catch(ActivityNotFoundException ignored){}}).create();credit.setOnDismissListener(d->showControls());credit.show();credit.getButton(AlertDialog.BUTTON_POSITIVE).setTextColor(themeAccent);}
    private void tune(){if(player==null||lineup==null)return;JSONObject c=lineup.optJSONObject(channelIndex);if(c==null)return;String u=c.optString("url");if(!allowed(u,true)){status.setText(localized(R.string.invalid_stream));return;}title.setText(c.optString("name",localized(R.string.channel))+"   ·   "+(channelIndex+1)+" / "+lineup.length());MediaItem.Builder b=new MediaItem.Builder().setUri(u);String kind=c.optString("kind");if("hls".equals(kind))b.setMimeType(MimeTypes.APPLICATION_M3U8);else if("dash".equals(kind))b.setMimeType(MimeTypes.APPLICATION_MPD);player.setMediaItem(b.build());player.prepare();player.play();showControls();}
    private void zap(int step){if(lineup!=null&&lineup.length()>0){channelIndex=(channelIndex+step+lineup.length())%lineup.length();tune();}}
    private void showControls(){if(controls==null)return;controls.setVisibility(View.VISIBLE);handler.removeCallbacks(hideControls);handler.postDelayed(hideControls,6500);}
    private void closePlayer(){handler.removeCallbacks(hideControls);if(player!=null){player.release();player=null;}if(overlay!=null){root.removeView(overlay);overlay=null;}controls=null;title=null;status=null;playerView=null;if(web!=null){web.setVisibility(View.VISIBLE);web.requestFocus();}}
    @Override public boolean dispatchKeyEvent(KeyEvent ev){if(overlay!=null&&ev.getAction()==KeyEvent.ACTION_DOWN){int k=ev.getKeyCode();if(k==KeyEvent.KEYCODE_BACK){closePlayer();return true;}if(k==KeyEvent.KEYCODE_CHANNEL_UP||k==KeyEvent.KEYCODE_PAGE_UP||k==KeyEvent.KEYCODE_DPAD_UP){zap(1);return true;}if(k==KeyEvent.KEYCODE_CHANNEL_DOWN||k==KeyEvent.KEYCODE_PAGE_DOWN||k==KeyEvent.KEYCODE_DPAD_DOWN){zap(-1);return true;}if(k==KeyEvent.KEYCODE_MEDIA_PLAY_PAUSE){if(player.isPlaying())player.pause();else player.play();showControls();return true;}if(k==KeyEvent.KEYCODE_DPAD_CENTER&&controls.getVisibility()!=View.VISIBLE){showControls();((LinearLayout)controls.getChildAt(2)).getChildAt(0).requestFocus();return true;}}return super.dispatchKeyEvent(ev);}
    @Override public void onBackPressed(){if(overlay!=null){closePlayer();return;}web.evaluateJavascript("window.zapBack && window.zapBack()",r->{if(!"true".equals(r))finish();});}
    @Override protected void onStop(){super.onStop();if(player!=null)player.pause();}
    @Override protected void onDestroy(){closePlayer();network.shutdownNow();if(web!=null){web.removeJavascriptInterface("ZapnoriaNative");web.destroy();web=null;}super.onDestroy();}
}
