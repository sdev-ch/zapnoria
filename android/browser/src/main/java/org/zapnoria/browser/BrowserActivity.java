package org.zapnoria.browser;
import android.annotation.SuppressLint;
import android.app.AlertDialog;
import android.content.res.Configuration;
import android.graphics.*;
import android.graphics.drawable.*;
import android.os.Bundle;
import android.view.*;
import android.view.inputmethod.InputMethodManager;
import android.webkit.*;
import android.widget.*;
import androidx.activity.ComponentActivity;
import androidx.activity.result.ActivityResultLauncher;
import com.journeyapps.barcodescanner.ScanContract;
import com.journeyapps.barcodescanner.ScanOptions;
import org.json.*;
import org.zapnoria.remote.*;
import java.util.*;
import java.util.concurrent.*;

public final class BrowserActivity extends ComponentActivity {
 private static final int BG=0xff0b1725,ACCENT=0xff72f5d9;
 private WebView web;private EditText address;private TextView status;private Button media,quickCast;private String quickUrl;private LinearLayout root;private PairingCode receiver;
 private ActivityResultLauncher<ScanOptions> scanner;private final ExecutorService worker=Executors.newSingleThreadExecutor();
 private boolean busy,dead;private final android.os.Handler discoveryHandler=new android.os.Handler(android.os.Looper.getMainLooper());private final Runnable rescan=()->{if(!dead&&web!=null)scan(false);};private int generation;private String script;private final ArrayList<JSONObject> candidates=new ArrayList<>();
 private int dp(float x){return Math.round(x*getResources().getDisplayMetrics().density);}
 private String s(int id){return getString(id);}
 private GradientDrawable glass(int a,int b,int radius){GradientDrawable g=new GradientDrawable(GradientDrawable.Orientation.TL_BR,new int[]{a,b});g.setCornerRadius(dp(radius));g.setStroke(dp(1),0x447da3be);return g;}
 private Button button(int label,Runnable r){Button b=new Button(this);b.setText(label);b.setAllCaps(false);b.setTextSize(12);b.setTextColor(Color.WHITE);b.setMinWidth(0);b.setMinimumWidth(0);b.setMinHeight(dp(48));b.setPadding(dp(4),0,dp(4),0);b.setBackground(glass(0x66415d70,0x33213548,12));b.setOnClickListener(v->r.run());return b;}
 private ImageButton icon(String name,int label,Runnable r){ImageButton b=new ImageButton(this);b.setImageDrawable(new Glyph(name));b.setContentDescription(s(label));b.setBackground(glass(0x55415d70,0x22213548,12));b.setPadding(dp(13),dp(13),dp(13),dp(13));b.setScaleType(ImageView.ScaleType.FIT_CENTER);b.setOnClickListener(v->r.run());return b;}
 private void addIcon(LinearLayout row,String name,int label,Runnable r){LinearLayout.LayoutParams p=new LinearLayout.LayoutParams(dp(48),dp(48));p.setMargins(dp(2),0,dp(2),0);row.addView(icon(name,label,r),p);}
 private void message(int id){status.setText(id);}
 private void show(AlertDialog d){d.show();Window w=d.getWindow();if(w!=null){w.setBackgroundDrawable(glass(0xed192b3a,0xe60b1725,24));w.addFlags(WindowManager.LayoutParams.FLAG_DIM_BEHIND);w.setDimAmount(.28f);}}
 @SuppressLint({"SetJavaScriptEnabled","ClickableViewAccessibility"})
 @Override public void onCreate(Bundle state){super.onCreate(state);scanner=registerForActivityResult(new ScanContract(),r->{if(r.getContents()!=null)pair(r.getContents());});
  try(java.io.InputStream in=getAssets().open("discover.js")){java.io.ByteArrayOutputStream out=new java.io.ByteArrayOutputStream();byte[] b=new byte[2048];for(int n;(n=in.read(b))!=-1;)out.write(b,0,n);script=out.toString("UTF-8");}catch(Exception e){script="[]";}
  root=new LinearLayout(this);root.setOrientation(LinearLayout.VERTICAL);root.setBackground(new GradientDrawable(GradientDrawable.Orientation.TL_BR,new int[]{0xff203849,BG}));root.setPadding(dp(6),0,dp(6),dp(5));setContentView(root);
  if(android.os.Build.VERSION.SDK_INT>=35){root.setOnApplyWindowInsetsListener((v,i)->{android.graphics.Insets bars=i.getInsets(WindowInsets.Type.systemBars()|WindowInsets.Type.displayCutout());v.setPadding(dp(6)+bars.left,bars.top,dp(6)+bars.right,dp(5)+bars.bottom);return i;});root.requestApplyInsets();}
  LinearLayout head=new LinearLayout(this);head.setGravity(Gravity.CENTER_VERTICAL);TextView title=new TextView(this);title.setText("ZAPNORIA  /  BROWSER");title.setTextSize(15);title.setTextColor(Color.WHITE);head.addView(title,new LinearLayout.LayoutParams(0,dp(48),1));ImageButton aio=icon("about",R.string.about,this::about);aio.setImageResource(R.drawable.aio_signature);aio.setColorFilter(ACCENT);aio.setScaleType(ImageView.ScaleType.FIT_CENTER);head.addView(aio,new LinearLayout.LayoutParams(dp(48),dp(48)));addIcon(head,"cast",R.string.pair,this::pairMenu);addIcon(head,"options",R.string.settings,this::options);root.addView(head);
  LinearLayout nav=new LinearLayout(this);address=new EditText(this);address.setSingleLine(true);address.setTextColor(Color.WHITE);address.setHintTextColor(0xff9db4c7);address.setTextSize(14);address.setHint(R.string.url);address.setInputType(android.text.InputType.TYPE_CLASS_TEXT|android.text.InputType.TYPE_TEXT_VARIATION_URI);address.setImeOptions(android.view.inputmethod.EditorInfo.IME_ACTION_GO);address.setBackground(glass(0x88263948,0x44203040,14));address.setPadding(dp(10),0,dp(10),0);nav.addView(address,new LinearLayout.LayoutParams(0,dp(48),1));addIcon(nav,"go",R.string.go,()->open(address.getText().toString()));root.addView(nav);
  address.setOnEditorActionListener((v,action,event)->{open(address.getText().toString());return true;});
  web=new WebView(this);web.setTag("browser_web");WebSettings st=web.getSettings();st.setJavaScriptEnabled(true);st.setDomStorageEnabled(true);st.setAllowFileAccess(false);st.setAllowContentAccess(false);st.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);st.setMediaPlaybackRequiresUserGesture(true);st.setJavaScriptCanOpenWindowsAutomatically(false);st.setSupportMultipleWindows(false);st.setBuiltInZoomControls(true);st.setDisplayZoomControls(false);if(android.os.Build.VERSION.SDK_INT>=26)st.setSafeBrowsingEnabled(true);CookieManager.getInstance().setAcceptThirdPartyCookies(web,false);
  web.setWebChromeClient(new WebChromeClient(){@Override public void onPermissionRequest(PermissionRequest r){r.deny();}@Override public void onGeolocationPermissionsShowPrompt(String o,GeolocationPermissions.Callback c){c.invoke(o,false,false);}});
  web.setWebViewClient(new WebViewClient(){@Override public boolean shouldOverrideUrlLoading(WebView v,String u){return !MediaPolicy.web(u);}@Override public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){return !MediaPolicy.web(r.getUrl().toString());}@Override public void onPageStarted(WebView v,String u,Bitmap f){generation++;candidates.clear();quickUrl=null;quickCast.setVisibility(View.GONE);media.setText(R.string.scan);address.setText(u);}@Override public void onPageFinished(WebView v,String u){if(MediaPolicy.web(u)){address.setText(u);scan(false);discoveryHandler.removeCallbacks(rescan);discoveryHandler.postDelayed(rescan,900);}}});
  web.setOnTouchListener((v,event)->{if(event.getActionMasked()==MotionEvent.ACTION_UP){discoveryHandler.removeCallbacks(rescan);discoveryHandler.postDelayed(rescan,650);}return false;});
  web.setDownloadListener((u,agent,disposition,mime,length)->message(R.string.invalid));root.addView(web,new LinearLayout.LayoutParams(-1,0,1));
  status=new TextView(this);status.setTextColor(0xffb7d1de);status.setTextSize(12);status.setMaxLines(2);status.setPadding(dp(4),dp(4),dp(4),dp(4));root.addView(status);message(R.string.ready);
  quickCast=button(R.string.cast_player,()->{String expected=quickUrl;if(expected!=null)scan(false,expected);});quickCast.setTag("quick_cast");quickCast.setVisibility(View.GONE);quickCast.setTextColor(ACCENT);quickCast.setBackground(glass(0xaa235b59,0x66415d70,14));root.addView(quickCast,new LinearLayout.LayoutParams(-1,dp(48)));
  LinearLayout controls=new LinearLayout(this);controls.setGravity(Gravity.CENTER_VERTICAL);addIcon(controls,"back",R.string.back,()->{if(web.canGoBack())web.goBack();});addIcon(controls,"forward",R.string.forward,()->{if(web.canGoForward())web.goForward();});addIcon(controls,"reload",R.string.reload,()->web.reload());media=button(R.string.scan,()->scan(true));media.setTag("media_scan");controls.addView(media,new LinearLayout.LayoutParams(0,dp(48),1));addIcon(controls,"play",R.string.play_pause,()->command("PLAY_PAUSE"));root.addView(controls);
  if(state!=null)web.restoreState(state);else home();
 }
 private void home(){web.loadDataWithBaseURL(null,"<!doctype html><meta name='viewport' content='width=device-width,initial-scale=1'><body style='background:#0b1725;color:#d9edf3;font:16px system-ui;padding:30px'><h1>Zapnoria Browser</h1><p>Web → Media → Zapnoria</p></body>","text/html","UTF-8",null);}
 private void open(String raw){String u=raw.trim();if(!u.contains("://"))u="https://"+u;if(!MediaPolicy.web(u)){message(R.string.invalid);return;}address.clearFocus();((InputMethodManager)getSystemService(INPUT_METHOD_SERVICE)).hideSoftInputFromWindow(address.getWindowToken(),0);web.loadUrl(u);}
 private void scan(boolean choose){scan(choose,null);}
 private void scan(boolean choose,String requested){final String page=web.getUrl();if(!MediaPolicy.web(page)){if(choose||requested!=null)message(R.string.none);return;}final int ticket=generation;web.evaluateJavascript(script,value->{if(dead||ticket!=generation||!Objects.equals(page,web.getUrl()))return;candidates.clear();try{JSONArray arr=new JSONArray(value);for(int i=0;i<Math.min(60,arr.length());i++){JSONObject row=arr.getJSONObject(i);if(MediaPolicy.web(row.optString("url")))candidates.add(row);}}catch(Exception ignored){}if(MediaPolicy.media(page)&&!containsPage(page)){try{candidates.add(new JSONObject().put("url",page).put("kind","video").put("name","Direct media"));}catch(Exception ignored){}}media.setText(candidates.isEmpty()?s(R.string.scan):getString(R.string.found,candidates.size()));quickUrl=null;int selectedVideos=0;for(JSONObject row:candidates){if(row.optBoolean("selected")&&"player".equals(row.optString("origin"))&&"video".equals(row.optString("kind"))){selectedVideos++;quickUrl=row.optString("url");}}if(selectedVideos!=1)quickUrl=null;quickCast.setVisibility(quickUrl==null?View.GONE:View.VISIBLE);
 if(requested!=null){if(requested.equals(quickUrl)){send("CAST_URL",requested);}else{message(R.string.source_changed);if(!candidates.isEmpty())select();}return;}
 if(choose){if(candidates.isEmpty())message(R.string.none);else select();}});}
 private boolean containsPage(String page){for(JSONObject row:candidates)if(page.equals(row.optString("url")))return true;return false;}
 private void select(){final ArrayList<JSONObject> snapshot=new ArrayList<>(candidates);String[] labels=new String[snapshot.size()];for(int i=0;i<labels.length;i++){JSONObject row=snapshot.get(i);android.net.Uri u=android.net.Uri.parse(row.optString("url"));String title=row.optString("name").replaceAll("[\\p{Cntrl}\\p{Cf}]"," ");labels[i]=(row.optBoolean("selected")?s(R.string.player_source)+" · ":"")+title+"\n"+u.getHost()+" · "+row.optString("kind");}show(new AlertDialog.Builder(this).setTitle(R.string.select).setItems(labels,(d,i)->actions(snapshot.get(i).optString("url"))).setNegativeButton(R.string.cancel,null).create());}
 private void actions(String url){String[] opts={s(R.string.cast),s(R.string.add_tv),s(R.string.add_radio)};show(new AlertDialog.Builder(this).setTitle(s(R.string.confirm)+"\n"+android.net.Uri.parse(url).getHost()).setItems(opts,(d,i)->{if(i>0&&!MediaPolicy.permanent(url)){message(R.string.no_save);return;}send(i==0?"CAST_URL":i==1?"ADD_TV":"ADD_RADIO",url);}).setNegativeButton(R.string.cancel,null).create());}
 private void pairMenu(){show(new AlertDialog.Builder(this).setTitle(R.string.pair).setItems(new String[]{s(R.string.qr),s(R.string.paste),s(R.string.unpair)},(d,i)->{if(i==0){ScanOptions o=new ScanOptions();o.setDesiredBarcodeFormats(ScanOptions.QR_CODE);o.setBeepEnabled(false);o.setOrientationLocked(false);scanner.launch(o);}else if(i==1){EditText input=new EditText(this);input.setSingleLine(true);input.setInputType(android.text.InputType.TYPE_CLASS_TEXT|android.text.InputType.TYPE_TEXT_VARIATION_PASSWORD);show(new AlertDialog.Builder(this).setTitle(R.string.paste).setView(input).setPositiveButton(android.R.string.ok,(x,y)->pair(input.getText().toString().trim())).setNegativeButton(R.string.cancel,null).create());}else{if(!busy){receiver=null;message(R.string.pair_first);}}}).create());}
 private void pair(String raw){if(busy)return;try{PairingCode p=PairingCode.parse(raw);busy=true;worker.execute(()->{try{RemoteClient.send(p.address,PairingCode.PORT,p.secret,"PING");runOnUiThread(()->{if(!dead){receiver=p;busy=false;message(R.string.paired);}});}catch(Exception e){runOnUiThread(()->{if(!dead){busy=false;message(R.string.failed);}});}});}catch(Exception e){busy=false;message(R.string.failed);}}
 private void command(String cmd){send(cmd,null);}
 private void send(String cmd,String url){if(receiver==null){message(R.string.pair_first);return;}if(busy)return;PairingCode p=receiver;busy=true;worker.execute(()->{boolean ok=false;try{if(url==null)RemoteClient.send(p.address,PairingCode.PORT,p.secret,cmd);else if("CAST_URL".equals(cmd))RemoteClient.cast(p.address,PairingCode.PORT,p.secret,url);else RemoteClient.addMedia(p.address,PairingCode.PORT,p.secret,cmd,url);ok=true;}catch(Exception ignored){}final boolean success=ok;runOnUiThread(()->{if(!dead){busy=false;message(success?R.string.sent:R.string.failed);}});});}
 private void options(){show(new AlertDialog.Builder(this).setTitle(R.string.settings).setItems(new String[]{s(R.string.home),s(R.string.pair),s(R.string.privacy),s(R.string.about)},(d,i)->{if(i==0)home();else if(i==1)pairMenu();else if(i==2)show(new AlertDialog.Builder(this).setMessage(R.string.clear_confirm).setPositiveButton(android.R.string.ok,(x,y)->{CookieManager.getInstance().removeAllCookies(null);WebStorage.getInstance().deleteAllData();web.clearCache(true);web.clearHistory();message(R.string.privacy_done);}).setNegativeButton(R.string.cancel,null).create());else about();}).create());}
 private void about(){show(new AlertDialog.Builder(this).setTitle(R.string.app_name).setMessage(s(R.string.about_text)+"\n\n"+s(R.string.legal)).setPositiveButton(android.R.string.ok,null).create());}
 @Override protected void onSaveInstanceState(Bundle out){super.onSaveInstanceState(out);web.saveState(out);}
 @Override protected void onPause(){super.onPause();discoveryHandler.removeCallbacks(rescan);web.onPause();}
 @Override protected void onResume(){super.onResume();if(web!=null)web.onResume();}
 @Override protected void onDestroy(){dead=true;discoveryHandler.removeCallbacksAndMessages(null);receiver=null;worker.shutdownNow();if(web!=null){web.stopLoading();root.removeView(web);web.destroy();}super.onDestroy();}
 @Override public void onBackPressed(){if(web.canGoBack())web.goBack();else super.onBackPressed();}
 private final class Glyph extends Drawable{
  final String kind;final Paint p=new Paint(3);Glyph(String k){kind=k;}
  @Override public int getIntrinsicWidth(){return dp(22);}@Override public int getIntrinsicHeight(){return dp(22);}
  void path(Canvas c,float... a){Path x=new Path();x.moveTo(a[0],a[1]);for(int i=2;i<a.length;i+=2)x.lineTo(a[i],a[i+1]);c.drawPath(x,p);}
  @Override public void draw(Canvas c){c.save();c.translate(getBounds().left,getBounds().top);c.scale(getBounds().width()/24f,getBounds().height()/24f);p.setColor(ACCENT);p.setStyle(Paint.Style.STROKE);p.setStrokeWidth(1.8f);p.setStrokeCap(Paint.Cap.ROUND);p.setStrokeJoin(Paint.Join.ROUND);
   switch(kind){case "back":path(c,14,5,7,12,14,19);break;case "forward":case "go":path(c,9,5,16,12,9,19);break;case "reload":c.drawArc(4,4,20,20,-60,290,false,p);path(c,20,3,20,9,14,9);break;case "cast":path(c,3,9,3,4,21,4,21,19,14,19);c.drawArc(0,12,14,26,-90,90,false,p);c.drawArc(0,17,8,25,-90,90,false,p);break;case "play":path(c,4,5,13,12,4,19,4,5);c.drawLine(17,5,17,19,p);c.drawLine(21,5,21,19,p);break;default:for(int y=5;y<=19;y+=7)c.drawLine(4,y,20,y,p);}
   c.restore();}
  @Override public void setAlpha(int n){p.setAlpha(n);}@Override public void setColorFilter(ColorFilter f){p.setColorFilter(f);}@Override public int getOpacity(){return PixelFormat.TRANSLUCENT;}
 }
}
