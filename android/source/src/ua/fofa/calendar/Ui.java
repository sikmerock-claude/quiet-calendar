package ua.fofa.calendar;
import android.content.*;import android.util.*;import org.json.JSONObject;import java.io.*;import java.net.*;import java.security.*;import java.security.spec.X509EncodedKeySpec;
/** Экран календаря обновляется с сервера. Принимается только файл, подписанный ключом автора. */
class Ui{
 static final String SITE="https://app.tihiy-calendar.workers.dev/",ASSET="file:///android_asset/index.html";
 static final String KEY="MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAqlTy7DC2N7dZs7/Db/4QmcJ0OBgD6hX4DDzbH9EeWs9MfD1NKOp4izVQ7dUlQiiGj1djxTzEctZl71MDVvK6kosOzSmQA/wM8bcLurd1XHoX0hbOkmnATYplqPSXzR72PJDQg6z+n5EskQ52D+4FIAbhQp0T3UU+HR3L1KoQE3rHUO/tv0ZrcCtDpi1LvAm3twI/pAuAyHr4TtbpTfb9Y0TAlns2eFDHjS8dWOPtupbhvqRA/SNcsh1RlHUmdF7WKH6vL1kfN+v5x85hT6xCIZwR6kCO3NtNwLR5vFXLeNxZe3HM5q1rfir9GiHAUU2gsNqtmRjBOFUJBw6tmhfbFwIDAQAB";
 static final String[] FONTS={"inter-latin-wght-normal.woff2","inter-cyrillic-wght-normal.woff2"};
 static SharedPreferences p(Context c){return c.getSharedPreferences("ui",0);}
 static File dir(Context c){return new File(c.getFilesDir(),"ui");}
 static byte[] all(InputStream i,int max) throws IOException{try{ByteArrayOutputStream o=new ByteArrayOutputStream();byte[] b=new byte[16384];int n;while((n=i.read(b))>0){o.write(b,0,n);if(o.size()>max)throw new IOException("size");}return o.toByteArray();}finally{i.close();}}
 static long built(Context c){try{return Long.parseLong(new String(all(c.getAssets().open("ui.txt"),64),"UTF-8").trim());}catch(Exception e){return Long.MAX_VALUE;}}
 /** Версия скачанного экрана, если он новее встроенного и цел, иначе 0. */
 static long ready(Context c){long v=p(c).getLong("v",0);return v>built(c)&&v!=p(c).getLong("bad",0)&&new File(dir(c),v+".html").isFile()?v:0;}
 static String url(Context c){long v=ready(c);return v>0?"file://"+new File(dir(c),v+".html").getAbsolutePath():ASSET;}
 static void bad(Context c,long v){p(c).edit().putLong("bad",v).remove("v").commit();}
 static boolean signed(long v,byte[] page,String sig){try{Signature s=Signature.getInstance("SHA256withRSA");s.initVerify(KeyFactory.getInstance("RSA").generatePublic(new X509EncodedKeySpec(Base64.decode(KEY,0))));
   s.update((v+"\n").getBytes("UTF-8"));s.update(page);return s.verify(Base64.decode(sig,0));}catch(Exception e){return false;}}
 static byte[] get(String n,int max) throws IOException{HttpURLConnection h=(HttpURLConnection)new URL(SITE+n).openConnection();h.setConnectTimeout(10000);h.setReadTimeout(20000);h.setUseCaches(false);
  try{if(h.getResponseCode()!=200)throw new IOException("http");return all(h.getInputStream(),max);}finally{h.disconnect();}}
 static void write(File f,byte[] b) throws IOException{File t=new File(f.getPath()+".tmp");FileOutputStream o=new FileOutputStream(t);try{o.write(b);o.getFD().sync();}finally{o.close();}if(!t.renameTo(f))throw new IOException("rename");}
 /** Сходить за новым экраном. Возвращает номер новой версии самого приложения, если она вышла, иначе 0. */
 static synchronized int check(Context c) throws Exception{JSONObject j=new JSONObject(new String(get("android.json",4096),"UTF-8"));long v=j.getLong("v");int apk=j.getInt("apk"),mine=c.getPackageManager().getPackageInfo(c.getPackageName(),0).versionCode;
  if(j.getInt("min")<=mine&&v>Math.max(built(c),ready(c))&&v!=p(c).getLong("bad",0)){byte[] b=get("android.html?v="+v,3000000);if(!signed(v,b,j.getString("sig")))throw new SecurityException("sig");
   File d=dir(c);d.mkdirs();for(String f:FONTS){File x=new File(d,f);if(!x.isFile())write(x,all(c.getAssets().open(f),1000000));}
   write(new File(d,v+".html"),b);p(c).edit().putLong("v",v).commit();
   File[] l=d.listFiles();if(l!=null)for(File x:l)if(x.getName().endsWith(".html")&&!x.getName().equals(v+".html"))x.delete();}
  return apk>mine?apk:0;}
}
