package ua.fofa.calendar;
import android.app.PendingIntent;import android.appwidget.*;import android.content.*;import android.os.Bundle;import android.view.View;import android.widget.RemoteViews;import org.json.*;import java.text.SimpleDateFormat;import java.util.*;
/** Виджет на главный экран: что осталось на сегодня и что завтра. */
public class Widget extends AppWidgetProvider{
 static final int[] R0={R.id.r0,R.id.r1,R.id.r2,R.id.r3,R.id.r4,R.id.r5},T0={R.id.t0,R.id.t1,R.id.t2,R.id.t3,R.id.t4,R.id.t5},S0={R.id.s0,R.id.s1,R.id.s2,R.id.s3,R.id.s4,R.id.s5};
 static final int[] COL={0xfff4f4f4,0xffb9c2ff,0xffffc4dc};
 static void all(Context c){AppWidgetManager m=AppWidgetManager.getInstance(c);for(int id:m.getAppWidgetIds(new ComponentName(c,Widget.class)))draw(c,m,id);}
 static PendingIntent go(Context c,String what,int n){return PendingIntent.getActivity(c,n,new Intent(c,Main.class).setAction("w"+n).putExtra("what",what).setFlags(Intent.FLAG_ACTIVITY_NEW_TASK),PendingIntent.FLAG_UPDATE_CURRENT|PendingIntent.FLAG_IMMUTABLE);}
 static String cap(String s){return s.isEmpty()?s:s.substring(0,1).toUpperCase()+s.substring(1);}
 static void draw(Context c,AppWidgetManager m,int id){RemoteViews v=new RemoteViews(c.getPackageName(),R.layout.widget);
  Date now=new Date();String k=new SimpleDateFormat("yyyy-MM-dd",Locale.US).format(now),hm=new SimpleDateFormat("HH:mm",Locale.US).format(now);
  JSONArray d=Alarm.arr(c,"d");JSONObject day=null;int at=-1;for(int i=0;i<d.length();i++)if(k.equals(d.optJSONObject(i).optString("k"))){day=d.optJSONObject(i);at=i;}
  v.setTextViewText(R.id.day,cap(day!=null?day.optString("h"):new SimpleDateFormat("EEEE, d MMMM",new Locale("ru")).format(now)));
  int h=m.getAppWidgetOptions(id).getInt(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT,160),fit=Math.max(1,Math.min(R0.length,(h-90)/24));
  List<JSONObject> left=new ArrayList<JSONObject>();JSONArray r=day==null?null:day.optJSONArray("r");
  if(r!=null)for(int i=0;i<r.length();i++){JSONObject o=r.optJSONObject(i);String e=o.optString("e").isEmpty()?o.optString("t"):o.optString("e");if(e.isEmpty()||e.compareTo(hm)>=0)left.add(o);}
  for(int i=0;i<R0.length;i++){boolean on=i<fit&&i<left.size();v.setViewVisibility(R0[i],on?View.VISIBLE:View.GONE);if(!on)continue;JSONObject o=left.get(i);
   v.setTextViewText(T0[i],o.optString("t").isEmpty()?"—":o.optString("t"));v.setTextViewText(S0[i],o.optString("s"));v.setTextColor(S0[i],COL[Math.max(0,Math.min(2,o.optInt("c")))]);}
  String f="";if(left.size()>fit)f="И ещё "+(left.size()-fit);else{if(left.isEmpty())f=r!=null&&r.length()>0?"На сегодня всё":"Свободный день";
   for(int i=at+1;at>=0&&i<d.length();i++){JSONArray q=d.optJSONObject(i).optJSONArray("r");if(q==null||q.length()==0)continue;JSONObject o=q.optJSONObject(0);String w=d.optJSONObject(i).optString("h");
    if(i==at+1)w="завтра";f+=(f.isEmpty()?"":". ")+cap(w)+(o.optString("t").isEmpty()?"":" в "+o.optString("t"))+": "+o.optString("s");break;}}
  v.setTextViewText(R.id.foot,f);v.setViewVisibility(R.id.foot,f.isEmpty()?View.GONE:View.VISIBLE);
  v.setOnClickPendingIntent(R.id.box,go(c,"today",11));v.setOnClickPendingIntent(R.id.plus,go(c,"new",12));m.updateAppWidget(id,v);}
 @Override public void onUpdate(Context c,AppWidgetManager m,int[] ids){for(int id:ids)draw(c,m,id);Alarm.next(c);}
 @Override public void onAppWidgetOptionsChanged(Context c,AppWidgetManager m,int id,Bundle o){draw(c,m,id);}
}
