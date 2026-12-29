package br.linharty.estudos;

import android.app.*;
import android.content.*;
import org.json.JSONObject;
import java.text.SimpleDateFormat;
import java.util.*;

// Lembrete diário: um alarme por dia, refeito quando o aparelho reinicia ou muda a hora.
public class Lembrete extends BroadcastReceiver {
  static final String TOCA = "br.linharty.estudos.LEMBRETE", CANAL = "lembrete";
  private static SharedPreferences pref(Context c) { return c.getSharedPreferences("lembrete", Context.MODE_PRIVATE); }
  static boolean pode(Context c) { return c.getSystemService(NotificationManager.class).areNotificationsEnabled(); }
  static void guarda(Context c, String j) { pref(c).edit().putString("j", j).apply(); marca(c, j); }
  static void marca(Context c, String j) {
    AlarmManager a = c.getSystemService(AlarmManager.class); PendingIntent p = PendingIntent.getBroadcast(c, 1, new Intent(c, Lembrete.class).setAction(TOCA), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    try { JSONObject o = new JSONObject(j); if (!o.optBoolean("on")) { a.cancel(p); return; } String[] h = o.getString("h").split(":"); Calendar k = Calendar.getInstance(); k.set(Calendar.HOUR_OF_DAY, Integer.parseInt(h[0])); k.set(Calendar.MINUTE, Integer.parseInt(h[1])); k.set(Calendar.SECOND, 0); k.set(Calendar.MILLISECOND, 0); if (k.getTimeInMillis() <= System.currentTimeMillis()) k.add(Calendar.DAY_OF_YEAR, 1); a.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, k.getTimeInMillis(), p); } catch (Exception e) { a.cancel(p); }
  }
  // Sem nada para revisar e com estudo feito no dia, não incomoda.
  static String texto(String j, String hoje) {
    try { JSONObject o = new JSONObject(j); if (!o.optBoolean("on")) return ""; JSONObject v = o.optJSONObject("venc"); int n = 0; String m = ""; if (v != null) for (Iterator<String> i = v.keys(); i.hasNext(); ) { String k = i.next(); if (k.compareTo(hoje) <= 0 && k.compareTo(m) > 0) { m = k; n = v.optInt(k); } }
      return n == 1 ? "1 cartão para revisar hoje." : n > 1 ? n + " cartões para revisar hoje." : hoje.equals(o.optString("ult")) ? "" : "Que tal uns minutos de estudo hoje?"; } catch (Exception e) { return ""; }
  }
  @Override public void onReceive(Context c, Intent i) {
    String j = pref(c).getString("j", "{}"); marca(c, j); if (!TOCA.equals(i.getAction())) return;
    String t = texto(j, new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(new Date())); if (t.isEmpty() || !pode(c)) return;
    NotificationManager n = c.getSystemService(NotificationManager.class); n.createNotificationChannel(new NotificationChannel(CANAL, "Lembrete de estudo", NotificationManager.IMPORTANCE_DEFAULT));
    PendingIntent abre = PendingIntent.getActivity(c, 2, new Intent(c, Tela.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    n.notify(1, new Notification.Builder(c, CANAL).setSmallIcon(R.drawable.aviso).setColor(0xFF2B66F6).setContentTitle("Hora de estudar").setContentText(t).setContentIntent(abre).setAutoCancel(true).build());
  }
}
