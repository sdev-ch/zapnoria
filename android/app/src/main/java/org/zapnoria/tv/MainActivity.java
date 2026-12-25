/* SPDX-License-Identifier: Apache-2.0 */
package org.zapnoria.tv;

import android.app.Activity;
import android.app.AlertDialog;
import androidx.media3.common.util.UnstableApi;
import android.app.UiModeManager;
import android.media.AudioManager;
import android.os.SystemClock;
import android.content.res.Configuration;
import android.graphics.drawable.GradientDrawable;
import android.graphics.drawable.StateListDrawable;
import android.text.TextUtils;
import java.util.ArrayList;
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

@UnstableApi
public class MainActivity extends Activity {
    private static final String HOST="appassets.androidplatform.net", ENTRY="https://"+HOST+"/assets/index.html";
    private FrameLayout root, overlay, startupLayer;
    private long startupTime;
    private final Runnable startupTimeout=this::finishStartup;
    private WebView web;
    private ExoPlayer player;
    private PlayerView playerView;
    private TextView title, status;
    private LinearLayout controls, drawer, zapBanner, commandRow;
    private Button playCommand;
    private TextView zapName,zapState;
    private final String[] paneErrors=new String[4];
    private int gridEpoch;
    private final Runnable hideZap=this::hideZapBanner;
    private FrameLayout videoStage;
    private ListView channelList;
    private TextView drawerTitle;
    private final ArrayList<Integer> drawerIndices = new ArrayList<>();
    private final ArrayList<ExoPlayer> extraPlayers = new ArrayList<>();
    private final ArrayList<FrameLayout> panes = new ArrayList<>();
    private final ArrayList<TextView> paneLabels = new ArrayList<>();
    private int[] paneChannels = new int[1];
    private int selectedPane = 0;
    private Uri selectedLocalMedia;
    private String pendingExport;
    private final StringBuilder channelDigits=new StringBuilder();
    private final long[] tuneStarted=new long[4];
    private final Runnable commitDigits=this::commitChannelNumber;
    private int[] previousChannels=new int[]{-1};
    private String drawerGroup="",drawerQuery="";
    private void commitChannelNumber(){try{int n=RemoteNavigation.channelNumber(channelDigits.toString(),lineup==null?0:lineup.length());if(n>=0)chooseChannel(n);}finally{channelDigits.setLength(0);}}
    private boolean television;
    private volatile boolean trustedPage;
    private DeviceLibrary deviceLibrary;
    private JSONArray lineup;
    private volatile String interfaceLanguage = "en";
    private int themeAccent = 0xff72f5d9;
    private String localized(int id) { android.content.res.Configuration config = new android.content.res.Configuration(getResources().getConfiguration()); config.setLocale(java.util.Locale.forLanguageTag(interfaceLanguage)); return createConfigurationContext(config).getString(id); }
    private int channelIndex;
    private final Handler handler=new Handler(Looper.getMainLooper());
    private final ExecutorService network=Executors.newFixedThreadPool(2);
    private ValueCallback<Uri[]> chooser;
    private final Runnable hideControls=()->{if(drawer!=null&&drawer.getVisibility()==View.VISIBLE)return;if(controls!=null)controls.setVisibility(View.GONE);if(playerView!=null)playerView.requestFocus();};
    @Override public void onCreate(Bundle b){super.onCreate(b);UiModeManager manager=(UiModeManager)getSystemService(UI_MODE_SERVICE);television=(manager!=null&&manager.getCurrentModeType()==Configuration.UI_MODE_TYPE_TELEVISION)||getPackageManager().hasSystemFeature("android.software.leanback");deviceLibrary=new DeviceLibrary(this);getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);immersive();root=new FrameLayout(this);root.setBackgroundColor(Color.rgb(8,13,24));setContentView(root);startupTime=SystemClock.elapsedRealtime();
        web=new WebView(this);root.addView(web,new FrameLayout.LayoutParams(-1,-1));showStartup();WebSettings s=web.getSettings();s.setJavaScriptEnabled(true);s.setDomStorageEnabled(true);s.setAllowFileAccess(false);s.setAllowContentAccess(true);s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);s.setMediaPlaybackRequiresUserGesture(true);s.setSupportMultipleWindows(false);
        WebViewAssetLoader loader=new WebViewAssetLoader.Builder().addPathHandler("/assets/",new WebViewAssetLoader.AssetsPathHandler(this)).build();
        web.setWebViewClient(new WebViewClient(){
            @Override public WebResourceResponse shouldInterceptRequest(WebView view,WebResourceRequest r){Uri u=r.getUrl();if(HOST.equals(u.getHost())){WebResourceResponse resp=loader.shouldInterceptRequest(u);if(resp!=null)return resp;return new WebResourceResponse("text/plain","UTF-8",new ByteArrayInputStream(new byte[0]));}return super.shouldInterceptRequest(view,r);}
            @Override public boolean shouldOverrideUrlLoading(WebView view,String url){return !ENTRY.equals(url);}
            @Override public boolean shouldOverrideUrlLoading(WebView view,WebResourceRequest req){return !ENTRY.equals(req.getUrl().toString());}
            @Override public void onPageStarted(WebView v,String u,android.graphics.Bitmap icon){trustedPage=ENTRY.equals(u);}
            @Override public void onPageFinished(WebView v,String u){if(ENTRY.equals(u)&&overlay==null){web.requestFocus();web.evaluateJavascript("window.zapTVFocus && window.zapTVFocus()",null);}}
        });
        web.setWebChromeClient(new WebChromeClient(){@Override public boolean onShowFileChooser(WebView v,ValueCallback<Uri[]> cb,FileChooserParams p){if(chooser!=null)chooser.onReceiveValue(null);chooser=cb;try{Intent i=new Intent(Intent.ACTION_OPEN_DOCUMENT);i.setType("*/*");i.addCategory(Intent.CATEGORY_OPENABLE);startActivityForResult(i,43);return true;}catch(ActivityNotFoundException e){chooser=null;cb.onReceiveValue(null);return true;}}});
        web.addJavascriptInterface(new Bridge(),"ZapnoriaNative");web.loadUrl(ENTRY);
    }
    private void showStartup(){
        startupLayer=new FrameLayout(this);startupLayer.setBackgroundColor(0xff080d18);
        StartupMark mark=new StartupMark(this,themeAccent,motionEnabled());startupLayer.addView(mark,new FrameLayout.LayoutParams(dp(156),dp(156),Gravity.CENTER));
        root.addView(startupLayer,new FrameLayout.LayoutParams(-1,-1));startupLayer.setImportantForAccessibility(View.IMPORTANT_FOR_ACCESSIBILITY_NO);
        handler.postDelayed(startupTimeout,12000);
    }
    private void finishStartup(){handler.removeCallbacks(startupTimeout);if(startupLayer==null)return;FrameLayout layer=startupLayer;startupLayer=null;android.util.Log.d("ZapnoriaPerf","startup_ui_ms="+(SystemClock.elapsedRealtime()-startupTime));if(motionEnabled()&&overlay==null){layer.animate().alpha(0f).setDuration(150).withEndAction(()->{if(root!=null)root.removeView(layer);}).start();}else if(root!=null)root.removeView(layer);}
    private void immersive(){if(!television&&overlay==null){getWindow().getDecorView().setSystemUiVisibility(0);return;}getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_FULLSCREEN|View.SYSTEM_UI_FLAG_HIDE_NAVIGATION|View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY|View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN|View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION|View.SYSTEM_UI_FLAG_LAYOUT_STABLE);}
    @Override public void onWindowFocusChanged(boolean focus){super.onWindowFocusChanged(focus);if(focus)immersive();}
    @Override protected void onActivityResult(int req,int res,Intent data){super.onActivityResult(req,res,data);if(req==43&&chooser!=null){chooser.onReceiveValue(res==RESULT_OK&&data!=null&&data.getData()!=null?new Uri[]{data.getData()}:null);chooser=null;}else if(req==45){String dataToSave=pendingExport;pendingExport=null;if(res==RESULT_OK&&data!=null&&data.getData()!=null&&dataToSave!=null){final Uri dest=data.getData();network.submit(()->{try(OutputStream out=getContentResolver().openOutputStream(dest,"w")){if(out==null)throw new IOException();out.write(dataToSave.getBytes(StandardCharsets.UTF_8));runOnUiThread(()->Toast.makeText(this,localized(R.string.export_done),Toast.LENGTH_SHORT).show());}catch(Exception e){runOnUiThread(()->Toast.makeText(this,localized(R.string.share_error),Toast.LENGTH_LONG).show());}});}}else if(req==44&&res==RESULT_OK&&data!=null&&data.getData()!=null){Uri u=data.getData();if(!"content".equals(u.getScheme()))return;try{selectedLocalMedia=u;JSONObject item=new JSONObject();item.put("name",localized(R.string.local_media));item.put("url",u.toString());item.put("group",localized(R.string.local_media));lineup=new JSONArray().put(item);channelIndex=0;openPlayer();}catch(JSONException ignored){}}}
    private boolean isLocal(){return web!=null&&ENTRY.equals(web.getUrl());}
    private static boolean allowed(String url,boolean rtsp){try{Uri u=Uri.parse(url);String scheme=u.getScheme();return u.getHost()!=null&&("https".equalsIgnoreCase(scheme)||"http".equalsIgnoreCase(scheme)||(rtsp&&"rtsp".equalsIgnoreCase(scheme)));}catch(Exception e){return false;}}
    private final class Bridge {
        @JavascriptInterface public boolean isTelevision(){return television;}
        @JavascriptInterface public void uiReady(){runOnUiThread(()->{if(isLocal())finishStartup();});}
        @JavascriptInterface public String loadLibrary(){return trustedPage?deviceLibrary.load():null;}
        @JavascriptInterface public boolean saveLibrary(String payload){return trustedPage&&deviceLibrary.save(payload);}
        @JavascriptInterface public void saveConfigFile(String text,String name){runOnUiThread(()->{if(!isLocal()||text==null||text.length()>22*1024*1024||pendingExport!=null||!("zapnoria-config.json".equals(name)||"zapnoria-vault.json".equals(name)))return;pendingExport=text;Intent i=new Intent(Intent.ACTION_CREATE_DOCUMENT);i.setType("application/json");i.addCategory(Intent.CATEGORY_OPENABLE);i.putExtra(Intent.EXTRA_TITLE,name);try{startActivityForResult(i,45);}catch(ActivityNotFoundException e){pendingExport=null;Toast.makeText(MainActivity.this,localized(R.string.media_picker_error),Toast.LENGTH_LONG).show();}});}
        @JavascriptInterface public void openMedia(){runOnUiThread(()->{if(!isLocal())return;Intent i=new Intent(Intent.ACTION_OPEN_DOCUMENT);i.setType("*/*");i.putExtra(Intent.EXTRA_MIME_TYPES,new String[]{"video/*","audio/*"});i.addCategory(Intent.CATEGORY_OPENABLE);try{startActivityForResult(i,44);}catch(ActivityNotFoundException e){Toast.makeText(MainActivity.this,localized(R.string.media_picker_error),Toast.LENGTH_LONG).show();}});}
        @JavascriptInterface public void setLanguage(String language) { runOnUiThread(() -> { if (isLocal()) interfaceLanguage = "fr".equals(language) ? "fr" : "en"; }); }
        @JavascriptInterface public void setTheme(String theme) { runOnUiThread(() -> { if (isLocal()) { switch(theme) { case "violet": themeAccent=0xffc9a6ff; break; case "oled": themeAccent=0xffe0e8ff; break; case "amber": themeAccent=0xffffd08c; break; default: themeAccent=0xff72f5d9; } } }); }
        @JavascriptInterface public void fetchText(String id,String url){if(!id.matches("[0-9]{1,12}"))return;runOnUiThread(()->{if(!isLocal())return;network.submit(()->{try{send(id,true,readUrl(url));}catch(HttpStatusException e){send(id,false,"HTTP "+e.status);}catch(Exception e){send(id,false,localized(R.string.network_error));}});});}
        @JavascriptInterface public void fetchTextAuth(String id,String url,String auth){if(!id.matches("[0-9]{1,12}")||!auth.matches("Basic [A-Za-z0-9+/=]{1,8192}"))return;runOnUiThread(()->{if(!isLocal())return;network.submit(()->{try{send(id,true,readUrl(url,auth));}catch(HttpStatusException e){send(id,false,"HTTP "+e.status);}catch(Exception e){send(id,false,localized(R.string.auth_error));}});});}
        @JavascriptInterface public void play(String json,int index){runOnUiThread(()->{if(!isLocal()||json.length()>8*1024*1024)return;try{JSONArray arr=new JSONArray(json);if(arr.length()==0||arr.length()>20000||index<0||index>=arr.length())return;selectedLocalMedia=null;lineup=arr;channelIndex=index;openPlayer();}catch(JSONException ignored){}});}
        @JavascriptInterface public void copyText(String text){runOnUiThread(()->{if(isLocal()&&text.length()<15*1024*1024){ClipboardManager cm=(ClipboardManager)getSystemService(CLIPBOARD_SERVICE);cm.setPrimaryClip(ClipData.newPlainText("Zapnoria config",text));}});}
        @JavascriptInterface public void shareText(String text){runOnUiThread(()->{if(!isLocal()||text.length()>500000){Toast.makeText(MainActivity.this,localized(R.string.share_large),Toast.LENGTH_LONG).show();return;}Intent i=new Intent(Intent.ACTION_SEND);i.setType("application/json");i.putExtra(Intent.EXTRA_TEXT,text);try{startActivity(Intent.createChooser(i,localized(R.string.share_config)));}catch(ActivityNotFoundException e){Toast.makeText(MainActivity.this,localized(R.string.share_error),Toast.LENGTH_SHORT).show();}});}
    }
    private void send(String id,boolean ok,String text){runOnUiThread(()->{if(isLocal())web.evaluateJavascript("window.zapNativeResult("+JSONObject.quote(id)+","+ok+","+JSONObject.quote(text)+")",null);});}
    private static final class HttpStatusException extends IOException { final int status; HttpStatusException(int status) { this.status=status; } }
    private static String readUrl(String url)throws Exception{return readUrl(url,"");}
    private static String readUrl(String url,String auth)throws Exception{for(int redirects=0;redirects<6;redirects++){if(!allowed(url,false))throw new IOException();HttpURLConnection c=(HttpURLConnection)new URL(url).openConnection();c.setConnectTimeout(12000);c.setReadTimeout(18000);c.setInstanceFollowRedirects(false);c.setRequestProperty("User-Agent","Zapnoria/0.1.1");if(!auth.isEmpty())c.setRequestProperty("Authorization",auth);try{int code=c.getResponseCode();if(code>=300&&code<400){if(!auth.isEmpty())throw new IOException();String loc=c.getHeaderField("Location");if(loc==null)throw new IOException();String nextUrl=new URL(new URL(url),loc).toExternalForm();if(url.startsWith("https:")&&nextUrl.startsWith("http:"))throw new IOException();url=nextUrl;continue;}if(code<200||code>=300)throw new HttpStatusException(code);try(InputStream in=c.getInputStream();ByteArrayOutputStream out=new ByteArrayOutputStream()){byte[] buf=new byte[16384];int n;while((n=in.read(buf))!=-1){if(out.size()+n>15*1024*1024)throw new IOException();out.write(buf,0,n);}return new String(out.toByteArray(),StandardCharsets.UTF_8);}}finally{c.disconnect();}}throw new IOException();}
    private TextView text(String s,int sp){TextView t=new TextView(this);t.setText(s);t.setTextColor(Color.WHITE);t.setTextSize(sp);t.setPadding(dp(12),dp(8),dp(12),dp(8));return t;}
    private int dp(int n){return Math.round(n*getResources().getDisplayMetrics().density);}
    private void hideZapBanner(){if(zapBanner!=null)zapBanner.setVisibility(View.GONE);}
    private int drawerWidth(){int w=root.getWidth()>0?root.getWidth():getResources().getDisplayMetrics().widthPixels;return Math.min(dp(television?320:340),Math.max(dp(160),w*(television?32:90)/100));}
    private int overlayWidth(int maxDp,int marginDp){int w=root.getWidth()>0?root.getWidth():getResources().getDisplayMetrics().widthPixels;return Math.max(dp(120),Math.min(dp(maxDp),w-dp(marginDp*2)));}
    private GradientDrawable glass(int top,int bottom,int radius){GradientDrawable d=new GradientDrawable(GradientDrawable.Orientation.TOP_BOTTOM,new int[]{top,bottom});d.setCornerRadius(dp(radius));d.setStroke(dp(1),0x287fffff);return d;}
    private void resizePlaybackChrome(){if(controls!=null){FrameLayout.LayoutParams p=(FrameLayout.LayoutParams)controls.getLayoutParams();p.width=overlayWidth(television?720:420,8);controls.setLayoutParams(p);}if(zapBanner!=null){FrameLayout.LayoutParams p=(FrameLayout.LayoutParams)zapBanner.getLayoutParams();p.width=overlayWidth(television?500:360,10);zapBanner.setLayoutParams(p);}}
    private ExoPlayer newPlayer(){return new ExoPlayer.Builder(this,new androidx.media3.exoplayer.DefaultRenderersFactory(this).setEnableDecoderFallback(true)).build();}
    private GradientDrawable fill(int color,int stroke,int radius){GradientDrawable d=new GradientDrawable();d.setColor(color);d.setCornerRadius(dp(radius));if(stroke!=0)d.setStroke(dp(2),stroke);return d;}
    private StateListDrawable focusBackground(){StateListDrawable d=new StateListDrawable();d.addState(new int[]{android.R.attr.state_focused},fill(0xd8294555,themeAccent,10));d.addState(new int[]{android.R.attr.state_selected},fill(0xd8294555,themeAccent,10));d.addState(new int[]{android.R.attr.state_activated},fill(0xd8294555,themeAccent,10));d.addState(new int[]{android.R.attr.state_pressed},fill(0xff31495a,themeAccent,12));d.addState(new int[]{},fill(0x40192333,0,10));return d;}
    private Button button(String label,Runnable action){Button b=new Button(this);b.setText(label);b.setTextColor(Color.WHITE);b.setTextSize(television?16:13);b.setAllCaps(false);b.setMinWidth(0);b.setMinimumWidth(0);b.setMinHeight(dp(television?38:44));b.setMinimumHeight(dp(television?38:44));b.setPadding(dp(5),dp(3),dp(5),dp(3));b.setBackground(focusBackground());String glyph=controlGlyph(label);if(glyph!=null){ControlGlyph mark=new ControlGlyph(glyph,Color.WHITE);mark.setBounds(0,0,dp(18),dp(18));b.setContentDescription(label);b.setCompoundDrawables(mark,null,null,null);b.setCompoundDrawablePadding(dp(5));b.setTextSize(television?13:12);b.setMaxLines(1);b.setEllipsize(TextUtils.TruncateAt.END);}b.setFocusable(true);b.setOnFocusChangeListener((v,f)->{v.animate().cancel();if(motionEnabled())v.animate().scaleX(f?1.035f:1f).scaleY(f?1.035f:1f).setDuration(100).start();else{v.setScaleX(1f);v.setScaleY(1f);}});b.setOnClickListener(v->action.run());return b;}
    private boolean motionEnabled(){return android.os.Build.VERSION.SDK_INT<26||android.animation.ValueAnimator.areAnimatorsEnabled();}
    private void revealPanel(View v,float dx,float dy){v.animate().cancel();v.setVisibility(View.VISIBLE);if(!motionEnabled()){v.setAlpha(1f);v.setTranslationX(0);v.setTranslationY(0);return;}v.setAlpha(.75f);v.setTranslationX(dx);v.setTranslationY(dy);v.animate().alpha(1f).translationX(0).translationY(0).setDuration(190).setInterpolator(new android.view.animation.DecelerateInterpolator()).start();}
    private String controlGlyph(String label){
        if(label.equals(localized(R.string.channels)))return "channels";
        if(label.equals(localized(R.string.previous)))return "previous";
        if(label.equals(localized(R.string.next)))return "next";
        if(label.equals(localized(R.string.play_pause)))return "play";if(label.equals(localized(R.string.view_layout)))return "two";
        if(label.equals(localized(R.string.back))||label.equals(localized(R.string.about_close)))return "back";
        if(label.equals(localized(R.string.retry)))return "retry";
        if(label.equals(localized(R.string.player_options))||label.equals(localized(R.string.controls)))return "settings";
        if(label.equals(localized(R.string.categories)))return "categories";
        if(label.equals(localized(R.string.find_channel)))return "search";
        if(label.equals(localized(R.string.last_channel)))return "last";
        if(label.equals("2 ×"))return "two";if(label.equals("4 ×"))return "four";if(label.equals("1 ×"))return "one";
        return null;
    }
    private void addControl(LinearLayout row,View b){LinearLayout.LayoutParams p=new LinearLayout.LayoutParams(0,dp(television?38:44),1);p.setMargins(dp(2),dp(2),dp(2),dp(2));row.addView(b,p);}
    private int currentChannel(){return paneChannels.length>selectedPane?paneChannels[selectedPane]:channelIndex;}
    private ExoPlayer activePlayer(){return selectedPane==0?player:extraPlayers.get(selectedPane-1);}
    private void openPlayer(){finishStartup();
        closePlayer();paneChannels=new int[]{channelIndex};previousChannels=new int[]{-1};drawerGroup="";drawerQuery="";selectedPane=0;overlay=new FrameLayout(this);overlay.setBackgroundColor(Color.BLACK);root.addView(overlay,new FrameLayout.LayoutParams(-1,-1));web.setVisibility(View.INVISIBLE);immersive();
        videoStage=new FrameLayout(this);overlay.addView(videoStage,new FrameLayout.LayoutParams(-1,-1));player=newPlayer();playerView=new PlayerView(this);playerView.setPlayer(player);playerView.setUseController(false);playerView.setFocusable(true);playerView.setOnClickListener(v->{if(television){selectPane(0);openDrawer();}else{selectPane(0);if(controls.getVisibility()==View.VISIBLE)hideControls.run();else showControls();}});if(!television)attachTouchGestures(playerView);buildGrid(1);
        controls=new LinearLayout(this);controls.setOrientation(LinearLayout.VERTICAL);controls.setPadding(dp(6),dp(3),dp(6),dp(4));controls.setBackground(glass(0x990a111c,0xd008111c,14));FrameLayout.LayoutParams panel=new FrameLayout.LayoutParams(overlayWidth(television?720:420,8),-2,Gravity.BOTTOM|Gravity.CENTER_HORIZONTAL);panel.bottomMargin=dp(10);overlay.addView(controls,panel);
        LinearLayout info=new LinearLayout(this);info.setGravity(Gravity.CENTER_VERTICAL);title=text("",television?16:14);title.setPadding(dp(6),0,dp(4),0);title.setSingleLine(true);title.setEllipsize(TextUtils.TruncateAt.END);status=text(localized(R.string.connecting),television?12:11);status.setPadding(0,0,dp(6),0);status.setSingleLine(true);status.setMaxWidth(dp(television?240:130));status.setEllipsize(TextUtils.TruncateAt.END);info.addView(title,new LinearLayout.LayoutParams(0,-2,1));info.addView(status,new LinearLayout.LayoutParams(-2,-2));controls.addView(info);
        commandRow=new LinearLayout(this);commandRow.setGravity(Gravity.CENTER);controls.addView(commandRow);
        addDock(localized(R.string.channels),this::openDrawer);
        if(television)addDock(localized(R.string.previous),()->zap(-1));
        playCommand=addDock(localized(R.string.play_pause),()->{ExoPlayer p=activePlayer();if(p.isPlaying())p.pause();else p.play();updatePlayGlyph();showControls();});
        addDock(localized(R.string.next),()->zap(1));
        if(lineup.length()>1&&!isRadioLineup())addDock(localized(R.string.view_layout),this::showViewLayout);
        addDock(localized(R.string.player_options),this::showPlayerOptions);
        if(television)addDock(localized(R.string.back),this::closePlayer);
        ImageButton about=new ImageButton(this);about.setContentDescription("AIO · "+localized(R.string.about));about.setBackground(focusBackground());about.setImageAlpha(190);about.setPadding(dp(12),dp(10),dp(12),dp(10));about.setScaleType(ImageView.ScaleType.FIT_CENTER);Drawable mark=getDrawable(R.drawable.aio_signature);if(mark!=null){mark=mark.mutate();mark.setTint(themeAccent);about.setImageDrawable(mark);}about.setOnFocusChangeListener((v,f)->{about.setImageAlpha(f?255:190);if(f&&status!=null)status.setText(localized(R.string.about));});about.setOnClickListener(v->showAbout());addDockView(about);
        linkDockFocus();
        zapBanner=new LinearLayout(this);zapBanner.setGravity(Gravity.CENTER_VERTICAL);zapBanner.setPadding(dp(10),0,dp(10),0);zapBanner.setBackground(glass(0x80101723,0xc0101723,10));zapName=text("",television?16:14);zapName.setPadding(0,0,dp(7),0);zapName.setSingleLine(true);zapName.setEllipsize(TextUtils.TruncateAt.END);zapState=text("",television?12:11);zapState.setPadding(0,0,0,0);zapState.setSingleLine(true);zapState.setMaxWidth(dp(television?180:110));zapState.setEllipsize(TextUtils.TruncateAt.END);zapState.setTextColor(themeAccent);zapBanner.addView(zapName,new LinearLayout.LayoutParams(0,-2,1));zapBanner.addView(zapState,new LinearLayout.LayoutParams(-2,-2));FrameLayout.LayoutParams zp=new FrameLayout.LayoutParams(overlayWidth(television?500:360,10),dp(television?38:34),Gravity.BOTTOM|Gravity.START);zp.setMargins(dp(10),0,dp(10),dp(14));overlay.addView(zapBanner,zp);zapBanner.setVisibility(View.GONE);controls.setVisibility(View.GONE);
        player.addListener(new Player.Listener(){@Override public void onIsPlayingChanged(boolean playing){if(selectedPane==0)updatePlayGlyph();}@Override public void onRenderedFirstFrame(){recordFirstFrame(0);}@Override public void onPlaybackStateChanged(int state){if(selectedPane==0&&status!=null){String msg=state==Player.STATE_BUFFERING?localized(R.string.buffering):state==Player.STATE_READY?localized(R.string.ready):state==Player.STATE_ENDED?localized(R.string.ended):localized(R.string.connecting);status.setText(msg);if(zapState!=null)zapState.setText(msg);}}@Override public void onPlayerError(@NonNull PlaybackException e){paneErrors[0]=e.getErrorCodeName();updatePaneLabels();if(selectedPane==0&&status!=null){status.setText(localized(R.string.stream_error)+e.getErrorCodeName());showControls();handler.removeCallbacks(hideControls);}}});
        playerView.requestFocus();tunePane(0);showZapBanner();
    }
    private void addDockView(View v){v.setId(View.generateViewId());v.setFocusable(true);LinearLayout.LayoutParams p=new LinearLayout.LayoutParams(0,dp(48),1);p.setMargins(0,0,0,0);commandRow.addView(v,p);}
    private Button addDock(String label,Runnable action){Button b=button(label,action);b.setContentDescription(label);b.setText("");b.setPadding(0,0,0,0);b.setGravity(Gravity.CENTER);b.setMinHeight(dp(48));b.setMinimumHeight(dp(48));String glyph=controlGlyph(label);if(glyph!=null){ControlGlyph icon=new ControlGlyph(glyph,Color.WHITE);icon.setBounds(0,0,dp(22),dp(22));b.setCompoundDrawables(null,icon,null,null);b.setCompoundDrawablePadding(0);}b.setOnFocusChangeListener((v,f)->{if(f&&status!=null)status.setText(b.getContentDescription());});addDockView(b);return b;}
    private void linkDockFocus(){int n=commandRow.getChildCount();for(int i=0;i<n;i++){View v=commandRow.getChildAt(i);v.setNextFocusLeftId(commandRow.getChildAt(Math.max(0,i-1)).getId());v.setNextFocusRightId(commandRow.getChildAt(Math.min(n-1,i+1)).getId());v.setNextFocusUpId(v.getId());v.setNextFocusDownId(v.getId());}}
    private void updatePlayGlyph(){if(playCommand==null||player==null)return;boolean playing=activePlayer().isPlaying();ControlGlyph icon=new ControlGlyph(playing?"pause":"play",Color.WHITE);icon.setBounds(0,0,dp(22),dp(22));playCommand.setCompoundDrawables(null,icon,null,null);playCommand.setContentDescription(localized(playing?R.string.pause_action:R.string.play_action));}
    private void showViewLayout(){handler.removeCallbacks(hideControls);int[] counts=television&&lineup.length()>=4?new int[]{1,2,4}:new int[]{1,2};String[] labels=new String[counts.length];int selected=0;for(int i=0;i<counts.length;i++){labels[i]=localized(counts[i]==1?R.string.single_view:counts[i]==2?R.string.dual_view:R.string.quad_view);if(counts[i]==paneChannels.length)selected=i;}AlertDialog d=new AlertDialog.Builder(this).setTitle(localized(R.string.view_layout)).setSingleChoiceItems(labels,selected,(dlg,i)->{dlg.dismiss();switchGrid(counts[i]);}).setNegativeButton(android.R.string.cancel,null).create();d.setOnDismissListener(x->{if(controls!=null&&controls.getVisibility()==View.VISIBLE)showControls();});d.show();}
    private String channelName(int index){JSONObject c=lineup==null?null:lineup.optJSONObject(index);return c==null?localized(R.string.channel):c.optString("name",localized(R.string.channel));}
    private void buildGrid(int count){
        if(playerView.getParent() instanceof android.view.ViewGroup)((android.view.ViewGroup)playerView.getParent()).removeView(playerView);
        for(FrameLayout cell:panes){if(cell.getChildCount()>0&&cell.getChildAt(0) instanceof PlayerView&&cell.getChildAt(0)!=playerView)((PlayerView)cell.getChildAt(0)).setPlayer(null);}videoStage.removeAllViews();panes.clear();paneLabels.clear();LinearLayout grid=new LinearLayout(this);grid.setOrientation(LinearLayout.VERTICAL);videoStage.addView(grid,new FrameLayout.LayoutParams(-1,-1));boolean portrait=!television&&getResources().getConfiguration().orientation==Configuration.ORIENTATION_PORTRAIT;int rows=count==4||count==2&&portrait?2:1,columns=count==1||count==2&&portrait?1:2;
        for(int r=0;r<rows;r++){LinearLayout row=new LinearLayout(this);row.setOrientation(LinearLayout.HORIZONTAL);grid.addView(row,new LinearLayout.LayoutParams(-1,0,1));for(int col=0;col<columns;col++){int i=r*columns+col;FrameLayout cell=new FrameLayout(this);LinearLayout.LayoutParams cp=new LinearLayout.LayoutParams(0,-1,1);if(count>1)cp.setMargins(dp(2),dp(2),dp(2),dp(2));row.addView(cell,cp);panes.add(cell);
            PlayerView pv=i==0?playerView:new PlayerView(this);if(i>0){pv.setPlayer(extraPlayers.get(i-1));pv.setUseController(false);pv.setFocusable(false);pv.setOnClickListener(v->{selectPane(i);if(television)openDrawer();else showControls();});}cell.addView(pv,new FrameLayout.LayoutParams(-1,-1));TextView label=text("",television?16:14);label.setPadding(dp(8),dp(4),dp(8),dp(4));label.setOnClickListener(v->{selectPane(i);openDrawer();});label.setSingleLine(true);label.setEllipsize(TextUtils.TruncateAt.END);label.setBackgroundColor(0x8a0b1220);label.setVisibility(count==1?View.GONE:View.VISIBLE);cell.addView(label,new FrameLayout.LayoutParams(-1,-2,Gravity.TOP));paneLabels.add(label);
        }}selectPane(Math.min(selectedPane,count-1));
    }
    private void recordFirstFrame(int pane){if(tuneStarted[pane]>0){android.util.Log.d("ZapnoriaPerf","first_frame_ms="+(SystemClock.elapsedRealtime()-tuneStarted[pane])+" pane="+pane);tuneStarted[pane]=0;}}
    private void attachTouchGestures(PlayerView view){
        final AudioManager audio=(AudioManager)getSystemService(AUDIO_SERVICE);
        final GestureDetector detector=new GestureDetector(this,new GestureDetector.SimpleOnGestureListener(){
            private float x,y,initialBrightness;private int initialVolume;private boolean moved;private int mode;
            @Override public boolean onDown(MotionEvent e){x=e.getX();y=e.getY();mode=0;moved=false;initialVolume=audio==null?0:audio.getStreamVolume(AudioManager.STREAM_MUSIC);initialBrightness=getWindow().getAttributes().screenBrightness;if(initialBrightness<0)initialBrightness=.5f;return true;}
            @Override public boolean onSingleTapConfirmed(MotionEvent e){if(controls!=null)view.performClick();return true;}
            @Override public boolean onDoubleTap(MotionEvent e){if(player==null)return true;if(activePlayer().isCurrentMediaItemSeekable())seekRelative(e.getX()<view.getWidth()/2f?-10000:10000);else if(lineup!=null&&lineup.length()>1)zap(e.getX()<view.getWidth()/2f?-1:1);return true;}
            @Override public boolean onScroll(MotionEvent first,MotionEvent now,float dx,float dy){if(player==null||first==null||view.getWidth()==0||view.getHeight()==0)return false;float h=now.getX()-x,v=y-now.getY();if(mode==0&&Math.max(Math.abs(h),Math.abs(v))>dp(18)){mode=Math.abs(h)>Math.abs(v)?1:(x<view.getWidth()/2f?2:3);moved=true;}if(mode==2){WindowManager.LayoutParams a=getWindow().getAttributes();a.screenBrightness=Math.max(.04f,Math.min(1f,initialBrightness+v/view.getHeight()));getWindow().setAttributes(a);}else if(mode==3&&audio!=null){int max=audio.getStreamMaxVolume(AudioManager.STREAM_MUSIC);int value=Math.max(0,Math.min(max,initialVolume+Math.round(v/view.getHeight()*max)));audio.setStreamVolume(AudioManager.STREAM_MUSIC,value,0);}return true;}
            @Override public boolean onFling(MotionEvent first,MotionEvent last,float vx,float vy){if(player==null||first==null||last==null||mode!=1||!moved)return false;float delta=last.getX()-first.getX();if(Math.abs(delta)<dp(55))return false;if(activePlayer().isCurrentMediaItemSeekable())seekRelative(delta>0?15000:-15000);else if(lineup!=null&&lineup.length()>1)zap(delta>0?-1:1);return true;}
        });view.setOnTouchListener((v,event)->{detector.onTouchEvent(event);return true;});
    }
    private void seekRelative(long delta){ExoPlayer p=activePlayer();if(p.isCurrentMediaItemSeekable())p.seekTo(Math.max(0,p.getCurrentPosition()+delta));showControls();}
    private void releaseExtras(){gridEpoch++;for(ExoPlayer p:extraPlayers)p.release();extraPlayers.clear();java.util.Arrays.fill(paneErrors,null);}
    private boolean isRadioLineup(){JSONObject c=lineup==null?null:lineup.optJSONObject(currentChannel());return c!=null&&"radio".equals(c.optString("media"));}
    private void switchGrid(int count){
        if(lineup==null||count>lineup.length()||count==paneChannels.length||(count>1&&isRadioLineup())||(!television&&count>2)||(count!=1&&count!=2&&count!=4))return;int chosen=currentChannel();int oldPrimary=channelIndex;releaseExtras();selectedPane=0;paneChannels=new int[count];previousChannels=new int[count];java.util.Arrays.fill(previousChannels,-1);paneChannels[0]=chosen;channelIndex=chosen;
        for(int i=1;i<count;i++){paneChannels[i]=(chosen+i)%lineup.length();ExoPlayer p=newPlayer();p.setTrackSelectionParameters(p.getTrackSelectionParameters().buildUpon().setMaxVideoSize(count==4?640:854,count==4?360:480).setMaxVideoBitrate(count==4?900000:1600000).setForceLowestBitrate(count==4).build());p.setVolume(0f);final int slot=i;p.addListener(new Player.Listener(){@Override public void onRenderedFirstFrame(){recordFirstFrame(slot);}@Override public void onPlayerError(@NonNull PlaybackException e){if(slot<paneLabels.size()){paneErrors[slot]=e.getErrorCodeName();updatePaneLabels();android.util.Log.w("ZapnoriaPerf","pane="+slot+" error="+e.getErrorCodeName());}}});extraPlayers.add(p);}
        if(count>1)player.setTrackSelectionParameters(player.getTrackSelectionParameters().buildUpon().setMaxVideoSize(1280,720).setMaxVideoBitrate(3000000).build());else player.setTrackSelectionParameters(player.getTrackSelectionParameters().buildUpon().setMaxVideoSize(Integer.MAX_VALUE,Integer.MAX_VALUE).setMaxVideoBitrate(Integer.MAX_VALUE).build());
        buildGrid(count);if(oldPrimary!=chosen)tunePane(0);final int epoch=gridEpoch;for(int i=1;i<count;i++){final int slot=i;handler.postDelayed(()->{if(epoch==gridEpoch&&player!=null&&slot<paneChannels.length)tunePane(slot);},220L*i);}updatePaneLabels();hideControls.run();hideZapBanner();
    }
    private void selectPane(int index){if(index<0||index>=paneChannels.length)return;selectedPane=index;if(player!=null)player.setVolume(0f);for(ExoPlayer p:extraPlayers)p.setVolume(0f);if(player!=null)activePlayer().setVolume(1f);updatePaneLabels();}
    private void updatePaneLabels(){for(int i=0;i<paneLabels.size();i++){TextView v=paneLabels.get(i);v.setText((i==selectedPane?"●  ":"")+" "+channelName(paneChannels[i])+(paneErrors[i]==null?"":" · "+paneErrors[i]));v.setTextColor(i==selectedPane?themeAccent:Color.WHITE);if(paneChannels.length>1)panes.get(i).setForeground(i==selectedPane?fill(Color.TRANSPARENT,themeAccent,0):null);}if(title!=null)title.setText(channelName(currentChannel())+"   ·   "+(currentChannel()+1)+" / "+lineup.length());}
    private void openDrawer(){
        if(overlay==null||lineup==null)return;hideZapBanner();handler.removeCallbacks(hideControls);if(controls!=null)controls.setVisibility(View.GONE);if(drawer!=null){revealPanel(drawer,-dp(18),0);populateDrawer(drawerGroup);return;}
        drawer=new LinearLayout(this);drawer.setOrientation(LinearLayout.VERTICAL);drawer.setPadding(dp(9),dp(9),dp(9),dp(9));drawer.setBackground(glass(0xb3101827,0xdc101827,15));int width=drawerWidth();FrameLayout.LayoutParams p=new FrameLayout.LayoutParams(width,-1,Gravity.START);p.setMargins(dp(8),dp(8),dp(8),dp(8));overlay.addView(drawer,p);drawerTitle=text(localized(R.string.channels),18);drawer.addView(drawerTitle);LinearLayout bar=new LinearLayout(this);addControl(bar,button(localized(R.string.categories),this::chooseCategory));addControl(bar,button(localized(R.string.controls),()->{closeDrawer();focusControls();}));addControl(bar,button(localized(R.string.about_close),this::closeDrawer));drawer.addView(bar);LinearLayout shortcuts=new LinearLayout(this);addControl(shortcuts,button(localized(R.string.find_channel),this::searchDrawer));addControl(shortcuts,button(localized(R.string.last_channel),this::lastChannel));drawer.addView(shortcuts);channelList=new ListView(this);channelList.setDivider(null);channelList.setItemsCanFocus(false);channelList.setSelector(focusBackground());channelList.setChoiceMode(ListView.CHOICE_MODE_SINGLE);drawer.addView(channelList,new LinearLayout.LayoutParams(-1,0,1));channelList.setOnItemClickListener((parent,v,pos,id)->{if(pos>=0&&pos<drawerIndices.size()){chooseChannel(drawerIndices.get(pos));channelList.setItemChecked(pos,true);channelList.invalidateViews();updatePaneLabels();}});populateDrawer(drawerGroup);revealPanel(drawer,-dp(18),0);
    }
    private void populateDrawer(String group){drawerGroup=group;drawerIndices.clear();ArrayList<String> names=new ArrayList<>();int selection=0;for(int i=0;i<lineup.length();i++){JSONObject c=lineup.optJSONObject(i);if(c==null||(!group.isEmpty()&&!group.equals(c.optString("group")))||(!drawerQuery.isEmpty()&&!channelName(i).toLowerCase(java.util.Locale.ROOT).contains(drawerQuery)))continue;if(i==currentChannel())selection=drawerIndices.size();drawerIndices.add(i);names.add(String.format(java.util.Locale.ROOT,"%03d   %s",i+1,channelName(i)));}
        channelList.setAdapter(new ArrayAdapter<String>(this,android.R.layout.simple_list_item_1,names){@Override public View getView(int position,View recycled,android.view.ViewGroup parent){TextView v=recycled instanceof TextView?(TextView)recycled:text("",television?18:16);v.setText(getItem(position));v.setTextColor(drawerIndices.get(position)==currentChannel()?themeAccent:Color.WHITE);v.setMinHeight(dp(television?40:46));v.setMaxLines(1);v.setEllipsize(TextUtils.TruncateAt.END);return v;}});drawerTitle.setText((paneChannels.length>1?localized(R.string.screen)+" "+(selectedPane+1)+" · ":"")+(group.isEmpty()?localized(R.string.channels)+" · "+names.size():group+" · "+names.size()));channelList.requestFocus();if(!names.isEmpty()){channelList.setSelection(selection);channelList.setItemChecked(selection,true);}}
    private void chooseCategory(){java.util.TreeSet<String> groups=new java.util.TreeSet<>();for(int i=0;i<lineup.length();i++){JSONObject c=lineup.optJSONObject(i);if(c!=null&&!c.optString("group").isEmpty())groups.add(c.optString("group"));}ArrayList<String> options=new ArrayList<>();options.add(localized(R.string.all_channels));options.addAll(groups);new AlertDialog.Builder(this).setTitle(localized(R.string.categories)).setItems(options.toArray(new String[0]),(d,i)->populateDrawer(i==0?"":options.get(i))).setNegativeButton(localized(R.string.about_close),null).show();}
    private void searchDrawer(){EditText input=new EditText(this);input.setSingleLine(true);input.setText(drawerQuery);input.setHint(localized(R.string.find_channel));new AlertDialog.Builder(this).setTitle(localized(R.string.find_channel)).setView(input).setPositiveButton(android.R.string.ok,(d,w)->{drawerQuery=input.getText().toString().trim().toLowerCase(java.util.Locale.ROOT);populateDrawer(drawerGroup);}).setNeutralButton(localized(R.string.all_channels),(d,w)->{drawerQuery="";populateDrawer("");}).setNegativeButton(android.R.string.cancel,null).show();}
    private void chooseChannel(int n){if(lineup==null||n<0||n>=lineup.length()||n==currentChannel())return;previousChannels[selectedPane]=currentChannel();paneChannels[selectedPane]=n;if(selectedPane==0)channelIndex=n;tunePane(selectedPane);if(!drawerOpen())showZapBanner();if(drawerOpen()&&channelList!=null)channelList.invalidateViews();}
    private void lastChannel(){if(previousChannels[selectedPane]>=0){chooseChannel(previousChannels[selectedPane]);if(drawerOpen())populateDrawer(drawerGroup);}}
    private boolean drawerOpen(){return drawer!=null&&drawer.getVisibility()==View.VISIBLE;}
    private void closeDrawer(){if(drawer!=null){drawer.animate().cancel();drawer.setVisibility(View.GONE);}hideControls.run();}
    private void showPlayerOptions(){
        handler.removeCallbacks(hideControls);
        String[] labels={localized(R.string.audio_tracks),localized(R.string.subtitle_tracks),localized(R.string.picture_mode),localized(R.string.playback_speed),localized(R.string.last_channel),localized(R.string.stream_info),localized(R.string.retry),localized(R.string.previous),localized(R.string.back),"−15s","+15s"};
        AlertDialog options=new AlertDialog.Builder(this).setTitle(localized(R.string.player_options)).setItems(labels,(d,w)->{switch(w){case 0:chooseTrack(C.TRACK_TYPE_AUDIO);break;case 1:chooseTrack(C.TRACK_TYPE_TEXT);break;case 2:choosePictureMode();break;case 3:chooseSpeed();break;case 4:lastChannel();break;case 5:showStreamInfo();break;case 6:tune();break;case 7:zap(-1);break;case 8:closePlayer();break;case 9:seekRelative(-15000);break;case 10:seekRelative(15000);break;default:break;}}).setNegativeButton(android.R.string.cancel,null).create();
        options.setOnDismissListener(d->{if(controls!=null&&controls.getVisibility()==View.VISIBLE)showControls();});options.show();
    }
    private void chooseTrack(int type){
        ExoPlayer p=activePlayer();ArrayList<String> names=new ArrayList<>();ArrayList<TrackSelectionOverride> choices=new ArrayList<>();names.add(localized(R.string.automatic));choices.add(null);
        if(type==C.TRACK_TYPE_TEXT){names.add(localized(R.string.off));choices.add(null);}
        for(Tracks.Group g:p.getCurrentTracks().getGroups()){if(g.getType()!=type)continue;for(int i=0;i<g.length;i++){if(!g.isTrackSupported(i))continue;Format f=g.getTrackFormat(i);String label=f.label!=null?f.label:f.language!=null?f.language:localized(R.string.track)+" "+(names.size());if(g.isTrackSelected(i))label="● "+label;names.add(label);choices.add(new TrackSelectionOverride(g.getMediaTrackGroup(),i));}}
        new AlertDialog.Builder(this).setTitle(localized(type==C.TRACK_TYPE_AUDIO?R.string.audio_tracks:R.string.subtitle_tracks)).setItems(names.toArray(new String[0]),(d,w)->{TrackSelectionParameters.Builder b=p.getTrackSelectionParameters().buildUpon().clearOverridesOfType(type).setTrackTypeDisabled(type,type==C.TRACK_TYPE_TEXT&&w==1);if(choices.get(w)!=null)b.setOverrideForType(choices.get(w));p.setTrackSelectionParameters(b.build());showControls();}).setNegativeButton(android.R.string.cancel,null).show();
    }
    private PlayerView activeView(){if(selectedPane==0)return playerView;return (PlayerView)panes.get(selectedPane).getChildAt(0);}
    @androidx.media3.common.util.UnstableApi
    private void choosePictureMode(){String[] names={localized(R.string.fit),localized(R.string.fill),localized(R.string.zoom)};int[] modes={androidx.media3.ui.AspectRatioFrameLayout.RESIZE_MODE_FIT,androidx.media3.ui.AspectRatioFrameLayout.RESIZE_MODE_FILL,androidx.media3.ui.AspectRatioFrameLayout.RESIZE_MODE_ZOOM};new AlertDialog.Builder(this).setTitle(localized(R.string.picture_mode)).setItems(names,(d,w)->{activeView().setResizeMode(modes[w]);showControls();}).setNegativeButton(android.R.string.cancel,null).show();}
    private void chooseSpeed(){ExoPlayer p=activePlayer();if(!p.isCurrentMediaItemSeekable()){Toast.makeText(this,localized(R.string.speed_unavailable),Toast.LENGTH_SHORT).show();showControls();return;}float[] speeds={.75f,1f,1.25f,1.5f,2f};String[] names={"0.75×","1×","1.25×","1.5×","2×"};new AlertDialog.Builder(this).setTitle(localized(R.string.playback_speed)).setItems(names,(d,w)->{p.setPlaybackSpeed(speeds[w]);showControls();}).setNegativeButton(android.R.string.cancel,null).show();}
    private void showStreamInfo(){ExoPlayer p=activePlayer();VideoSize size=p.getVideoSize();String value=channelName(currentChannel())+"\n"+(size.width>0?size.width+" × "+size.height:"—")+"\n"+localized(R.string.buffering)+": "+Math.max(0,p.getBufferedPosition()-p.getCurrentPosition())+" ms"+(paneErrors[selectedPane]==null?"":"\n"+paneErrors[selectedPane]);new AlertDialog.Builder(this).setTitle(localized(R.string.stream_info)).setMessage(value).setPositiveButton(android.R.string.ok,(d,w)->showControls()).show();}
    private void showAbout(){handler.removeCallbacks(hideControls);AlertDialog credit=new AlertDialog.Builder(this).setTitle(localized(R.string.about_title)).setMessage(localized(R.string.about_credits)).setNegativeButton(localized(R.string.about_close),null).setPositiveButton("aio.sdev.ch",(d,w)->{try{startActivity(new Intent(Intent.ACTION_VIEW,Uri.parse("https://aio.sdev.ch/")));}catch(ActivityNotFoundException ignored){}}).create();credit.setOnDismissListener(d->showControls());credit.show();credit.getButton(AlertDialog.BUTTON_POSITIVE).setTextColor(themeAccent);}
    private void tunePane(int pane){if(player==null||lineup==null)return;JSONObject c=lineup.optJSONObject(paneChannels[pane]);if(c==null)return;String u=c.optString("url");if(!allowed(u,true)&&!(selectedLocalMedia!=null&&selectedLocalMedia.toString().equals(u))){if(status!=null)status.setText(localized(R.string.invalid_stream));return;}ExoPlayer p=pane==0?player:extraPlayers.get(pane-1);MediaItem.Builder b=new MediaItem.Builder().setUri(u);String kind=c.optString("kind");if("hls".equals(kind))b.setMimeType(MimeTypes.APPLICATION_M3U8);else if("dash".equals(kind))b.setMimeType(MimeTypes.APPLICATION_MPD);paneErrors[pane]=null;tuneStarted[pane]=SystemClock.elapsedRealtime();p.setPlaybackSpeed(1f);p.setMediaItem(b.build());p.prepare();p.play();updatePaneLabels();if(pane==selectedPane&&!c.optString("id").isEmpty()&&web!=null)web.evaluateJavascript("window.zapNativeTuned && window.zapNativeTuned("+JSONObject.quote(c.optString("id"))+")",null);}
    private void showZapBanner(){if(zapBanner==null||drawerOpen())return;if(controls!=null&&controls.getVisibility()==View.VISIBLE&&controls.hasFocus())return;if(controls!=null)controls.setVisibility(View.GONE);zapName.setText(String.format(java.util.Locale.ROOT,"%03d  %s",currentChannel()+1,channelName(currentChannel())));zapState.setText((paneChannels.length>1?(selectedPane+1)+" / "+paneChannels.length+" · ":"")+(paneErrors[selectedPane]!=null?paneErrors[selectedPane]:localized(activePlayer().getPlaybackState()==Player.STATE_READY?R.string.ready:R.string.connecting)));revealPanel(zapBanner,0,dp(5));handler.removeCallbacks(hideZap);handler.postDelayed(hideZap,2100);}
    private void tune(){tunePane(selectedPane);if(!drawerOpen())showZapBanner();}
    private void zap(int step){if(lineup!=null&&lineup.length()>0)chooseChannel(RemoteNavigation.wrap(currentChannel(),step,lineup.length()));}
    private void showControls(){if(controls==null||drawerOpen())return;updatePlayGlyph();hideZapBanner();if(controls.getVisibility()!=View.VISIBLE)revealPanel(controls,0,dp(12));handler.removeCallbacks(hideControls);handler.postDelayed(hideControls,10000);}
    private void focusControls(){showControls();if(commandRow!=null&&commandRow.getChildCount()>0)commandRow.getChildAt(0).requestFocus();}
    private void closePlayer(){handler.removeCallbacks(hideControls);handler.removeCallbacks(hideZap);handler.removeCallbacks(commitDigits);channelDigits.setLength(0);java.util.Arrays.fill(tuneStarted,0L);if(!television){WindowManager.LayoutParams a=getWindow().getAttributes();a.screenBrightness=-1;getWindow().setAttributes(a);}releaseExtras();if(player!=null){player.release();player=null;}if(overlay!=null){root.removeView(overlay);overlay=null;}controls=null;commandRow=null;playCommand=null;zapBanner=null;zapName=null;zapState=null;title=null;status=null;playerView=null;videoStage=null;drawer=null;channelList=null;drawerTitle=null;panes.clear();paneLabels.clear();selectedPane=0;if(web!=null){web.setVisibility(View.VISIBLE);web.requestFocus();immersive();web.evaluateJavascript("window.zapTVFocus && window.zapTVFocus()",null);}}
    private boolean playerBack(){if(overlay==null)return false;if(drawerOpen()){closeDrawer();return true;}if(controls!=null&&controls.getVisibility()==View.VISIBLE){hideControls.run();return true;}if(paneChannels.length>1){switchGrid(1);return true;}closePlayer();return true;}
    @Override public boolean dispatchKeyEvent(KeyEvent ev){
        if(overlay!=null&&ev.getAction()==KeyEvent.ACTION_DOWN){int k=ev.getKeyCode();boolean center=k==KeyEvent.KEYCODE_DPAD_CENTER||k==KeyEvent.KEYCODE_ENTER||k==KeyEvent.KEYCODE_NUMPAD_ENTER;
            if(k==KeyEvent.KEYCODE_BACK)return playerBack();
            if(k==KeyEvent.KEYCODE_CHANNEL_UP||k==KeyEvent.KEYCODE_PAGE_UP){if(ev.getRepeatCount()==0)zap(1);return true;}
            if(k==KeyEvent.KEYCODE_CHANNEL_DOWN||k==KeyEvent.KEYCODE_PAGE_DOWN){if(ev.getRepeatCount()==0)zap(-1);return true;}
            if(k==KeyEvent.KEYCODE_MEDIA_PLAY_PAUSE){ExoPlayer p=activePlayer();if(p.isPlaying())p.pause();else p.play();showControls();return true;}
            if(k==KeyEvent.KEYCODE_MEDIA_FAST_FORWARD){seekRelative(15000);return true;}if(k==KeyEvent.KEYCODE_MEDIA_REWIND){seekRelative(-15000);return true;}if(k==KeyEvent.KEYCODE_MEDIA_PLAY){activePlayer().play();return true;}if(k==KeyEvent.KEYCODE_MEDIA_PAUSE){activePlayer().pause();return true;}
            if(k==KeyEvent.KEYCODE_LAST_CHANNEL){lastChannel();return true;}if(k==KeyEvent.KEYCODE_INFO){focusControls();return true;}if(k==KeyEvent.KEYCODE_MEDIA_NEXT){zap(1);return true;}if(k==KeyEvent.KEYCODE_MEDIA_PREVIOUS){zap(-1);return true;}if(k==KeyEvent.KEYCODE_PROG_RED){switchGrid(1);return true;}if(k==KeyEvent.KEYCODE_PROG_GREEN){switchGrid(2);return true;}if(k==KeyEvent.KEYCODE_PROG_YELLOW&&television){switchGrid(4);return true;}if(k==KeyEvent.KEYCODE_PROG_BLUE){focusControls();return true;}if(television&&!drawerOpen()&&k>=KeyEvent.KEYCODE_0&&k<=KeyEvent.KEYCODE_9){if(ev.getRepeatCount()==0){if(channelDigits.length()>=5)channelDigits.setLength(0);channelDigits.append(k-KeyEvent.KEYCODE_0);showControls();if(status!=null)status.setText("# "+channelDigits);handler.removeCallbacks(commitDigits);handler.postDelayed(commitDigits,750);}return true;}if(center&&channelDigits.length()>0){handler.removeCallbacks(commitDigits);commitDigits.run();return true;}if(k==KeyEvent.KEYCODE_MENU||k==KeyEvent.KEYCODE_GUIDE){if(drawerOpen())closeDrawer();else openDrawer();return true;}
            if(drawerOpen()){if(k==KeyEvent.KEYCODE_DPAD_RIGHT&&channelList.hasFocus()){closeDrawer();return true;}if(center&&channelList.hasFocus()){int pos=channelList.getSelectedItemPosition();if(pos>=0&&pos<drawerIndices.size()){chooseChannel(drawerIndices.get(pos));channelList.setItemChecked(pos,true);return true;}}return super.dispatchKeyEvent(ev);}
            if(controls!=null&&controls.getVisibility()==View.VISIBLE&&controls.hasFocus()){handler.removeCallbacks(hideControls);handler.postDelayed(hideControls,15000);return super.dispatchKeyEvent(ev);}
            if(center){if(ev.getRepeatCount()==0)openDrawer();return true;}
            if(paneChannels.length>1&&(k==KeyEvent.KEYCODE_DPAD_LEFT||k==KeyEvent.KEYCODE_DPAD_RIGHT||k==KeyEvent.KEYCODE_DPAD_UP||k==KeyEvent.KEYCODE_DPAD_DOWN)){selectPane(RemoteNavigation.move(selectedPane,paneChannels.length,k==KeyEvent.KEYCODE_DPAD_LEFT?-1:k==KeyEvent.KEYCODE_DPAD_RIGHT?1:0,k==KeyEvent.KEYCODE_DPAD_UP?-1:k==KeyEvent.KEYCODE_DPAD_DOWN?1:0));return true;}
            if(k==KeyEvent.KEYCODE_DPAD_LEFT){openDrawer();return true;}if(k==KeyEvent.KEYCODE_DPAD_RIGHT){focusControls();return true;}
            if(k==KeyEvent.KEYCODE_DPAD_UP){if(ev.getRepeatCount()==0)zap(1);return true;}if(k==KeyEvent.KEYCODE_DPAD_DOWN){if(ev.getRepeatCount()==0)zap(-1);return true;}
        }else if(television&&overlay==null&&web!=null&&ev.getAction()==KeyEvent.ACTION_DOWN){int k=ev.getKeyCode();String direction=k==KeyEvent.KEYCODE_DPAD_LEFT?"ArrowLeft":k==KeyEvent.KEYCODE_DPAD_RIGHT?"ArrowRight":k==KeyEvent.KEYCODE_DPAD_UP?"ArrowUp":k==KeyEvent.KEYCODE_DPAD_DOWN?"ArrowDown":null;if(direction!=null){web.evaluateJavascript("window.zapRemoteKey && window.zapRemoteKey("+JSONObject.quote(direction)+")",r->{if(!"true".equals(r))web.dispatchKeyEvent(ev);});return true;}if(k==KeyEvent.KEYCODE_DPAD_CENTER||k==KeyEvent.KEYCODE_ENTER){web.evaluateJavascript("window.zapRemoteKey && window.zapRemoteKey('Enter')",r->{if(!"true".equals(r))web.dispatchKeyEvent(ev);});return true;}}return super.dispatchKeyEvent(ev);
    }
    @Override public void onBackPressed(){if(playerBack())return;web.evaluateJavascript("window.zapBack && window.zapBack()",r->{if(!"true".equals(r))finish();});}
    @Override protected void onStop(){super.onStop();if(player!=null)player.pause();for(ExoPlayer p:extraPlayers)p.pause();}
    @Override public void onConfigurationChanged(@NonNull Configuration configuration){super.onConfigurationChanged(configuration);if(overlay!=null)overlay.post(this::resizePlaybackChrome);if(!television&&overlay!=null&&paneChannels.length==2)buildGrid(2);if(drawerOpen()&&drawer.getLayoutParams() instanceof FrameLayout.LayoutParams){FrameLayout.LayoutParams p=(FrameLayout.LayoutParams)drawer.getLayoutParams();p.width=drawerWidth();drawer.setLayoutParams(p);}}
    @Override protected void onDestroy(){handler.removeCallbacks(startupTimeout);finishStartup();trustedPage=false;closePlayer();network.shutdownNow();if(web!=null){web.removeJavascriptInterface("ZapnoriaNative");web.destroy();web=null;}super.onDestroy();}
}
