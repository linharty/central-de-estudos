package br.linharty.estudos;

import android.content.res.AssetManager;
import org.json.JSONObject;
import java.io.*;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.*;

/** Guarda e atualiza os arquivos do app. Mesma regra do programa do Windows: cada arquivo é conferido por sha256,
 *  a versão nova só vale depois de baixada inteira, e volta a anterior se ela não abrir direito. */
class Nucleo {
  private final AssetManager as; private final File blobs, est; private final String base; private final JSONObject fab;
  private JSONObject atual, ant, nova; private boolean prova; private long ruim;

  Nucleo(AssetManager as, File dados, String base) throws Exception {
    this.as = as; this.base = base; File d = new File(dados, "versoes"); blobs = new File(d, "arquivos"); blobs.mkdirs(); est = new File(d, "estado.json");
    fab = new JSONObject(txt(le(as.open("site/arquivos.json"))));
    try { JSONObject e = new JSONObject(txt(le(new FileInputStream(est)))); atual = bom(e.optJSONObject("atual")); ant = bom(e.optJSONObject("anterior")); nova = bom(e.optJSONObject("nova")); ruim = e.optLong("ruim"); prova = e.optBoolean("prova"); } catch (Exception x) { }
    if (prova && atual != null) { ruim = n(atual); atual = ant; ant = null; }
    prova = false;
    if (atual != null && (n(atual) <= n(fab) || !inteira(atual))) atual = null;
    if (nova != null && (n(nova) <= n(m()) || !inteira(nova))) nova = null;
    if (nova != null) trocar(); else salva();
  }
  private static long n(JSONObject m) { return m.optLong("n"); }
  private JSONObject m() { return atual != null ? atual : fab; }
  private static JSONObject bom(JSONObject m) {
    if (m == null || m.optLong("n") <= 0) return null; JSONObject a = m.optJSONObject("arquivos"); if (a == null || !a.has("index.html")) return null;
    for (Iterator<String> i = a.keys(); i.hasNext(); ) { String p = i.next(); if (!p.matches("\\w[\\w .\\-/]*") || p.contains("..") || !a.optString(p).matches("[0-9a-f]{64}")) return null; } return m;
  }
  private boolean tem(String p, String h) { return h.equals(fab.optJSONObject("arquivos").optString(p)) || new File(blobs, h).exists(); }
  private boolean inteira(JSONObject m) { JSONObject a = m.optJSONObject("arquivos"); for (Iterator<String> i = a.keys(); i.hasNext(); ) { String p = i.next(); if (!tem(p, a.optString(p))) return false; } return true; }
  private void salva() { try { JSONObject e = new JSONObject(); e.put("atual", atual); e.put("anterior", ant); e.put("nova", nova); e.put("prova", prova); e.put("ruim", ruim); grava(est, e.toString().getBytes(StandardCharsets.UTF_8)); } catch (Exception x) { } }
  synchronized InputStream abre(String p) throws IOException { String h = m().optJSONObject("arquivos").optString(p); if (h.isEmpty()) return null; return h.equals(fab.optJSONObject("arquivos").optString(p)) ? as.open("site/" + p) : new FileInputStream(new File(blobs, h)); }
  // Arquivo aberto para o tocador, que lê só o trecho pedido.
  synchronized android.content.res.AssetFileDescriptor trecho(String p) throws IOException { String h = m().optJSONObject("arquivos").optString(p); if (h.isEmpty()) throw new IOException(p); if (h.equals(fab.optJSONObject("arquivos").optString(p))) return as.openFd("site/" + p); File f = new File(blobs, h); return new android.content.res.AssetFileDescriptor(android.os.ParcelFileDescriptor.open(f, android.os.ParcelFileDescriptor.MODE_READ_ONLY), 0, f.length()); }
  synchronized void pronto() { if (!prova) return; prova = false; ant = null; salva(); Set<String> usa = new HashSet<>(); for (JSONObject m : new JSONObject[]{atual, nova}) if (m != null) { JSONObject a = m.optJSONObject("arquivos"); for (Iterator<String> i = a.keys(); i.hasNext(); ) usa.add(a.optString(i.next())); } File[] l = blobs.listFiles(); if (l != null) for (File f : l) if (!usa.contains(f.getName())) f.delete(); }
  synchronized boolean trocar() { if (nova == null) return false; ant = atual; atual = nova; nova = null; prova = true; salva(); return true; }

  private final Object vez = new Object();
  String procurar() { synchronized (vez) { try {
    JSONObject x = bom(new JSONObject(txt(baixa(base + "arquivos.json?t=" + System.currentTimeMillis())))); if (x == null) return "erro";
    synchronized (this) { if (nova != null && n(nova) >= n(x)) return "nova"; if (n(x) <= n(m()) || n(x) == ruim) return "igual"; }
    JSONObject a = x.getJSONObject("arquivos");
    for (Iterator<String> i = a.keys(); i.hasNext(); ) { String p = i.next(), h = a.getString(p); if (tem(p, h)) continue; byte[] b = baixa(base + p.replace(" ", "%20") + "?h=" + h.substring(0, 10)); if (!sha(b).equals(h)) return "erro"; grava(new File(blobs, h), b); }
    synchronized (this) { nova = x; salva(); } return "nova";
  } catch (Exception e) { return "erro"; } } }

  private static byte[] baixa(String u) throws IOException { HttpURLConnection c = (HttpURLConnection) new URL(u).openConnection(); c.setConnectTimeout(20000); c.setReadTimeout(60000); c.setUseCaches(false); try { if (c.getResponseCode() != 200) throw new IOException("" + c.getResponseCode()); return le(c.getInputStream()); } finally { c.disconnect(); } }
  private static byte[] le(InputStream i) throws IOException { try (InputStream e = i) { ByteArrayOutputStream o = new ByteArrayOutputStream(); byte[] b = new byte[65536]; for (int k; (k = e.read(b)) > 0; ) o.write(b, 0, k); return o.toByteArray(); } }
  private static String txt(byte[] b) { return new String(b, StandardCharsets.UTF_8); }
  private static void grava(File f, byte[] b) throws IOException { File t = new File(f.getPath() + ".tmp"); try (FileOutputStream o = new FileOutputStream(t)) { o.write(b); o.getFD().sync(); } if (!t.renameTo(f)) throw new IOException("gravar"); }
  private static String sha(byte[] b) throws Exception { StringBuilder s = new StringBuilder(); for (byte x : MessageDigest.getInstance("SHA-256").digest(b)) s.append(String.format("%02x", x)); return s.toString(); }
}
