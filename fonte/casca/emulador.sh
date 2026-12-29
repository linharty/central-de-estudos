adb logcat -G 4M; (adb logcat > log-vivo.txt &) 
adb install -r $(find apk -name app-debug.apk)
adb shell pm grant br.linharty.estudos android.permission.POST_NOTIFICATIONS
adb shell am start -W -n br.linharty.estudos/.Tela
for i in $(seq 40); do P=$(adb shell pidof br.linharty.estudos | tr -d '\r'); [ -n "$P" ] && adb shell cat /proc/net/unix | grep -q "webview_devtools_remote_$P" && break; sleep 1; done
adb forward tcp:9333 localabstract:webview_devtools_remote_$P
liga() { for i in $(seq 40); do P=$(adb shell pidof br.linharty.estudos | tr -d '\r'); [ -n "$P" ] && adb shell cat /proc/net/unix | grep -q "webview_devtools_remote_$P" && break; sleep 1; done; adb forward tcp:9333 localabstract:webview_devtools_remote_$P >/dev/null; }
toca() { for i in $(seq 12); do adb shell uiautomator dump /sdcard/u.xml >/dev/null 2>&1; B=$(adb shell cat /sdcard/u.xml | tr '>' '\n' | grep -iE "text=\"($1)\"" | grep -oE 'bounds="\[[0-9]+,[0-9]+\]\[[0-9]+,[0-9]+\]"' | head -1 | grep -oE '[0-9]+' | tr '\n' ' '); [ -n "$B" ] && { set -- "$1" $B; adb shell input tap $((($2+$4)/2)) $((($3+$5)/2)); echo "toquei em $1"; return 0; }; sleep 2; done; echo "não achei $1"; return 1; }
adb shell pm grant br.linharty.estudos android.permission.RECORD_AUDIO
node fonte/casca/abre.js 9333 som; R=$?
adb shell input keyevent KEYCODE_SLEEP; sleep 20; adb shell dumpsys power | grep -m1 "mWakefulness="; adb shell dumpsys media_session | grep -m3 "state=PlaybackState\|description="
node fonte/casca/abre.js 9333 som2 || R=1
adb shell input keyevent KEYCODE_WAKEUP; adb shell wm dismiss-keyguard; sleep 2; adb shell am start -W -n br.linharty.estudos/.Tela >/dev/null; liga
node fonte/casca/abre.js 9333 || R=1
adb exec-out screencap -p > tela-android.png
adb shell input keyevent KEYCODE_BACK; sleep 1; adb exec-out screencap -p > tela-android-2.png
adb root; sleep 3; adb wait-for-device
adb shell dumpsys alarm | grep -m2 "estudos.LEMBRETE" && echo "ok     alarme marcado" || { echo "FALHA  alarme"; R=1; }
adb shell am broadcast -n br.linharty.estudos/.Lembrete -a br.linharty.estudos.LEMBRETE; for i in $(seq 15); do adb shell dumpsys notification --noredact > notas.txt; grep -q "cartões para revisar\|Que tal uns minutos" notas.txt && break; sleep 2; done
grep -m1 "cartões para revisar\|Que tal uns minutos" notas.txt && echo "ok     aviso apareceu" || { echo "FALHA  aviso"; grep -i "linharty" notas.txt | head; adb logcat -d | grep -i "Lembrete\|BroadcastQueue.*linharty" | tail -5; R=1; }
adb shell cmd statusbar expand-notifications; sleep 2; adb exec-out screencap -p > tela-android-3.png
adb shell ls /sdcard/Download; adb logcat -d | grep -i "chromium\|AndroidRuntime\|linharty" | tail -200 > log-android.txt; [ -s log-android.txt ] || tail -300 log-vivo.txt > log-android.txt; grep -iE 'fatal|crash|lowmemory|chromium.*(error|console)' log-vivo.txt | tail -25
adb shell cmd statusbar collapse; adb shell am start -W -n br.linharty.estudos/.Tela; sleep 3; P=$(adb shell pidof br.linharty.estudos | tr -d '\r'); adb forward tcp:9333 localabstract:webview_devtools_remote_$P
node fonte/casca/abre.js 9333 google || R=1; sleep 9; adb exec-out screencap -p > tela-android-4.png; adb shell dumpsys activity activities | grep -m2 "ResumedActivity"
adb shell input keyevent KEYCODE_BACK; sleep 3; adb shell input keyevent KEYCODE_BACK; sleep 3; adb shell am start -W -n br.linharty.estudos/.Tela; node fonte/casca/abre.js 9333 volta || R=1
echo "--- motivos"; adb logcat -d -b all | grep -a -i "linharty\|com.google.android.gms" | grep -a -i "died\|kill\|fatal\|crash\|am_proc\|force stop\|replac\|dependency" | tail -25; adb logcat -d -b crash | tail -40
echo "--- programa se atualiza"
adb shell appops set br.linharty.estudos REQUEST_INSTALL_PACKAGES allow
N=$(find apk -name app-novo.apk); mkdir -p pt; split -b 20000000 -d $N pt/android-1.9.9.; H=$(sha256sum $N | cut -d' ' -f1); echo "{\"android\":{\"c\":99,\"v\":\"1.9.9\",\"tam\":$(stat -c %s $N),\"sha256\":\"$H\",\"partes\":[$(cd pt; ls android-* | sed 's/.*/"&"/' | paste -sd,)]}}" > pt/programa.json; cut -c1-200 pt/programa.json
adb shell mkdir -p /data/local/tmp/teste; adb push pt/. /data/local/tmp/teste/ >/dev/null; adb shell chmod -R 777 /data/local/tmp/teste; adb shell run-as br.linharty.estudos mkdir -p files/teste; for f in $(ls pt); do adb shell run-as br.linharty.estudos cp /data/local/tmp/teste/$f files/teste/$f; done; adb shell run-as br.linharty.estudos ls -l files/teste
adb shell am start -W -n br.linharty.estudos/.Tela >/dev/null; liga
node fonte/casca/abre.js 9333 prog || R=1; sleep 4; adb exec-out screencap -p > tela-android-5.png; toca "Update|Install|Atualizar" || R=1; sleep 25
adb shell dumpsys package br.linharty.estudos | grep -m1 versionName; adb shell cmd statusbar expand-notifications; sleep 2; adb exec-out screencap -p > tela-android-6.png; adb shell cmd statusbar collapse
adb shell am start -W -n br.linharty.estudos/.Tela >/dev/null; liga; node fonte/casca/abre.js 9333 prog2 || R=1
adb logcat -d | grep -a "W linharty\|W/linharty" | tail -12
exit $R
