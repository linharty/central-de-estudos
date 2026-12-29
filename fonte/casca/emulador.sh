adb logcat -G 4M; (adb logcat > log-vivo.txt &) 
adb install -r $(find apk -name app-debug.apk)
adb shell pm grant br.linharty.estudos android.permission.POST_NOTIFICATIONS
adb shell am start -W -n br.linharty.estudos/.Tela
for i in $(seq 40); do P=$(adb shell pidof br.linharty.estudos | tr -d '\r'); [ -n "$P" ] && adb shell cat /proc/net/unix | grep -q "webview_devtools_remote_$P" && break; sleep 1; done
adb forward tcp:9333 localabstract:webview_devtools_remote_$P
node fonte/casca/abre.js 9333; R=$?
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
exit $R
