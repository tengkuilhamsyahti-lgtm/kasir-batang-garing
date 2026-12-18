#!/bin/bash
# Uji APK Belanja BG di emulator Android (dipanggil dari .github/workflows/apk-belanja.yml).
# Memasang APK, membukanya, lalu memeriksa: halaman belanja tampil, tidak crash,
# tombol kembali & putar layar aman, dan tanpa internet muncul pesan yang jelas.
set -u
APK=${1:-BelanjaBG.apk}
PKG=id.batanggaring.belanja
OUT=hasil-uji
mkdir -p $OUT
gagal=0
cek() { if eval "$2"; then echo "LULUS: $1"; else echo "GAGAL: $1"; gagal=1; fi; }
layar() { adb exec-out screencap -p > "$OUT/$1.png"; }
teks() { adb shell uiautomator dump /sdcard/ui.xml >/dev/null 2>&1; adb shell cat /sdcard/ui.xml > "$OUT/$1.xml"; }
tunggu_teks() { # tunggu sampai teks muncul (maks $2 detik)
  for _ in $(seq 1 $(( $2 / 3 ))); do teks "$3"; grep -q "$1" "$OUT/$3.xml" && return 0; sleep 3; done; return 1; }
hidup() { adb shell pidof $PKG >/dev/null; }

adb logcat -c
cek "APK terpasang" "adb install -r '$APK' >/dev/null"
adb shell dumpsys package $PKG | grep -E "versionName|versionCode" | head -2

# WebView bawaan emulator lama (mis. Android 7: versi 53) tidak bisa diperbarui dan terlalu tua untuk halaman belanja.
# Di sana yang diuji: aplikasi menampilkan petunjuk "Perbarui Android System WebView", bukan layar kosong.
WV=$(adb shell dumpsys webviewupdate 2>/dev/null | grep -m1 -o 'Current WebView package (name, version): ([^,]*, [0-9]*' | grep -o '[0-9]*$')
[ -z "$WV" ] && WV=$(for w in com.google.android.webview com.android.webview com.android.chrome; do adb shell dumpsys package $w | grep -m1 -o 'versionName=[0-9]*' | grep -o '[0-9]*$'; done | sort -n | tail -1)
echo "Versi WebView di emulator: $WV"
if [ "${WV:-999}" -lt 80 ]; then
  adb shell monkey -p $PKG -c android.intent.category.LAUNCHER 1 >/dev/null 2>&1
  cek "WebView lama: muncul petunjuk Perbarui Android System WebView" "tunggu_teks 'Perbarui Android System WebView' 60 1-webview-lama"
  layar 1-webview-lama
  cek "Aplikasi berjalan" hidup
  adb logcat -d > $OUT/logcat.txt
  grep -A12 'FATAL EXCEPTION' $OUT/logcat.txt | head -40
  cek "Tidak ada crash di logcat" "! grep -A2 'FATAL EXCEPTION' $OUT/logcat.txt | grep -q 'Process: $PKG'"
  exit $gagal
fi

adb shell monkey -p $PKG -c android.intent.category.LAUNCHER 1 >/dev/null 2>&1
cek "Halaman belanja tampil (layar Masuk staf / masuk akun)" "tunggu_teks 'Masuk\|Belanja' 90 1-buka"
layar 1-buka
cek "Aplikasi berjalan" hidup

adb shell settings put system accelerometer_rotation 0
adb shell settings put system user_rotation 1; sleep 4; layar 2-mendatar
adb shell settings put system user_rotation 0; sleep 4
cek "Putar layar tidak crash" hidup

adb shell input keyevent KEYCODE_BACK; sleep 2
adb shell monkey -p $PKG -c android.intent.category.LAUNCHER 1 >/dev/null 2>&1
cek "Buka lagi setelah tombol kembali" "tunggu_teks 'Masuk\|Belanja' 60 3-buka-lagi"

# tanpa internet & tanpa salinan: hapus data aplikasi lalu buka dalam mode pesawat
adb shell pm clear $PKG >/dev/null
adb shell svc wifi disable; adb shell svc data disable; sleep 3
adb shell monkey -p $PKG -c android.intent.category.LAUNCHER 1 >/dev/null 2>&1
cek "Tanpa internet: pesan 'belum bisa dibuka' + tombol Coba lagi" "tunggu_teks 'Coba lagi' 45 4-offline"
layar 4-offline
adb shell svc wifi enable; adb shell svc data enable; sleep 6
adb shell input tap $(python3 - "$OUT/4-offline.xml" <<'PY'
import re,sys
x=open(sys.argv[1],encoding='utf-8',errors='ignore').read()
m=re.search(r'text="Coba lagi"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"',x) or re.search(r'bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"[^>]*text="Coba lagi"',x)
a=list(map(int,m.groups())) if m else [0,0,0,0]
print((a[0]+a[2])//2,(a[1]+a[3])//2)
PY
)
cek "Internet kembali: Coba lagi membuka halaman belanja" "tunggu_teks 'Masuk staf\|Belanja Batang\|Masuk' 60 5-online-lagi"
layar 5-online-lagi

adb logcat -d > $OUT/logcat.txt
grep -A12 'FATAL EXCEPTION' $OUT/logcat.txt | head -40
cek "Tidak ada crash di logcat" "! grep -A2 'FATAL EXCEPTION' $OUT/logcat.txt | grep -q 'Process: $PKG'"
exit $gagal
