package ua.fofa.calendar;
import android.app.job.*;import android.content.*;import android.webkit.*;
/** Раз в четверть часа забирает дела с других устройств, чтобы напоминания не отставали, даже если календарь закрыт. */
public class Bg extends JobService{
 WebView w;Phone p;
 static void set(Context c,boolean on){JobScheduler j=(JobScheduler)c.getSystemService(Context.JOB_SCHEDULER_SERVICE);if(!on){j.cancel(7);return;}
  for(JobInfo i:j.getAllPendingJobs())if(i.getId()==7)return;
  j.schedule(new JobInfo.Builder(7,new ComponentName(c,Bg.class)).setPeriodic(900000L).setPersisted(true).setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY).build());}
 public class Bridge extends Phone{final JobParameters a;Bridge(JobParameters a){super(Bg.this,Bg.this.w);this.a=a;}
  @JavascriptInterface public void bgDone(){h.post(new Runnable(){public void run(){if(end())jobFinished(a,false);}});}}
 boolean end(){if(w==null)return false;p.w=null;w.destroy();w=null;return true;}
 @Override public boolean onStartJob(JobParameters a){final Context app=getApplicationContext();if(Main.live)return false;new Thread(new Runnable(){public void run(){try{Ui.check(app);}catch(Exception e){android.util.Log.w("cal","ui",e);}}}).start();
  try{w=new WebView(this);}catch(RuntimeException e){return false;}
  w.getSettings().setJavaScriptEnabled(true);w.getSettings().setDomStorageEnabled(true);w.getSettings().setAllowFileAccess(true);p=new Bridge(a);w.addJavascriptInterface(p,"Phone");
  w.setWebViewClient(new WebViewClient(){boolean once;@Override public void onPageFinished(WebView v,String u){if(!once){once=true;v.evaluateJavascript("phoneBg()",null);}}});
  w.loadUrl(Ui.url(this)+"#bg");return true;}
 @Override public boolean onStopJob(JobParameters a){end();return true;}
}
