#!/bin/sh
# Menyusun file yang dipasang di GitHub Pages dari folder src/:
#   index.html = kepala halaman + pustaka QR + gambar kartu member + src/app.html
#   kartu.html = halaman kartu member digital untuk HP pelanggan (src/kartu-page.html)
# Jalankan dari folder utama repo: sh src/build.sh
set -e
cd "$(dirname "$0")/.."
libs() { printf '<script>\n'; cat src/qrcode.min.js src/jsqr.min.js src/kartu-src.js; printf '</script>\n'; }
{
cat <<'H'
<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#7b1e2b">
<link rel="manifest" href="manifest.json">
<link rel="icon" type="image/png" href="logo-192.png">
<link rel="apple-touch-icon" href="logo-192.png">
<style>[hidden]{display:none!important}</style>
H
libs
printf '</head>\n<body>\n'
cat src/app.html
printf '\n</body>\n</html>\n'
} > index.html
{ sed -n '1,/<!--LIBS-->/p' src/kartu-page.html | sed '$d'; libs; sed -n '/<!--LIBS-->/,$p' src/kartu-page.html | sed '1d'; } > kartu.html
echo "index.html dan kartu.html selesai disusun"
