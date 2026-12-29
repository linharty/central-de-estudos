package br.linharty.estudos;

import android.app.Activity;
import android.content.*;
import android.net.Uri;
import android.os.*;
import android.provider.MediaStore;
import android.speech.tts.TextToSpeech;
import android.webkit.*;
import org.json.JSONArray;
import org.json.JSONObject;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.util.*;

public class Tela extends Activity {
  static final String CASA = "https://central.estudos.invalid/", BASE = "https://raw.githubusercontent.com/linharty/central-de-estudos/main/", PACOTES = "https://raw.githubusercontent.com/linharty/central-de-estudos/programa/";
  private WebView w; private Nucleo nuc; private TextToSpeech voz; private volatile boolean vozOk; private ValueCallback<Uri[]> arq; private PermissionRequest mic;
  private static final Map<String, String> TIPO = new HashMap<>();
  static { String[][] t = {{"html", "text/html"}, {"js", "text/javascript"}, {"json", "application/json"}, {"css", "text/css"}, {"png", "image/png"}, {"svg", "image/svg+xml"}, {"woff2", "font/woff2"}, {"mp3", "audio/mpeg"}, {"wasm", "application/wasm"}, {"webmanifest", "application/manifest+json"}}; for (String[] x : t) TIPO.put(x[0], x[1]); }

  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    try { nuc = new Nucleo(getAssets(), getFilesDir(), BASE); } catch (Exception e) { throw new RuntimeException(e); }
    Som.nuc = nuc; Som.ouvinte = x -> diz("som", x); Programa.ouvinte = x -> diz("prog", x);
    voz = new TextToSpeech(this, s -> vozOk = s == TextToSpeech.SUCCESS);
    w = new WebView(this); w.setBackgroundColor(0xFF0E0F12); setContentView(w);
    WebView.setWebContentsDebuggingEnabled((getApplicationInfo().flags & android.content.pm.ApplicationInfo.FLAG_DEBUGGABLE) != 0);
    WebSettings s = w.getSettings(); s.setJavaScriptEnabled(true); s.setDomStorageEnabled(true); s.setMediaPlaybackRequiresUserGesture(false); s.setAllowFileAccess(false); s.setAllowContentAccess(false); s.setCacheMode(WebSettings.LOAD_NO_CACHE); s.setTextZoom(100);
    w.addJavascriptInterface(new Ponte(), "CascaA");
    w.setWebViewClient(new WebViewClient() {
      @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
        String u = r.getUrl().toString(); if (!u.startsWith(CASA)) return null;
        String p = r.getUrl().getPath().substring(1); if (p.isEmpty()) p = "index.html";
        try { InputStream i = nuc.abre(p); if (i != null) { String t = TIPO.get(p.substring(p.lastIndexOf('.') + 1)); if (t == null) t = "application/octet-stream"; boolean tx = t.startsWith("text/") || t.endsWith("json"); Map<String, String> h = new HashMap<>(); h.put("Cache-Control", "no-store"); return new WebResourceResponse(t, tx ? "utf-8" : null, 200, "OK", h, i); } } catch (IOException e) { }
        return new WebResourceResponse("text/plain", "utf-8", 404, "Nada aqui", null, new ByteArrayInputStream(new byte[0]));
      }
      @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { if (r.getUrl().toString().startsWith(CASA)) return false; if ("https".equals(r.getUrl().getScheme())) try { startActivity(new Intent(Intent.ACTION_VIEW, r.getUrl())); } catch (ActivityNotFoundException e) { } return true; }
      @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) { recreate(); return true; }
    });
    w.setWebChromeClient(new WebChromeClient() {
      // Só o microfone, só para as telas do app.
      @Override public void onPermissionRequest(PermissionRequest r) { runOnUiThread(() -> { String[] q = r.getResources(); if (!"https".equals(r.getOrigin().getScheme()) || !Uri.parse(CASA).getHost().equals(r.getOrigin().getHost()) || q.length != 1 || !PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(q[0])) { r.deny(); return; } if (checkSelfPermission("android.permission.RECORD_AUDIO") == android.content.pm.PackageManager.PERMISSION_GRANTED) r.grant(q); else { if (mic != null) mic.deny(); mic = r; requestPermissions(new String[]{"android.permission.RECORD_AUDIO"}, 9); } }); }
      @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> c, FileChooserParams p) {
        if (arq != null) arq.onReceiveValue(null); arq = c; Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*").putExtra(Intent.EXTRA_ALLOW_MULTIPLE, p.getMode() == FileChooserParams.MODE_OPEN_MULTIPLE);
        try { startActivityForResult(i, 7); return true; } catch (ActivityNotFoundException e) { arq = null; return false; }
      }
    });
    w.loadUrl(CASA + "index.html");
    new Handler(Looper.getMainLooper()).postDelayed(this::procura, 4000);
  }
  private long ult; private void procura() { ult = System.currentTimeMillis(); new Thread(() -> { if ("nova".equals(nuc.procurar())) diz("nova", ""); }).start(); }
  private void diz(String k, String v) { runOnUiThread(() -> w.evaluateJavascript("window.cascaVolta&&cascaVolta(" + JSONObject.quote(k) + "," + JSONObject.quote(v) + ")", null)); }
  @Override protected void onActivityResult(int q, int r, Intent d) { if (q == 7 && arq != null) { Uri[] u = null; if (r == RESULT_OK && d != null) { if (d.getClipData() != null) { u = new Uri[d.getClipData().getItemCount()]; for (int i = 0; i < u.length; i++) u[i] = d.getClipData().getItemAt(i).getUri(); } else if (d.getData() != null) u = new Uri[]{d.getData()}; } arq.onReceiveValue(u); arq = null; } }
  @Override public void onRequestPermissionsResult(int q, String[] p, int[] r) { if (q == 8) diz("lembrete", Lembrete.pode(this) ? "ok" : "negado"); if (q == 9 && mic != null) { if (r.length > 0 && r[0] == android.content.pm.PackageManager.PERMISSION_GRANTED) mic.grant(mic.getResources()); else mic.deny(); mic = null; } }
  @Override public void onBackPressed() { w.evaluateJavascript("(()=>{const d=document.querySelector('dialog[open]');if(d){d.close();return 1}return 0})()", x -> { if (!"1".equals(x)) { if (w.canGoBack()) w.goBack(); else moveTaskToBack(true); } }); }
  @Override protected void onPause() { super.onPause(); w.evaluateJavascript("typeof flushAll==='function'&&flushAll()", null); w.onPause(); }
  @Override protected void onResume() { super.onResume(); w.onResume(); if (ult > 0 && System.currentTimeMillis() - ult > 6 * 3600000L) procura(); }
  @Override protected void onDestroy() { if (voz != null) voz.shutdown(); w.destroy(); super.onDestroy(); }

  class Ponte {
    @JavascriptInterface public void procurar() { new Thread(() -> diz("procurar", nuc.procurar())).start(); }
    @JavascriptInterface public void trocar() { runOnUiThread(() -> { if (nuc.trocar()) w.loadUrl(CASA + "index.html"); }); }
    @JavascriptInterface public void google(String cliente, String nonce) { runOnUiThread(() -> Conta.entra(Tela.this, cliente, nonce, r -> diz("google", r))); }
    // Guarda o horário e a contagem dos próximos dias; no Android 13 em diante, pede a permissão de notificação ao ligar.
    @JavascriptInterface public void lembrete(String j, boolean pede) { runOnUiThread(() -> { Lembrete.guarda(Tela.this, j); if (!Lembrete.pode(Tela.this) && pede && Build.VERSION.SDK_INT >= 33) requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"}, 8); else diz("lembrete", Lembrete.pode(Tela.this) ? "ok" : "negado"); }); }
    @JavascriptInterface public void som(String j) { runOnUiThread(() -> { try { Som.toca(Tela.this, j); } catch (Exception e) { diz("som", "{\"fim\":true}"); } }); }
    @JavascriptInterface public void somCmd(String a) { runOnUiThread(() -> Som.manda(a)); }
    @JavascriptInterface public String somEstado() { return Som.estado(); }
    @JavascriptInterface public void programa() { new Thread(() -> diz("programa", Programa.procura(Tela.this))).start(); }
    @JavascriptInterface public void programaInstala() { runOnUiThread(() -> Programa.instala(Tela.this)); }
    @JavascriptInterface public String programaV() { return Programa.versao(Tela.this); }
    @JavascriptInterface public void pronto() { nuc.pronto(); }
    @JavascriptInterface public String vozes() { JSONArray a = new JSONArray(); if (vozOk) for (String l : new String[]{"ja-JP", "en-US", "es-ES", "fr-FR", "de-DE", "it-IT", "ko-KR", "zh-CN", "pt-BR", "ru-RU"}) try { if (voz.isLanguageAvailable(Locale.forLanguageTag(l)) >= 0) a.put(l); } catch (Exception e) { } return a.toString(); }
    @JavascriptInterface public void falar(String t, String l) { if (!vozOk) return; voz.setLanguage(Locale.forLanguageTag(l)); voz.setSpeechRate(.85f); voz.speak(t, TextToSpeech.QUEUE_FLUSH, null, "f"); }
    @JavascriptInterface public void salvar(String nome, String tipo, String dados) { new Thread(() -> { try {
      byte[] b = dados.getBytes(StandardCharsets.UTF_8);
      if (Build.VERSION.SDK_INT >= 29) { ContentValues v = new ContentValues(); v.put(MediaStore.Downloads.DISPLAY_NAME, nome); v.put(MediaStore.Downloads.MIME_TYPE, tipo); Uri u = getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, v); try (OutputStream o = getContentResolver().openOutputStream(u)) { o.write(b); } }
      else { try (FileOutputStream o = new FileOutputStream(new File(getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS), nome))) { o.write(b); } }
      diz("salvar", "ok"); } catch (Exception e) { diz("salvar", "erro"); } }).start(); }
  }
}
