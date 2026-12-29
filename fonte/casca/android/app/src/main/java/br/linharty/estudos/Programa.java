package br.linharty.estudos;

import android.app.*;
import android.content.*;
import android.content.pm.*;
import android.net.Uri;
import android.os.*;
import android.provider.Settings;
import org.json.*;
import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.function.Consumer;

/** Atualiza o próprio app. Baixa em partes, confere o conteúdo e entrega ao instalador do Android, que só aceita se a assinatura for a mesma. */
public class Programa extends BroadcastReceiver {
  static final String FIM = "br.linharty.estudos.INSTALOU"; static Consumer<String> ouvinte; private static volatile boolean indo;
  private static File teste(Context c) { File f = new File(c.getFilesDir(), "teste"); return (c.getApplicationInfo().flags & ApplicationInfo.FLAG_DEBUGGABLE) != 0 && new File(f, "programa.json").exists() ? f : null; } // só na cópia de teste
  private static InputStream abre(Context c, String base, String p) throws IOException { File t = teste(c); if (t != null) return new FileInputStream(new File(t, new File(p).getName())); HttpURLConnection h = (HttpURLConnection) new URL(base + p).openConnection(); h.setConnectTimeout(20000); h.setReadTimeout(60000); h.setUseCaches(false); if (h.getResponseCode() != 200) throw new IOException("" + h.getResponseCode()); return h.getInputStream(); }
  static long meu(Context c) { try { PackageInfo p = c.getPackageManager().getPackageInfo(c.getPackageName(), 0); return Build.VERSION.SDK_INT >= 28 ? p.getLongVersionCode() : p.versionCode; } catch (Exception e) { return Long.MAX_VALUE; } }
  static String versao(Context c) { try { return c.getPackageManager().getPackageInfo(c.getPackageName(), 0).versionName; } catch (Exception e) { return ""; } }
  private static JSONObject ficha(Context c) throws Exception { ByteArrayOutputStream o = new ByteArrayOutputStream(); try (InputStream i = abre(c, Tela.BASE, "programa.json" + (teste(c) == null ? "?t=" + System.currentTimeMillis() : ""))) { byte[] b = new byte[8192]; for (int k; (k = i.read(b)) > 0; ) o.write(b, 0, k); }
    JSONObject a = new JSONObject(new String(o.toByteArray(), StandardCharsets.UTF_8)).optJSONObject("android"); if (a == null || a.optLong("c") <= meu(c)) return null; if (a.optInt("sdk", 0) > Build.VERSION.SDK_INT || !a.optString("sha256").matches("[0-9a-f]{64}")) return null; JSONArray p = a.getJSONArray("partes"); for (int i = 0; i < p.length(); i++) if (!p.getString(i).matches("[\\w.\\-]+")) return null; return a; }
  // Devolve "" se já é a mais nova, os dados da nova, ou "erro".
  static String procura(Context c) { try { JSONObject a = ficha(c); return a == null ? "" : new JSONObject().put("v", a.optString("v")).put("mb", Math.round(a.optLong("tam") / 1048576.0)).toString(); } catch (Exception e) { return "erro"; } }
  static void instala(Activity c) {
    if (indo) return; if (!c.getPackageManager().canRequestPackageInstalls()) { diz("permissao"); try { c.startActivity(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + c.getPackageName()))); } catch (ActivityNotFoundException e) { diz("erro"); } return; }
    indo = true; Context x = c.getApplicationContext(); new Thread(() -> { File f = new File(x.getCacheDir(), "programa.apk"); try {
      JSONObject a = ficha(x); if (a == null) { diz("erro"); return; } long tam = a.getLong("tam"), n = 0; int ult = -1; MessageDigest d = MessageDigest.getInstance("SHA-256"); JSONArray p = a.getJSONArray("partes"); diz("0");
      try (OutputStream o = new FileOutputStream(f)) { byte[] b = new byte[65536]; for (int i = 0; i < p.length(); i++) try (InputStream e = abre(x, Tela.PACOTES, p.getString(i))) { for (int k; (k = e.read(b)) > 0; ) { o.write(b, 0, k); d.update(b, 0, k); n += k; if (n > tam) throw new IOException("tamanho"); int q = (int) (n * 100 / tam); if (q != ult) { ult = q; diz("" + q); } } } }
      StringBuilder s = new StringBuilder(); for (byte q : d.digest()) s.append(String.format("%02x", q)); if (n != tam || !s.toString().equals(a.getString("sha256"))) throw new IOException("conteúdo diferente");
      PackageInfo i = x.getPackageManager().getPackageArchiveInfo(f.getPath(), 0); if (i == null || !x.getPackageName().equals(i.packageName)) throw new IOException("pacote");
      PackageInstaller pi = x.getPackageManager().getPackageInstaller(); PackageInstaller.SessionParams sp = new PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL); sp.setAppPackageName(x.getPackageName()); sp.setSize(tam); int id = pi.createSession(sp);
      try (PackageInstaller.Session se = pi.openSession(id)) { try (InputStream e = new FileInputStream(f); OutputStream o = se.openWrite("app", 0, tam)) { byte[] b = new byte[65536]; for (int k; (k = e.read(b)) > 0; ) o.write(b, 0, k); se.fsync(o); }
        x.getSharedPreferences("programa", 0).edit().putBoolean("pediu", true).commit(); diz("instalando"); se.commit(PendingIntent.getBroadcast(x, id, new Intent(x, Programa.class).setAction(FIM), PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 31 ? PendingIntent.FLAG_MUTABLE : 0)).getIntentSender()); }
    } catch (Exception e) { android.util.Log.w("linharty", "programa", e); diz("erro"); } finally { f.delete(); indo = false; } }).start();
  }
  private static void diz(String v) { if (ouvinte != null) ouvinte.accept(v); }
  @Override public void onReceive(Context c, Intent i) { SharedPreferences s = c.getSharedPreferences("programa", 0);
    if (Intent.ACTION_MY_PACKAGE_REPLACED.equals(i.getAction())) { if (!s.getBoolean("pediu", false)) return; s.edit().clear().apply(); NotificationManager n = c.getSystemService(NotificationManager.class); if (!n.areNotificationsEnabled()) return; n.createNotificationChannel(new NotificationChannel("programa", "Atualizações", NotificationManager.IMPORTANCE_DEFAULT));
      n.notify(4, new Notification.Builder(c, "programa").setSmallIcon(R.drawable.aviso).setColor(0xFF2B66F6).setContentTitle("Programa atualizado").setContentText("Toque para abrir.").setAutoCancel(true).setContentIntent(PendingIntent.getActivity(c, 4, new Intent(c, Tela.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK), PendingIntent.FLAG_IMMUTABLE)).build()); return; }
    if (!FIM.equals(i.getAction())) return; int r = i.getIntExtra(PackageInstaller.EXTRA_STATUS, PackageInstaller.STATUS_FAILURE);
    if (r == PackageInstaller.STATUS_PENDING_USER_ACTION) { Intent q = i.getParcelableExtra(Intent.EXTRA_INTENT); if (q != null) try { c.startActivity(q.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); } catch (Exception e) { diz("erro"); } }
    else if (r != PackageInstaller.STATUS_SUCCESS) { android.util.Log.w("linharty", "instalar " + r + " " + i.getStringExtra(PackageInstaller.EXTRA_STATUS_MESSAGE)); s.edit().clear().apply(); diz(r == PackageInstaller.STATUS_FAILURE_ABORTED ? "cancelado" : "erro"); } }
}
