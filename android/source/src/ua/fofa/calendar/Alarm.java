package ua.fofa.calendar;
import android.app.*;import android.content.*;import android.util.Log;import org.json.*;
/** Напоминания. Телефон сам хранит план и показывает уведомления, приложение для этого открывать не надо. */
public class Alarm extends BroadcastReceiver{
 static final String CH="reminders",SNOOZE="ua.fofa.SNOOZE",DONE="ua.fofa.DONE";
 static final long DAY=86400000L;
 static SharedPreferences p(Context c){return c.getSharedPreferences("plan",0);}
 static JSONArray arr(Context c,String k){try{return new JSONArray(p(c).getString(k,"[]"));}catch(JSONException e){return new JSONArray();}}
 static NotificationManager nm(Context c){return (NotificationManager)c.getSystemService(Context.NOTIFICATION_SERVICE);}
 static void channel(Context c){try{Class<?> k=Class.forName("android.app.NotificationChannel");
   Object ch=k.getConstructor(String.class,CharSequence.class,int.class).newInstance(CH,"Напоминания",4);
   k.getMethod("enableVibration",boolean.class).invoke(ch,true);
   NotificationManager.class.getMethod("createNotificationChannel",k).invoke(nm(c),ch);}catch(Exception e){Log.e("cal","channel",e);}}
 static synchronized void save(Context c,String json){try{JSONObject o=new JSONObject(json);
   p(c).edit().putString("a",o.getJSONArray("a").toString()).putString("d",o.getJSONArray("d").toString()).commit();}catch(JSONException e){Log.e("cal","save",e);return;}
  next(c);Widget.all(c);}
 static synchronized String taken(Context c){String s=arr(c,"done").toString();p(c).edit().remove("done").commit();return s;}
 /** Ставит один будильник на ближайшее: напоминание, отложенное или полночь для виджета. */
 static void next(Context c){
  java.util.Calendar m=java.util.Calendar.getInstance();m.add(java.util.Calendar.DATE,1);m.set(java.util.Calendar.HOUR_OF_DAY,0);m.set(java.util.Calendar.MINUTE,0);m.set(java.util.Calendar.SECOND,5);
  long t=m.getTimeInMillis();
  for(String k:new String[]{"a","z"}){JSONArray a=arr(c,k);for(int i=0;i<a.length();i++){long x=a.optJSONObject(i).optLong("t");if(x>0&&x<t)t=x;}}
  AlarmManager am=(AlarmManager)c.getSystemService(Context.ALARM_SERVICE);
  PendingIntent i=PendingIntent.getBroadcast(c,1,new Intent(c,Alarm.class),PendingIntent.FLAG_UPDATE_CURRENT|PendingIntent.FLAG_IMMUTABLE);
  try{am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP,t,i);}catch(SecurityException e){am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP,t,i);}}
 static synchronized void fire(Context c){long now=System.currentTimeMillis();SharedPreferences.Editor ed=p(c).edit();
  for(String k:new String[]{"a","z"}){JSONArray a=arr(c,k),rest=new JSONArray();
   for(int n=0;n<a.length();n++){JSONObject o=a.optJSONObject(n);if(o==null)continue;long t=o.optLong("t");if(t>now+500)rest.put(o);else if(now-t<DAY/2)show(c,o);}
   ed.putString(k,rest.toString());}
  ed.commit();next(c);Widget.all(c);}
 static PendingIntent act(Context c,String a,JSONObject o,int id){Intent i=new Intent(c,Alarm.class).setAction(a).putExtra("o",o.toString()).putExtra("n",id);
  return PendingIntent.getBroadcast(c,id*2+(a.equals(DONE)?1:0),i,PendingIntent.FLAG_UPDATE_CURRENT|PendingIntent.FLAG_IMMUTABLE);}
 static void show(Context c,JSONObject o){channel(c);String s=o.optString("s"),b=o.optString("b");int id=(o.optString("id")+s).hashCode();
  PendingIntent open=PendingIntent.getActivity(c,2,new Intent(c,Main.class).putExtra("what","today").setFlags(Intent.FLAG_ACTIVITY_NEW_TASK),PendingIntent.FLAG_UPDATE_CURRENT|PendingIntent.FLAG_IMMUTABLE);
  Notification.Builder n=new Notification.Builder(c).setSmallIcon(R.drawable.note).setColor(0xffb9c2ff).setContentTitle(s).setContentText(b).setStyle(new Notification.BigTextStyle().bigText(b)).setWhen(o.optLong("t")).setShowWhen(true).setAutoCancel(true).setCategory(Notification.CATEGORY_REMINDER).setContentIntent(open);
  if(o.optBoolean("dl"))n.addAction(0,"Сдано",act(c,DONE,o,id));
  n.addAction(0,"Через 10 минут",act(c,SNOOZE,o,id));
  try{Notification.Builder.class.getMethod("setChannelId",String.class).invoke(n,CH);}catch(Exception e){Log.e("cal","id",e);}
  nm(c).notify(id,n.build());}
 static synchronized void snooze(Context c,JSONObject o) throws JSONException{o.put("t",System.currentTimeMillis()+600000L);JSONArray z=arr(c,"z");z.put(o);p(c).edit().putString("z",z.toString()).commit();next(c);}
 static synchronized void done(Context c,JSONObject o){String id=o.optString("id");JSONArray d=arr(c,"done");d.put(id);SharedPreferences.Editor ed=p(c).edit().putString("done",d.toString());
  for(String k:new String[]{"a","z"}){JSONArray a=arr(c,k),r=new JSONArray();for(int i=0;i<a.length();i++)if(!id.equals(a.optJSONObject(i).optString("id")))r.put(a.optJSONObject(i));ed.putString(k,r.toString());}
  JSONArray days=arr(c,"d");for(int i=0;i<days.length();i++){JSONArray r=days.optJSONObject(i).optJSONArray("r"),q=new JSONArray();if(r==null)continue;for(int j=0;j<r.length();j++)if(!id.equals(r.optJSONObject(j).optString("id")))q.put(r.optJSONObject(j));try{days.optJSONObject(i).put("r",q);}catch(JSONException e){Log.e("cal","done",e);}}
  ed.putString("d",days.toString()).commit();next(c);Widget.all(c);}
 @Override public void onReceive(Context c,Intent i){String a=i.getAction();
  if(SNOOZE.equals(a)||DONE.equals(a)){nm(c).cancel(i.getIntExtra("n",0));try{JSONObject o=new JSONObject(i.getStringExtra("o"));if(DONE.equals(a))done(c,o);else snooze(c,o);}catch(JSONException e){Log.e("cal","act",e);}}
  else fire(c);}
}
