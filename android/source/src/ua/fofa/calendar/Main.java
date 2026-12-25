package ua.fofa.calendar;
import android.app.Activity;import android.content.*;import android.content.pm.PackageManager;import android.graphics.Color;import android.os.*;import android.webkit.*;
public class Main extends Activity{
 static boolean live;WebView w;Phone p;boolean up;String[] ask;
 void take(Intent i){if(i==null)return;String a=i.getStringExtra("what"),t="";if(Intent.ACTION_SEND.equals(i.getAction())){a="share";t=i.getStringExtra(Intent.EXTRA_TEXT);}
  if(a==null||t==null||(i.getFlags()&Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY)!=0)return;ask=new String[]{a,t};run();}
 void run(){if(!up||ask==null)return;p.js("phoneOpen("+Phone.q(ask[0])+","+Phone.q(ask[1])+")");ask=null;}
 @Override protected void onCreate(Bundle b){super.onCreate(b);live=true;
  getWindow().setStatusBarColor(Color.rgb(11,11,11));getWindow().setNavigationBarColor(Color.rgb(11,11,11));
  w=new WebView(this);w.setBackgroundColor(Color.rgb(11,11,11));w.setOverScrollMode(android.view.View.OVER_SCROLL_NEVER);WebSettings s=w.getSettings();s.setJavaScriptEnabled(true);s.setDomStorageEnabled(true);s.setTextZoom(100);s.setAllowFileAccess(true);
  w.setWebChromeClient(new WebChromeClient());
  w.setWebViewClient(new WebViewClient(){@Override public boolean shouldOverrideUrlLoading(WebView v,String u){return true;}@Override public void onPageFinished(WebView v,String u){up=true;run();}});
  p=new Phone(this,w);w.addJavascriptInterface(p,"Phone");setContentView(w);w.loadUrl("file:///android_asset/index.html");
  Alarm.channel(this);if(b==null)take(getIntent());
  if(Build.VERSION.SDK_INT>=33&&checkSelfPermission("android.permission.POST_NOTIFICATIONS")!=PackageManager.PERMISSION_GRANTED)requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"},1);
 }
 @Override protected void onNewIntent(Intent i){super.onNewIntent(i);setIntent(i);take(i);}
 @Override protected void onPause(){super.onPause();w.onPause();}
 @Override protected void onResume(){super.onResume();w.onResume();}
 @Override protected void onDestroy(){live=false;p.w=null;WebView x=w;w=null;x.destroy();super.onDestroy();}
 @Override public void onBackPressed(){w.evaluateJavascript("phoneBack()",new ValueCallback<String>(){public void onReceiveValue(String r){if(!"true".equals(r))moveTaskToBack(true);}});}
}
