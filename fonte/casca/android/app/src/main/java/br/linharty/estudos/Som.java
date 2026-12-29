package br.linharty.estudos;

import android.app.*;
import android.content.*;
import android.content.pm.ServiceInfo;
import android.content.res.AssetFileDescriptor;
import android.media.*;
import android.media.session.*;
import android.os.*;
import android.speech.tts.*;
import org.json.*;
import java.util.Locale;
import java.util.function.Consumer;

/** Toca uma lista de trechos com a tela apagada. Cada item tem passos: ["a",pacote,início,tamanho], ["p",ms] ou ["v",texto,idioma]. */
public class Som extends Service {
  static final String CANAL = "som"; static Nucleo nuc; static Consumer<String> ouvinte; static Som eu; private static String lista;
  private JSONArray itens = new JSONArray(); private String titulo = ""; private int i, passo, vez; private boolean on;
  private final Handler h = new Handler(Looper.getMainLooper()); private MediaPlayer mp; private TextToSpeech tts; private boolean ttsOk; private MediaSession ms; private AudioFocusRequest foco; private PowerManager.WakeLock lock;
  private final BroadcastReceiver fone = new BroadcastReceiver() { @Override public void onReceive(Context c, Intent x) { pausa(); } };

  static void toca(Context c, String j) { lista = j; c.startForegroundService(new Intent(c, Som.class).setAction("toca")); }
  static void manda(String a) { if (eu != null) eu.faz(a); }
  static String estado() { return eu == null ? "{\"fim\":true}" : eu.est(false); }
  private String est(boolean fim) { return "{\"i\":" + i + ",\"on\":" + on + ",\"fim\":" + fim + "}"; }
  private void diz(boolean fim) { if (ouvinte != null) ouvinte.accept(est(fim)); }

