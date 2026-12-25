package ua.fofa.calendar;
import android.content.*;import android.os.*;import android.webkit.*;import org.json.JSONObject;import java.io.*;import java.net.*;
/** Мост между страницей и телефоном. */
class Phone{
 static final String SERVER="https://sync.tihiy-calendar.workers.dev/sync";
 final Context c;WebView w;final Handler h=new Handler(Looper.getMainLooper());
 Phone(Context c,WebView w){this.c=c.getApplicationContext();this.w=w;}
 @JavascriptInterface public void plan(String j){Alarm.save(c,j);}
 /** Запасная копия дел на случай, если память экрана пропадёт. */
 @JavascriptInterface public void keep(String j){try{Ui.write(new File(c.getFilesDir(),"copy.json"),j.getBytes("UTF-8"));}catch(Exception e){android.util.Log.w("cal","keep",e);}}
 @JavascriptInterface public String kept(){try{return new String(Ui.all(new FileInputStream(new File(c.getFilesDir(),"copy.json")),20000000),"UTF-8");}catch(Exception e){return "";}}
 @JavascriptInterface public String taken(){return Alarm.taken(c);}
 @JavascriptInterface public void linked(boolean on){Bg.set(c,on);}
 @JavascriptInterface public void buzz(){h.post(new Runnable(){public void run(){if(w!=null)w.performHapticFeedback(android.view.HapticFeedbackConstants.CLOCK_TICK);}});}
 @JavascriptInterface public void update(){h.post(new Runnable(){public void run(){c.startActivity(new Intent(Intent.ACTION_VIEW,android.net.Uri.parse("https://github.com/sikmerock-claude/quiet-calendar/releases/latest/download/Quiet-Calendar-Android.apk")).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));}});}
 @JavascriptInterface public void copy(final String t){h.post(new Runnable(){public void run(){((ClipboardManager)c.getSystemService(Context.CLIPBOARD_SERVICE)).setPrimaryClip(ClipData.newPlainText("",t));}});}
 @JavascriptInterface public void moodle(String u,int id){go(u,null,id);}
 @JavascriptInterface public void sync(String j,int id){go(SERVER,j,id);}
 private void go(final String u,final String body,final int id){new Thread(new Runnable(){public void run(){String t;boolean ok=false;try{t=load(u,body);ok=true;}catch(Exception e){t="err";}js("phoneDone("+id+","+ok+","+q(t)+")");}}).start();}
 static String q(String t){return JSONObject.quote(t).replace("\u2028","\\u2028").replace("\u2029","\\u2029");}
 void js(final String s){h.post(new Runnable(){public void run(){if(w!=null)w.evaluateJavascript(s,null);}});}
 static String load(String s,String body) throws Exception{URL u=new URL(s);if(body==null&&(!"https".equals(u.getProtocol())||!u.getPath().endsWith("/calendar/export_execute.php")))throw new IOException("url");
  HttpURLConnection h=(HttpURLConnection)u.openConnection();h.setConnectTimeout(15000);h.setReadTimeout(20000);
  try{if(body!=null){h.setDoOutput(true);h.setRequestProperty("Content-Type","application/json");OutputStream o=h.getOutputStream();o.write(body.getBytes("UTF-8"));o.close();}
   int r=h.getResponseCode();if(r!=200&&body==null)throw new IOException("http");InputStream i=r>=400?h.getErrorStream():h.getInputStream();if(i==null)throw new IOException("empty");
   ByteArrayOutputStream o=new ByteArrayOutputStream();byte[] b=new byte[8192];int n;while((n=i.read(b))>0){o.write(b,0,n);if(o.size()>8000000)throw new IOException("size");}return o.toString("UTF-8");}finally{h.disconnect();}}
}
