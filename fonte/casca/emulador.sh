adb logcat -G 4M; (adb logcat > log-vivo.txt &) 
adb install -r $(find apk -name app-debug.apk)
adb shell am start -W -n br.linharty.estudos/.Tela
for i in $(seq 40); do P=$(adb shell pidof br.linharty.estudos | tr -d '\r'); [ -n "$P" ] && adb shell cat /proc/net/unix | grep -q "webview_devtools_remote_$P" && break; sleep 1; done
adb forward tcp:9333 localabstract:webview_devtools_remote_$P
node fonte/casca/abre.js 9333; R=$?
adb exec-out screencap -p > tela-android.png
adb shell input keyevent KEYCODE_BACK; sleep 1; adb exec-out screencap -p > tela-android-2.png
adb shell ls /sdcard/Download; adb logcat -d | grep -i "chromium\|AndroidRuntime\|linharty" | tail -200 > log-android.txt; [ -s log-android.txt ] || tail -300 log-vivo.txt > log-android.txt; grep -iE 'fatal|crash|lowmemory|chromium.*(error|console)' log-vivo.txt | tail -25
exit $R