  @Override public IBinder onBind(Intent i) { return null; }
  @Override public void onCreate() { super.onCreate(); eu = this;
    getSystemService(NotificationManager.class).createNotificationChannel(new NotificationChannel(CANAL, "Áudio tocando", NotificationManager.IMPORTANCE_LOW));
    lock = getSystemService(PowerManager.class).newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "estudos:som"); lock.setReferenceCounted(false);
    ms = new MediaSession(this, "estudos"); ms.setCallback(new MediaSession.Callback() { @Override public void onPlay() { segue(); } @Override public void onPause() { pausa(); } @Override public void onSkipToNext() { vai(i + 1); } @Override public void onSkipToPrevious() { vai(i - 1); } @Override public void onStop() { para(); } }); ms.setActive(true);
    foco = new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN).setAudioAttributes(attr()).setOnAudioFocusChangeListener(f -> { if (f == AudioManager.AUDIOFOCUS_LOSS || f == AudioManager.AUDIOFOCUS_LOSS_TRANSIENT) pausa(); }, h).build();
    registerReceiver(fone, new IntentFilter(AudioManager.ACTION_AUDIO_BECOMING_NOISY));
    tts = new TextToSpeech(this, s -> { ttsOk = s == TextToSpeech.SUCCESS; if (ttsOk) tts.setOnUtteranceProgressListener(new UtteranceProgressListener() { @Override public void onStart(String u) { } @Override public void onDone(String u) { volta(u); } @Override public void onError(String u) { volta(u); } }); });
  }
  private void volta(String u) { h.post(() -> { if (u.equals("" + vez)) proximo(vez); }); }
  private static AudioAttributes attr() { return new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_MEDIA).setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build(); }
  @Override public int onStartCommand(Intent x, int f, int id) { String a = x == null ? "" : String.valueOf(x.getAction());
    if (a.equals("toca")) { try { JSONObject o = new JSONObject(lista); itens = o.getJSONArray("itens"); titulo = o.optString("tit"); i = Math.max(0, Math.min(o.optInt("i"), itens.length() - 1)); } catch (Exception e) { itens = new JSONArray(); } frente(); if (itens.length() == 0) para(); else { solta(); passo = 0; on = false; segue(); } }
    else if (itens.length() == 0) { frente(); para(); } else faz(a); return START_NOT_STICKY; }
  private void faz(String a) { switch (a) { case "pausa": pausa(); break; case "segue": segue(); break; case "prox": vai(i + 1); break; case "ant": vai(i - 1); break; case "para": para(); break; default: } }

  private void segue() { if (on || itens.length() == 0) return; if (getSystemService(AudioManager.class).requestAudioFocus(foco) != AudioManager.AUDIOFOCUS_REQUEST_GRANTED) { frente(); diz(false); return; } on = true; lock.acquire(3 * 3600000L); frente(); diz(false); anda(); }
  private void pausa() { if (!on) return; on = false; solta(); passo = 0; if (lock.isHeld()) lock.release(); frente(); stopForeground(STOP_FOREGROUND_DETACH); diz(false); }
  private void vai(int n) { if (n < 0) n = 0; if (n >= itens.length()) { fim(); return; } i = n; passo = 0; solta(); frente(); diz(false); if (on) anda(); }
  private void fim() { i = 0; passo = 0; on = false; diz(true); para(); }
  private void para() { on = false; solta(); if (lock.isHeld()) lock.release(); getSystemService(AudioManager.class).abandonAudioFocusRequest(foco); stopForeground(STOP_FOREGROUND_REMOVE); getSystemService(NotificationManager.class).cancel(2); stopSelf(); }
  private void solta() { vez++; h.removeCallbacksAndMessages(null); if (mp != null) { try { mp.release(); } catch (Exception e) { } mp = null; } if (ttsOk) tts.stop(); }
  private void proximo(int v) { if (v != vez || !on) return; passo++; anda(); }
  private void anda() { final int v = ++vez; JSONArray e = itens.optJSONObject(i) == null ? null : itens.optJSONObject(i).optJSONArray("e");
    if (e == null || passo >= e.length()) { vai(i + 1); return; } JSONArray p = e.optJSONArray(passo); String k = p == null ? "" : p.optString(0);
    try {
      if (k.equals("p")) { h.postDelayed(() -> proximo(v), Math.max(0, Math.min(10000, p.getInt(1)))); return; }
      if (k.equals("v")) { if (!ttsOk || tts.setLanguage(Locale.forLanguageTag(p.getString(2))) < 0) { h.post(() -> proximo(v)); return; } tts.setAudioAttributes(attr()); tts.speak(p.getString(1), TextToSpeech.QUEUE_FLUSH, null, "" + v); h.postDelayed(() -> proximo(v), 15000); return; }
      if (k.equals("a")) { if (mp != null) mp.release(); mp = new MediaPlayer(); mp.setAudioAttributes(attr()); mp.setWakeMode(this, PowerManager.PARTIAL_WAKE_LOCK); try (AssetFileDescriptor d = nuc.trecho("voz2/" + p.getString(1) + ".mp3")) { mp.setDataSource(d.getFileDescriptor(), d.getStartOffset() + p.getInt(2), p.getInt(3)); } mp.setOnCompletionListener(m -> proximo(v)); mp.setOnErrorListener((m, a, b) -> { android.util.Log.w("linharty", "som " + a + " " + b); h.post(() -> proximo(v)); return true; }); mp.prepare(); mp.start(); return; }
    } catch (Exception x) { android.util.Log.w("linharty", "som", x); } h.postDelayed(() -> proximo(v), 200);
  }
  private PendingIntent acao(String a, int n) { return PendingIntent.getService(this, n, new Intent(this, Som.class).setAction(a), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE); }
  private Notification.Action bt(int ic, String t, String a, int n) { return new Notification.Action.Builder(android.graphics.drawable.Icon.createWithResource(this, ic), t, acao(a, n)).build(); }
  private void frente() { JSONObject o = itens.optJSONObject(i); String t = o == null ? titulo : o.optString("t"), s = o == null ? "" : o.optString("s"), q = titulo + ", " + (i + 1) + " de " + itens.length();
    ms.setMetadata(new MediaMetadata.Builder().putString(MediaMetadata.METADATA_KEY_TITLE, t).putString(MediaMetadata.METADATA_KEY_ARTIST, s).putString(MediaMetadata.METADATA_KEY_ALBUM, q).build());
    ms.setPlaybackState(new PlaybackState.Builder().setActions(PlaybackState.ACTION_PLAY | PlaybackState.ACTION_PAUSE | PlaybackState.ACTION_PLAY_PAUSE | PlaybackState.ACTION_SKIP_TO_NEXT | PlaybackState.ACTION_SKIP_TO_PREVIOUS | PlaybackState.ACTION_STOP).setState(on ? PlaybackState.STATE_PLAYING : PlaybackState.STATE_PAUSED, PlaybackState.PLAYBACK_POSITION_UNKNOWN, 1).build());
    Notification n = new Notification.Builder(this, CANAL).setSmallIcon(R.drawable.aviso).setColor(0xFF2B66F6).setContentTitle(t).setContentText(s).setSubText(q).setOngoing(on).setShowWhen(false).setVisibility(Notification.VISIBILITY_PUBLIC)
      .setContentIntent(PendingIntent.getActivity(this, 3, new Intent(this, Tela.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK), PendingIntent.FLAG_IMMUTABLE)).setDeleteIntent(acao("para", 14))
      .addAction(bt(android.R.drawable.ic_media_previous, "Anterior", "ant", 10)).addAction(on ? bt(android.R.drawable.ic_media_pause, "Pausar", "pausa", 11) : bt(android.R.drawable.ic_media_play, "Tocar", "segue", 12)).addAction(bt(android.R.drawable.ic_media_next, "Próxima", "prox", 13))
      .setStyle(new Notification.MediaStyle().setMediaSession(ms.getSessionToken()).setShowActionsInCompactView(0, 1, 2)).build();
    try { if (Build.VERSION.SDK_INT >= 29) startForeground(2, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK); else startForeground(2, n); } catch (Exception e) { android.util.Log.w("linharty", "frente", e); getSystemService(NotificationManager.class).notify(2, n); }
  }
  @Override public void onTaskRemoved(Intent x) { para(); }
  @Override public void onDestroy() { eu = null; solta(); try { unregisterReceiver(fone); } catch (Exception e) { } if (lock.isHeld()) lock.release(); ms.release(); tts.shutdown(); super.onDestroy(); }
}
