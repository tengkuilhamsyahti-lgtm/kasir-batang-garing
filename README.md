# Kasir Batang Garing Coffee

Aplikasi kasir berbasis web (PWA). Jalan di tablet Android, PC/laptop, atau HP lewat Chrome/Edge, bisa dipasang ke layar utama seperti aplikasi biasa, dan tetap jalan saat internet mati (transaksi dikirim ke spreadsheet begitu online lagi).

## Isi folder

| File | Fungsi |
|---|---|
| `index.html` | Aplikasi kasir (satu file) |
| `manifest.json`, `sw.js`, `icon.svg` | Supaya bisa dipasang sebagai aplikasi dan jalan offline |
| `apps-script/Code.gs` | Kode untuk Google Spreadsheet: rekap otomatis + dashboard pemilik |
| `src/app.html` | Sumber tampilan (dipakai untuk membangun `index.html` lewat `sh src/build.sh`) |
| `kartu.html` | Kartu member digital untuk HP pelanggan |
| `logo-kartu.svg` | Logo versi vektor (tajam di ukuran berapa pun), dipakai di kartu member |

## Fitur

1. **Mudah dipakai**: ketuk menu, atur jumlah, Bayar. Tombol uang cepat (uang pas, 50 rb, 100 rb), kembalian langsung muncul.
2. **Printer thermal**: sambung USB atau Bluetooth (ESC/POS, 58 mm/80 mm) dari tab Atur. Tanpa printer tersambung, struk dicetak lewat dialog cetak browser.
3. **Edit menu**: tab Menu, tambah/ubah/hapus, tandai habis dengan satu ketukan.
4. **Tampilan modern**: mode terang/gelap otomatis, cocok di tablet dan HP.
5. **Pantau jarak jauh**: pemilik membuka aplikasi Monitor di HP (omzet hari ini, menu terlaris, transaksi terakhir), diperbarui **real time** dalam hitungan detik.
6. **Spreadsheet**: setiap transaksi masuk ke sheet `Transaksi` dan `Detail Item`, dengan rekap `Rekap Harian` dan `Rekap Menu`.

## Login kasir & shift

- **Pertama kali dibuka:** buat akun pemilik (nama + PIN 6 angka). Aplikasi lalu menampilkan **kode pemulihan** satu kali. Catat kode itu; hanya kode itu yang bisa mengatur ulang PIN pemilik kalau lupa.
- **Tambah kasir:** Atur → Pengguna & keamanan → **+ Tambah kasir**. Setiap kasir punya PIN 6 angka sendiri.
- **Login pemilik = PIN + kata sandi:** akun pemilik punya pengaman kedua. Setelah PIN benar, pemilik wajib mengetik **kata sandi pemilik** (min. 8 karakter, berisi huruf dan angka); kasir tetap cukup PIN. Pemilik lama yang belum punya kata sandi diminta membuatnya saat masuk pertama kali setelah update. Ganti di **Atur → Pengguna & keamanan → Ganti kata sandi**. Salah 5x terkunci sementara, sama seperti PIN. Lupa? **Lupa PIN / kata sandi pemilik** di layar masuk memakai kode pemulihan (PIN diatur ulang, kata sandi dibuat baru).
- **Kode pemulihan lupa dicatat?** (1) Selama masih bisa masuk sebagai pemilik: **Atur → Pengguna & keamanan → 🔑 Buat kode pemulihan baru** (konfirmasi kata sandi pemilik). Kode lama langsung tidak berlaku; kode baru tampil sekali dan bisa dikirim ke WhatsApp pribadi pemilik. (2) Sudah terkunci: di layar *Lupa PIN / kata sandi pemilik* pilih **Pakai akun cloud**, lalu masuk dengan email + kata sandi akun cloud yang tersambung di tablet itu (dicek ke Supabase, perlu internet) untuk mengatur ulang PIN pemilik. (3) Ada pemilik lain: dia bisa mengganti PIN/kata sandi akun Anda di Atur → Pengguna & keamanan.
- **Ubah nama akun:** Atur → Pengguna & keamanan → **Ubah nama** di baris pemilik atau kasir. Transaksi dan struk lama tetap memakai nama lama; shift yang sedang berjalan dan catatan konsumsi ikut berganti.
- **Printer untuk semua akun:** pemilik dan kasir bisa menyambung, mengganti, menguji, dan memutus printer lewat tombol **Sambung printer / Printer siap** di layar Kasir. Pengaturan kertas tetap di Atur (khusus pemilik).
- **Printer Bluetooth tersambung ulang otomatis:** kalau printer tertidur atau sinyal putus, aplikasi mencoba menyambung lagi (beberapa kali), juga saat aplikasi dibuka kembali dan sebelum mencetak. Setelah aplikasi ditutup penuh, Chrome di sebagian tablet tetap meminta printer dipilih ulang.
- **Mulai shift:** kasir memilih namanya, mengetik PIN 6 angka di tombol angka (langsung masuk begitu angka ke-6 diketik), lalu mengisi modal awal di laci. Pembayaran hanya bisa diterima saat ada shift terbuka. Nama kasir tercetak di struk.
- **Tutup shift:** ketuk nama di pojok kiri bawah → **Tutup shift**. Kasir menghitung uang di laci tanpa melihat angka sistem, lalu aplikasi menampilkan selisih kas dan bisa mencetak rekap shift.
- **Pesan untuk pegawai:** saat kasir membuka shift muncul pemberitahuan tanggung jawab (semua transaksi di shift ini tanggung jawab pegawai, hindari kecerobohan, selamat bekerja) yang harus ditutup dengan *Saya mengerti*. Saat tutup shift, kasir wajib mencentang pernyataan sudah menghitung dengan teliti dan bertanggung jawab. Kedua pesan bisa diubah atau dimatikan pemilik di **Atur → Pesan untuk pegawai**; tidak muncul untuk akun pemilik.
- **Hak akses:** kasir hanya bisa membuka Kasir dan Laporan. Menu, Pengaturan, dan Riwayat shift hanya untuk pemilik.
- **PIN 6 angka:** akun yang dibuat sebelum aturan PIN tetap bisa masuk dengan password lamanya (tombol *Pakai keyboard* bila berisi huruf), lalu langsung diminta membuat PIN 6 angka.
- **Kunci otomatis:** layar terkunci setelah tidak dipakai (default 5 menit, bisa diatur). Salah PIN 5 kali membuat login terkunci 1 menit.
- Rekap shift ikut dikirim ke sheet `Shift` di spreadsheet dan tampil di dashboard pemilik. Kalau Apps Script sudah terpasang sebelumnya, tempel ulang `apps-script/Code.gs` lalu **Deploy → Manage deployments → Edit → New version**.
- PIN disimpan sebagai hash (PBKDF2) di tablet, bukan teks asli. Ini pengaman akses kasir, bukan enkripsi data: orang yang menguasai tablet dan paham teknis tetap bisa membaca data browser.

## Meja & pesanan belum dibayar

- **Pilih meja:** setiap pesanan memakai meja (atau *Bawa pulang*). Ketuk tombol **Pilih meja** di atas daftar pesanan; aplikasi juga memintanya otomatis saat Simpan atau Bayar. Nama pemesan boleh diisi. Jumlah meja diatur di Atur → Toko → **Jumlah meja** (default 12).
- **Simpan (bayar nanti):** tombol **Simpan** menyimpan pesanan tanpa dibayar. Pesanan muncul di tombol **Belum bayar** (merah, dengan jumlahnya) di layar kasir, ditandai **BELUM BAYAR**, dan mejanya tampil merah di pilihan meja.
- **Tambah pesanan:** pilih meja yang merah untuk menambahkan menu ke tagihan meja itu, atau buka dari daftar Belum bayar → **Buka / tambah**, lalu **Simpan ubahan**.
- **Bayar:** dari daftar Belum bayar → **Bayar**. Setelah dibayar, tanda BELUM BAYAR hilang dan pesanan keluar dari daftar. Nomor meja dan nama pemesan tercetak di struk.
- **Split bill (satu meja bayar sendiri-sendiri):** dari daftar Belum bayar → **Split bill**. Ada dua cara:
  - **Per menu:** pilih menu (dan jumlahnya) milik satu orang, lalu **Bayar bagian ini**. Pembayaran memakai layar Bayar biasa (Tunai, QRIS, Transfer, atau saldo member). Setiap orang dapat struk sendiri bertanda *Split bill · bagian N*; menu yang sudah dibayar keluar dari pesanan, sisanya tetap di Belum bayar sampai lunas. Kartu pesanan menampilkan berapa bagian yang sudah dibayar.
  - **Bagi rata:** pilih jumlah orang (2 sampai 20). Total dibagi rata, dibulatkan ke Rp100 (sisa pembulatan masuk ke orang terakhir). Tiap orang memilih Tunai, QRIS, atau Transfer dan uang tunai yang diterima, lalu **Selesaikan**. Hasilnya satu struk dengan rincian bayar per orang (*Org 1 Tunai, Org 2 QRIS, …*) dan total kembalian. Laporan menu, stok, dan kas laci tetap terhitung benar.
- **Cetak tagihan:** mencetak tagihan sementara untuk diantar ke meja. **Batalkan** hanya bisa dilakukan pemilik.
- Saat tutup shift, aplikasi mengingatkan kalau masih ada pesanan belum dibayar dan menyebutkannya di laporan WhatsApp.

## Indikator internet

- Di bagian atas layar Kasir selalu ada tanda **Online** (hijau) atau **Offline** (merah). Aplikasi mengecek internet sungguhan tiap 30 detik, jadi WiFi yang tersambung tapi tanpa internet tetap terbaca Offline.
- Kalau ada transaksi yang belum terkirim ke spreadsheet, jumlahnya ikut tampil (mis. *Online · 3 belum terkirim*). Ketuk tandanya untuk mengirim sekarang. Saat offline kasir tetap jalan; data dikirim otomatis begitu online lagi.

## Member Gold & Platinum

- **Daftar member** (pemilik): tab **Member → + Tambah member**. Isi nama, no WhatsApp, dan level (Gold atau Platinum). Setiap member mendapat kode kartu acak, mis. `BG-7K3P-9QXM`, yang juga tercetak sebagai QR.
- **Diskon:** Gold 5% dan Platinum 10% (bisa diubah di halaman Member). Diskon dihitung dari harga menu sebelum pajak, tercetak di struk, dan ikut ke laporan, refund, dan spreadsheet (kolom *Diskon member*, *Member*, *Level member*, *Kode kartu*; tempel ulang `apps-script/Code.gs` lalu deploy versi baru).
- **Di kasir:** ketuk **+ Member** di atas daftar pesanan, lalu scan QR pakai kamera tablet, atau ketik kode / nama / no HP. Alat scan USB/Bluetooth bisa langsung dipakai di layar Kasir tanpa membuka apa pun. Member juga ikut tersimpan di pesanan *Belum bayar*.
- **Kartu fisik:** tombol **Kartu** di baris member → *Simpan gambar untuk percetakan* (depan dan belakang, 85,6 × 54 mm, 300 dpi, siap dibawa ke percetakan kartu PVC) atau *Cetak kartu* (ukuran asli di kertas A4, gunting lalu laminasi).
- **Kartu digital:** *Kirim lewat WhatsApp* mengirim tautan `kartu.html` ke pelanggan. Pelanggan membukanya di HP, menekan *Tampilkan QR untuk kasir*, dan bisa menambahkannya ke layar utama. Semua isi kartu ada di tautan itu, tanpa server; kartu palsu tidak berguna karena kasir hanya menerima kode yang terdaftar.
- **Deposit (saldo) member:** tombol **Deposit** di daftar member, atau **Isi deposit** di kotak Member saat di layar Kasir. Isi lewat Tunai, QRIS, atau Transfer; bukti isi deposit bisa dicetak. Saat bayar, pilih metode **Saldo** (muncul kalau ada member di pesanan); sisa saldo tercetak di struk. Refund transaksi yang dibayar dengan saldo bisa dikembalikan ke saldo. Pemilik bisa **Tarik saldo** (mengembalikan uang ke pelanggan).
- **Top up (isi ulang) minimal per level:** Gold **Rp100.000**, Platinum **Rp200.000**, Istimewa **Rp10.000** (bawaan, bisa diubah pemilik di *Aturan member*). Form *Isi deposit* menampilkan batasnya, tombol nominal cepat menyesuaikan, dan nominal di bawah batas ditolak. Deposit awal saat daftar tidak berubah.
- **Level dari deposit** (bawaan, bisa dimatikan di halaman Member): daftar member wajib isi deposit awal, minimal Rp200.000 untuk Gold dan Rp500.000 untuk Platinum. Level hanya ditentukan dari deposit awal; isi ulang berikutnya tidak mengubah level (pemilik tetap bisa mengubahnya lewat *Ubah*).
- **Kas & laporan:** deposit bukan omzet. Deposit tunai masuk hitungan *Seharusnya di laci*; struk tutup shift dan laporan WhatsApp menampilkan bagian *Deposit member*. Omzet tercatat saat saldo dipakai membayar (metode *Saldo member*). Spreadsheet mendapat sheet `Deposit`.
- Kasir juga bisa membuka halaman Member untuk mendaftarkan member dan mengisi deposit; mengubah data, aturan diskon/deposit, dan menarik saldo hanya untuk pemilik.
- **WhatsApp:** no WhatsApp wajib saat daftar member. Kartu dikirim ke WhatsApp pelanggan sebagai **gambar PNG** (sisi depan & belakang dalam satu gambar, QR tajam) lewat tombol *Kirim kartu (gambar PNG)*; tautan kartu digital tetap bisa disalin. Setiap struk (member atau bukan) punya kotak **Kirim ke WhatsApp**: nomor member terisi otomatis, untuk pelanggan biasa ketik nomornya. Bukti isi deposit juga bisa dikirim ke WhatsApp. Pengaturan struk digital ada di halaman **Atur → Struk digital WhatsApp** karena berlaku untuk semua pelanggan: pesan terima kasih di bawah struk, dan pilihan *kirim struk otomatis setelah bayar* kalau nomor pelanggan sudah diketahui (WhatsApp terbuka, kasir tinggal ketuk Kirim).
- **Foto bukti deposit:** saat daftar member dengan deposit awal atau saat isi deposit, kasir bisa memotret bukti (transfer/QRIS/uang tunai). Foto **disimpan di tablet** (tidak ikut sinkron cloud supaya data tetap ringan; di aplikasi Android juga disalin ke folder **Download**) dan bisa dikirim ke WhatsApp owner lewat *Kabari owner*. Lihat lagi kapan saja di **Member → Deposit → 📷**, lengkap dengan tombol kirim ulang ke owner.
- **Struk digital berupa gambar (JPEG):** tombol **Kirim struk (gambar)** di struk menggambar struk (logo hitam-putih tajam, item, total, member, sisa saldo) menjadi JPEG beresolusi tinggi. Kertas struk diletakkan di tengah latar abu muda dengan rasio mendekati 4:5, jadi di chat WhatsApp tampil utuh dan kecil, lalu tajam saat diketuk untuk diperbesar. Tidak ada lagi tulisan "Struk digital" di gambar. Di aplikasi Android, WhatsApp Business (atau WhatsApp biasa) langsung terbuka di chat nomor pelanggan dengan gambar terlampir; kasir tinggal ketuk Kirim. Kalau WhatsApp tidak membuka chat nomor itu, pilih kontaknya sendiri. Di browser, gambar dikirim lewat menu Bagikan. Tombol **Teks** tetap mengirim struk teks seperti sebelumnya, dan kiriman otomatis ke member juga memakai gambar di aplikasi Android. Fitur gambar butuh APK versi terbaru. **Info sisa saldo** (Deposit → Cetak sisa saldo) dan **bukti isi deposit / tarik saldo** juga dikirim sebagai gambar dengan gaya kertas yang sama (tombol **Kirim struk (gambar)**, tombol **Teks** tetap ada).
- **Peringatan cadangan wajib setiap 3 hari:** kalau sudah 3 hari sejak cadangan terakhir di tablet ini, siapa pun yang sedang masuk (kasir atau pemilik) melihat peringatan **💾 Wajib cadangkan data** yang tidak bisa ditutup sebelum cadangan tersimpan. Tombol *Cadangkan sekarang* menyimpan file cadangan lengkap ke tablet (folder Download). Waktu, nama, dan batas cadangan berikutnya tampil di *Atur → Data*. Tombol *Simpan cadangan lengkap* juga mengatur ulang hitungan 3 hari.
- **Pengaman struk (anti palsu):** setiap transaksi mendapat **kode keaslian** 8 karakter (mis. `GTQR-ZDZH`) yang dihitung dari kunci rahasia toko + no struk + total + waktu, disimpan di transaksi (ikut sinkron cloud), dan tercetak di bawah struk (cetak, teks, dan gambar). Struk gambar WhatsApp juga punya watermark diagonal "BATANG GARING · no struk · ASLI", logo samar di tengah, pola garis guilloche, mikroteks di tepi, dan **QR keaslian**. Cek lewat tombol **Cek struk** di atas layar Kasir atau **Laporan → Cek keaslian struk**: ketik **nomor struk** dan **kode keaslian** di bawah struk (kode otomatis diberi tanda hubung). Karena QR di struk sekarang untuk ulasan Google, pemindaian QR hanya tersisa sebagai pilihan kecil untuk struk lama yang masih ber-QR keaslian. Hasilnya ✅ ASLI (beserta detail transaksi), atau ❌ bila nomor tidak ada, kode tidak cocok, atau total diubah.
- **Kamera pindai (struk & member):** pembaca QR sudah tertanam di aplikasi (jsQR), jadi kamera berfungsi juga di APK Android/tablet yang tidak punya pembaca bawaan. Garis pindai bergerak saat mencari; begitu QR terbaca bingkai berubah hijau "✓ QR terbaca", tablet berbunyi dan bergetar, lalu hasil langsung tampil. QR yang bukan struk/kartu ditandai merah.
- **Struk cetak:** bawaannya teks biasa seperti semula (huruf printer besar, logo, kode keaslian), ditambah **QR keaslian** di bagian bawah (sama dengan QR struk digital, bisa dipindai lewat tombol Pindai struk). Di **Atur → Model struk cetak** bisa dipilih *Gambar modern* (header blok hitam, watermark titik, garis keamanan + mikroteks, QR keaslian), dengan huruf yang lebih kecil.
- **Member bersaldo langsung bayar pakai saldo:** kalau member sudah dipasang di pesanan dan saldonya cukup, tombol **Bayar** tidak lagi menampilkan pilihan metode bayar: saldo langsung dipotong lalu muncul pilihan struk fisik / digital. Kalau verifikasi 4 angka WA aktif (Member → Aturan → Verifikasi bayar pakai saldo), hanya kolom itu yang tampil. Tombol **Bayar cara lain** tetap ada bila member ingin bayar tunai/QRIS. Saldo kurang → layar metode bayar biasa (saldo + sisa). Bisa dimatikan di aturan member: *Member bersaldo menekan Bayar*.
- **Pilihan struk setelah Bayar:** begitu pembayaran selesai muncul dua tombol besar, **Cetak struk fisik** dan **Kirim struk digital** (gambar ke WhatsApp). Kirim digital langsung terkirim kalau no WhatsApp pelanggan/member sudah ada; kalau belum, kolom nomor terbuka untuk diisi. Bisa dipakai keduanya. Atur di **Atur → Printer → Setelah kasir menekan Bayar** (tampilkan pilihan / langsung cetak / tidak apa-apa).
- **Kabari owner (member baru & isi deposit):** saat daftar member atau isi deposit lewat **Transfer/QRIS**, kasir bisa melampirkan **foto bukti transfer**. Setelah disimpan, tombol **Kabari owner** mengirim ringkasan (nama, no WA, level, deposit, saldo, kasir, waktu) ke nomor WhatsApp owner di *Atur → Laporan shift ke WhatsApp*, dengan foto bukti terlampir (di aplikasi Android langsung ke chat owner). Kode kartu disamarkan. Foto bukti hanya dikirim, tidak disimpan di tablet.
- **Member Istimewa** (kartu merah): level member ketiga untuk pelanggan khusus, diperlakukan seperti member lain (kartu fisik & digital, QR, deposit/saldo, struk WhatsApp). Pendaftarannya **perlu izin owner**: kasir mencentang *Member Istimewa* lalu pemilik memasukkan PIN (kalau pemilik sendiri yang mendaftarkan, izin otomatis). Deposit awal minimal **Rp20.000**, top up berikutnya minimal **Rp10.000**. Manfaatnya bukan diskon persen: **1 item** menu dengan harga normal maks **Rp20.000** dibayar **Rp10.000**; menu di atas itu ditolak. Struknya hanya boleh berisi 1 item itu (pesanan lain dibuat di **struk baru**), dan tiap member hanya bisa dipakai **1× per hari**. Semua angka bisa diubah pemilik di *Aturan member*. Pemakaian tercatat di struk, **Laporan → Pemakaian Member Istimewa**, struk/rekap tutup shift, dan laporan tutup shift ke WhatsApp owner.
- **Halaman Pelanggan (menu samping) — kontak WhatsApp untuk broadcast:** daftar ini sekarang punya menu sendiri **Pelanggan** di panel samping, dengan tombol **💬 Chat** di tiap baris untuk langsung membuka WhatsApp ke pelanggan itu. setiap nomor yang dikirimi struk digital tersimpan otomatis (nama pemesan bila diisi, jumlah struk, total belanja, tanggal terakhir), digabung dengan member aktif. Lihat di halaman **Member → Kontak WhatsApp pelanggan**. Pemilik bisa **Simpan kontak (.vcf)** untuk dimasukkan ke Kontak tablet/HP lalu dibuat *daftar siaran* di WhatsApp Business, atau **Simpan daftar (CSV)** untuk spreadsheet. Nomor dari transaksi lama yang pernah dikirimi struk ikut dimasukkan. Kontak ikut cadangan lengkap dan sinkron cloud. Catatan WhatsApp: pesan siaran hanya sampai ke pelanggan yang juga menyimpan nomor toko.
- **Halaman & tanda terkirim di daftar kontak:** daftar nomor di halaman **Pelanggan** tampil **10 nomor per halaman** dengan tombol **‹ Sebelumnya / Berikutnya ›** (mencari atau menyaring kembali ke halaman 1). Kolom **Pesan** menandai nomor yang sudah dikirimi pesan WhatsApp dengan **✓ Terkirim** + tanggal terakhir (dari antrean promo/ajakan/event, pesan otomatis, 💬 Chat, Chat member, dan Ajak datang); yang belum bertanda **Belum**. Di atas tabel ada jumlah nomor yang sudah dikirimi dan pilihan saring *Semua nomor / Belum dikirimi pesan / Sudah dikirimi pesan*. Struk digital tidak dihitung sebagai pesan.
- **Email member (opsional):** form member punya isian email yang boleh dikosongkan; bila diisi, formatnya dicek, tampil di daftar member dan ikut di pesan *Kabari owner*.
- **Daftar member pilih kartu Gold/Platinum:** saat aturan *level dari deposit* aktif, form *Member baru* tidak lagi meminta angka deposit. Kasir mengetuk gambar kartu **Gold** (bayar deposit awal Rp200.000), **Platinum** (Rp500.000), atau kartu merah **Istimewa** (deposit min. Rp20.000, isian nominal dan PIN owner muncul setelah dipilih); nominal Gold/Platinum mengikuti aturan member.
- **Wajib kabari owner:** setiap member baru yang didaftarkan kasir harus dikabarkan ke WhatsApp owner. Di jendela kartu, tombol *Tutup* terkunci sampai **Kabari owner** ditekan. Kalau nomor owner belum diatur, member ditandai **📣 Belum dikabari ke owner** di daftar member dan bisa dikirim dari situ nanti. Pendaftaran oleh pemilik sendiri tidak perlu kabar.
- **Tambah / hapus member manual (pemilik):** tombol **+ Tambah manual** di halaman Member mendaftarkan member tanpa aturan deposit awal, dengan level bebas (termasuk Istimewa, tanpa PIN karena pemiliknya sendiri) dan tanpa perlu buka shift selama tidak ada deposit. Untuk menghapus, buka **Ubah → Hapus member** lalu ketuk sekali lagi untuk memastikan. Member yang masih punya saldo juga bisa langsung dihapus: tombol berubah menjadi **Hapus & hanguskan Rp…** dengan peringatan, lalu sisa saldo dicatat sebagai *Saldo hangus (member dihapus)* di riwayat deposit dan rekap shift (tidak memengaruhi kas). Riwayat transaksi lama tetap tersimpan.
- **Indikator kunjungan:** kolom **Terakhir datang** di daftar member memakai lampu warna: 🟢 datang dalam 14 hari, 🟡 14–30 hari, 🔴 lebih dari 30 hari tidak datang (*Lama tidak datang*). Dihitung dari transaksi terakhir member (atau tanggal daftar kalau belum pernah belanja). Di atas tabel muncul ringkasan jumlah member yang lama tidak datang dan berapa yang masih punya saldo; pilih filter **🔴 Lama tidak datang** (urut dari saldo terbesar). Tombol **Ajak datang** (kasir maupun pemilik) membuka WhatsApp member dengan pesan ajakan, termasuk sisa saldo deposit bila ada. Tanggal pengingat terakhir tercatat (*Diingatkan N hari lalu*) agar tidak dikirimi berulang.
- **Kirim pesan promo, ajakan & event (WhatsApp):** di halaman **Pelanggan** ada dua kartu terpisah. **👑 Pesan untuk member** bisa memuat kode `{saldo}` (sisa saldo deposit), `{level}`, `{diskon}`; penerima bisa dipilih: semua member, lama tidak datang, masih punya saldo, atau per level. **🧾 Pesan untuk pelanggan umum** untuk nomor dari struk digital yang bukan member, tanpa saldo (kode `{saldo}` ditolak). Pilih template Promo/Ajakan/Event, ubah isinya (`{nama}` dan `{toko}` terisi otomatis), lalu **Mulai kirim**: aplikasi membuka WhatsApp Business satu per satu dengan pesan siap kirim; kasir tinggal ketuk Kirim lalu kembali untuk penerima berikutnya. Antrean bisa dihentikan dan dilanjutkan nanti. Tombol **Tidak mau dikirimi promo** mengecualikan nomor itu (pemilik bisa membukanya lagi).
- **Gambar di pesan promo & pesan otomatis:** di form *Tulis pesan* dan *⚙️ Pesan otomatis* ada tombol **🖼️ Pilih gambar (opsional)** untuk poster promo/event. Gambar dikecilkan (maks 1280 px) dan disimpan di tablet. Saat antrean dikirim, di aplikasi Android gambar + teks langsung terbuka di chat WhatsApp penerima (kasir tinggal tekan Kirim); di browser lewat menu Bagikan. Gambar terakhir diingat untuk pengiriman berikutnya dan bisa dihapus kapan saja.
- **Tombol 💬 Chat di daftar member:** membuka pesan WhatsApp siap kirim untuk member itu, sudah berisi nama dan sisa saldo depositnya. Ada pilihan isi *Saldo*, *Promo*, atau *Ajakan*, teks bisa diubah, dan bisa ditambah gambar.
- **Pesan otomatis** (pemilik mengatur lewat ⚙️ di tiap kartu): member punya *ucapan ulang tahun* dan *lama tidak datang* (dengan sisa saldo); pelanggan umum punya *lama tidak belanja* (tanpa saldo). Setiap hari kartu menampilkan "🔔 N pesan otomatis siap dikirim hari ini"; penerima yang sama tidak dikirimi ulang sebelum jedanya lewat, dan dilewati bila 7 hari terakhir sudah menerima promo. Pengiriman memakai WhatsApp di tablet (gratis, tanpa gateway tidak resmi yang berisiko memblokir nomor). Kirim otomatis tanpa ketuk butuh WhatsApp Business API resmi Meta (berbayar per pesan).
- **Kartu hilang:** buka *Ubah* → *Ganti kartu (kode baru)*; kode lama langsung tidak berlaku. Matikan *Member aktif* untuk menghentikan keanggotaan tanpa menghapus riwayat belanjanya.
- File sumber: `src/app.html`, `src/kartu-src.js` (gambar kartu), `src/kartu-page.html` (halaman kartu digital), `src/qrcode.min.js` (pustaka QR, MIT). Susun ulang `index.html` dan `kartu.html` dengan `sh src/build.sh`.

**Tambahan (Desember 2026):**
- Bayar campuran: kalau saldo kurang, saldo dipakai habis lalu sisanya Tunai/QRIS/Transfer (struk dan setoran shift memisahkan keduanya).
- Bayar pakai saldo wajib verifikasi 4 angka terakhir no WhatsApp member (bisa diubah pemilik di aturan member). Di layar bayar, kasir bisa menekan **👁 Lihat** untuk melihat no WA member (disamarkan secara bawaan), mencocokkan dengan yang disebut pelanggan, lalu menekan **✓ Cocok**.
- Promo ulang tahun: isi tanggal lahir member; di bulan ulang tahunnya diskon ekstra (default 10%) otomatis sekali dalam tahun itu.
- Ketentuan saldo: tanpa batas waktu, hanya untuk belanja, tidak dapat diuangkan (tercetak di kartu, kartu digital, dan struk deposit).
- Struk "Info saldo deposit" dan tombol "Pindai kartu" di halaman Member.

## Konsumsi owner & pegawai

- **Halaman Konsumsi staf:** ketuk **Konsumsi staf** (di atas daftar pesanan). Halaman ini menampilkan menu yang **boleh untuk staf**; ketuk menu untuk menambah, pilih untuk siapa (nama terdaftar atau *Lainnya*), isi keterangan bila perlu, lalu **Catat konsumsi**. Menu yang sudah ada di pesanan ikut terbawa. Di bawahnya tampil konsumsi orang itu hari ini.
- **Menu boleh / tidak boleh untuk staf:** pemilik mengatur lewat **⚙️ Atur menu staf** di halaman itu (sakelar per menu, atau *Semua boleh / Semua tidak boleh*). Menu baru otomatis *boleh*. Kasir tidak bisa memilih menu yang *tidak untuk staf*; pemilik masih bisa (ditandai).
- **Struk:** tidak ada yang tercetak otomatis. Setelah dicatat muncul layar **Konsumsi dicatat** dengan tombol **Struk barista**, **Struk dapur**, dan **Bukti konsumsi** (menu, nilai harga jual, *TIDAK DIBAYAR*, kolom tanda tangan); kasir mengetuk yang perlu dicetak.
- Konsumsi **tidak masuk omzet** dan tidak mengubah uang laci, tetapi stok bahan tetap berkurang dan HPP-nya dihitung.
- **Rekap per orang:** tab Laporan → *Konsumsi owner & pegawai*, bisa dilihat hari ini, 7 hari terakhir, bulan ini, atau bulan lalu. Tombol **Rincian** menampilkan setiap konsumsi orang itu.
- Rekap tutup shift (cetak dan WhatsApp) memuat konsumsi per orang. Spreadsheet mendapat sheet `Konsumsi`, dan dashboard pemilik menampilkan konsumsi staf hari ini.

## Kalkulator HPP (khusus pemilik)

- **Letak:** tombol **HPP** di panel samping, hanya tampil di akun pemilik. Memakai menu, resep, dan harga bahan yang sudah ada.
- **Pilihan Minuman / Makanan** (dan *Barang jadi* untuk es krim atau botol): menyaring daftar menu, dan menu percobaan baru mengikuti jenis yang dipilih. Jenis diambil dari *Dicetak di struk* (barista atau dapur).
- **Hitung menu:** HPP penuh per porsi = bahan (÷ % terpakai) + bumbu kecil + susut + kemasan + gaji barista/chef (per menit) + gaji kasir, admin, medsos (per porsi) + overhead produksi. Ada saran harga jual, laba lewat GoFood/GrabFood/ShopeeFood/QRIS, dan *Coba menu baru* tanpa memengaruhi menu kasir. Harga di menu baru berubah setelah tombol *Pakai* diketuk dua kali.
- **Semua menu:** biaya bahan, laba, dan kelompok tiap menu (menu engineering), perkiraan laba sebulan, serta titik impas dari penjualan 30 hari terakhir.
- **Biaya & target:** gaji tiap jabatan (Minuman, Makanan, atau Keduanya; yang *Keduanya* dibagi, tidak dobel), porsi normal, biaya bulanan, alat, target, dan potongan aplikasi. Isian awal diambil dari *biaya tetap* laporan bulanan bila ada.
- **Bahan olahan:** resep sekali bikin untuk sirup, saus, atau bumbu dasar (disimpan di bahan itu sendiri sebagai `olah`). Biaya per satuan mengikuti harga bahan mentah. *Catat produksi* mengurangi stok bahan mentah dan menambah stok bahan olahan (riwayat berjenis `Produksi`), dan ditolak kalau bahan mentahnya kurang.
- **Pantau biaya:** pemakaian bahan menurut resep dibanding pemakaian nyata (rusak + selisih hitung stok) 30 hari terakhir, dan harga beli yang berubah 5% atau lebih.
- **Unduh Excel (CSV)** ada di tab *Semua menu*.
- HPP di halaman Menu, Laporan, dan tutup shift tetap memakai cara lama (hanya bahan di resep), jadi angkanya lebih kecil.
- Setelan disimpan di perangkat (`bgcafe.hpp`), ikut cadangan lengkap, dan tidak dikirim ke cloud karena memuat data gaji.

## Stok bahan & HPP

- **Tambah bahan** (pemilik): tab **Stok → + Tambah bahan**. Isi nama, satuan (gram, ml, pcs), harga beli per kemasan dan isi kemasannya (misalnya Rp180.000 untuk 1000 gram), stok sekarang, dan batas stok menipis. Harga per satuan dihitung otomatis.
- **Resep menu:** tab **Menu → Ubah**, bagian *Resep per porsi*. Contoh Es Kopi Susu: Biji kopi 18 gram, Susu UHT 150 ml, Cup plastik 1 pcs. HPP dan margin per porsi langsung muncul, dan daftar menu menampilkan kolom HPP dan Margin.
- **Stok keluar otomatis:** setiap menu terjual, stok bahannya dipotong sesuai resep. Kartu menu di layar kasir menampilkan sisa porsi, dan aplikasi memberi tahu saat ada bahan yang menipis.
- **Belanja langsung menambah stok:** saat mencatat belanja (halaman **Belanja** di HP, atau *Catat pengeluaran* di tablet), pilih bahannya di kolom **📦 Masuk ke stok bahan?** (terpilih otomatis kalau nama barang mirip nama bahan) lalu isi **jumlah kemasan**. Satu kali catat = masuk laporan pengeluaran + stok bertambah. Belanja dari HP masuk ke stok begitu tablet kasir sinkron (riwayat stok: *Masuk · Belanja HP*). Belanja yang dihapus otomatis menarik lagi stoknya (*Batal belanja*).
- **Stok masuk:** tab Stok → **Stok masuk** (atau tombol Masuk di baris bahan). Isi jumlah kemasan atau jumlah satuan. Harga per satuan diperbarui dengan rata-rata. Pilih apakah ikut dicatat sebagai belanja (dari laci / uang lain) atau tidak (sudah dicatat di halaman Belanja), supaya pengeluaran tidak hilang dan tidak dobel.
- **Kemasan utuh vs terbuka (gudang vs sedang dipakai):** stok tetap satu angka per bahan (gram/ml/pcs), tetapi untuk bahan yang punya *isi per kemasan* aplikasi menampilkan pecahannya, mis. *Susu UHT 2.900 ml = 2 kemasan utuh · 900 ml terbuka (±90%)*. Rumusnya: **terbuka = stok − kemasan utuh × isi kemasan**. Belanja menambah kemasan utuh; penjualan memotong dari yang terbuka; kalau yang terbuka habis, satu kemasan utuh otomatis dianggap dibuka. Tidak ada tombol "buka kemasan" yang harus diingat. Monitor pemilik menampilkan jumlah kemasan utuh di daftar stok menipis, dan laporan tutup shift ikut menyebutkannya.
- **Lalu lintas & pola pemakaian:** di tab Stok ada tabel *📈 Lalu lintas & pola pemakaian* (28 hari terakhir) yang dipelajari dari riwayat masuk/keluar: total masuk, total keluar (terjual + konsumsi + rusak, dikurangi refund), **rata-rata keluar per hari**, berapa hari 1 kemasan habis, **hari paling ramai** dalam seminggu, **cukup untuk berapa hari** lagi, dan **saran belanja** (jumlah kemasan supaya stok cukup 7 hari + batas menipis). Bahan yang paling cepat habis ada di atas. Ketuk barisnya untuk grafik 14 hari (masuk hijau, keluar merah), rata-rata per hari Senin–Minggu, dan tanggal perkiraan habis.
- **Hitung stok / opname** (pemilik): tombol **Hitung**. Untuk bahan berkemasan: hitung **kemasan utuh** (yang masih tersegel) lalu perkirakan **sisa yang terbuka** dengan tombol Habis / ¼ / ½ / ¾, tanpa menimbang (cara standar inventaris bar). Bahan lain cukup diisi jumlah sebenarnya. Selisihnya (termasuk rusak/terbuang) tercatat di *Riwayat stok*.
- **Laporan:** tab Laporan menampilkan HPP, laba kotor, dan stok keluar hari ini. Rekap tutup shift (cetak dan WhatsApp) memuat HPP, laba kotor, stok keluar beserta sisanya, dan daftar bahan yang perlu dibeli.
- **Spreadsheet:** sheet `Stok` (riwayat pergerakan), `Sisa Stok` (posisi stok terbaru), kolom HPP dan Laba kotor di `Transaksi`, `Detail Item`, dan `Shift`. Dashboard pemilik menampilkan HPP, laba kotor, dan stok menipis.

## Buku resep

- Tombol **Resep** di menu samping (di bawah Konsumsi; di HP di bar bawah) (semua akun, termasuk kasir/barista). Cari menu atau pilih kategori (Kopi, Non Kopi, dst.), ketuk menu untuk melihat **bahan & takaran per porsi**, **cara membuat** (langkah bernomor), dan **penyajian**. Menu yang belum diisi cara membuatnya ditandai.
- **Isi takaran dari sini (pemilik):** buka menunya → **Isi takaran / Ubah takaran**. Datanya sama dengan *Resep per porsi* di Menu. Menu yang takarannya belum diisi ditandai, karena penjualannya belum memotong stok.
- **Takaran bahan** otomatis diambil dari *Resep per porsi* di Menu (yang juga memotong stok & dipakai gramasi timbang kopi), jadi angka di buku resep selalu sama dengan hitungan stok.
- **Panduan menulis resep** di form tulis resep (tombol **❓ Panduan**, terbuka otomatis saat pertama kali menulis): aturan satu baris satu langkah, awali kata kerja, tulis angka yang bisa diukur, plus contoh tulisan yang baik dan yang kurang jelas. Tombol **Tambah langkah** (Siapkan, Giling, Ekstrak, Steam, Tuang, Isi, Aduk, Tutup) menyisipkan kalimat siap edit, dan pengecekan langsung di bawah kolom memberi tanda ✅/⚠️ (jumlah langkah, ada ukuran angka, langkah terlalu panjang, langkah penyajian).
- **Semua akun (pemilik & staf)** bisa mengisi lewat **Tulis / Ubah cara membuat**; nama dan waktu pengubah tercatat, dan pemilik bisa **Kembalikan versi sebelumnya** kalau isinya keliru. Takaran bahan stok tetap hanya diubah pemilik di Menu. Isinya: langkah (satu per baris), bahan tambahan yang tidak dihitung stok (mis. es batu, air panas), dan penyajian. Ada contoh siap pakai (Es kopi susu, Americano, Cappuccino/latte, Manual brew V60, Non kopi) yang tinggal disesuaikan. Tersimpan di data menu dan ikut sinkron ke cloud/perangkat lain.

## Timbang sisa kopi saat tutup shift

- **Wajib timbang:** sebelum shift malam ditutup (bawaan: ditutup mulai jam 18.00 sampai 05.00), kasir harus menimbang sisa biji kopi. Tanpa timbangan, layar uang laci tidak muncul, jadi shift tidak bisa ditutup. Timbang semua biji yang sudah dibuka (hopper grinder, toples, kemasan terbuka) dengan wadah di-tare, ketik dalam gram; kemasan yang masih tersegel cukup dihitung jumlahnya. Seperti kas laci, angka sistem baru tampil setelah disimpan. Ada penjualan lagi setelah menimbang = wajib timbang ulang.
- **Rumus:** *Seharusnya* = sisa timbangan terakhir + masuk/belanja − terjual (jumlah menu × gramasi) − konsumsi staf tercatat + refund − rusak tercatat ± hitung stok manual. **Selisih = ditimbang − seharusnya.** Minus berarti biji kopi terbuang, hilang, atau diminum tanpa dicatat; ditampilkan dalam gram, setara cangkir (÷ gramasi rata-rata), dan rupiah (harga beli per gram). Selisih dalam toleransi (bawaan 3% dari kopi terpakai, minimal 1 gramasi) = *Wajar*; lebih dari itu = *Kurang* atau *Lebih*. Timbangan pertama hanya jadi patokan awal. Setelah ditimbang, stok kopi di aplikasi disamakan dengan hasil timbangan (riwayat stok: *Timbang kopi*).
- **Bungkus baru dibuka tidak perlu dicatat staf** (cara standar inventaris bar: hitung yang utuh, timbang yang terbuka). Saat tutup shift kasir hanya mengisi dua angka: berat biji yang sudah terbuka, dan jumlah bungkus yang masih tersegel (tombol − / +). Aplikasi menghitung sendiri: **bungkus dibuka = tersegel di timbangan lalu + bungkus dibeli − tersegel sekarang**. Laporan memberi ⚠️ kalau bungkus yang dibuka lebih banyak dari yang dibutuhkan pemakaian tercatat, atau kalau bungkus tersegel lebih banyak dari catatan (belanja kopi belum dicatat). Form menolak berat terbuka yang lebih dari 1 bungkus (tanda bungkus tersegel ikut ditimbang atau toples belum dikurangi). Isi per kemasan bahan kopi (mis. 1000 g) wajib diisi supaya ini jalan.
- **Terintegrasi dengan halaman Stok:** baris biji kopi diberi tanda *☕ ditimbang tiap tutup shift* dan menampilkan timbangan terakhir (bungkus + gram terbuka, selisih, bungkus dibuka). Tombol **Hitung** untuk biji kopi berganti menjadi **Timbang** (memakai form yang sama, jadi rantai "sisa timbangan terakhir" tidak putus). Tombol **Terbuang** (bisa dipakai kasir) mencatat kopi yang dibuang: kalibrasi grinder, shot gagal, tumpah, biji rusak; tombol cepat 9/18/36/50 g. Kopi terbuang yang dicatat mengurangi stok dan **tidak** dihitung sebagai selisih; form timbang tutup shift juga punya tautan *Catat terbuang dulu*. Kolom *Keluar hari ini* menampilkan terbuang dicatat dan selisih timbang. Di **Ubah bahan** ada centang *Biji kopi: wajib ditimbang* dan berat toples; isi per kemasan wajib untuk biji kopi.
- **Akun kasir (staf):** halaman Stok untuk kasir tidak menampilkan harga/nilai bahan, ada kartu *☕ Biji kopi* dengan tombol besar **Catat kopi terbuang**, dan tombol yang sama ada di menu shift (ketuk nama di pojok kiri bawah → *☕ Kopi terbuang*) supaya bisa dicatat dari layar mana pun saat ramai. Di HP, setiap bahan tampil sebagai kartu (tidak perlu geser tabel).
- **Berat toples:** pemilik bisa mengisi berat toples/wadah per jenis kopi; kasir cukup menaruh toples di timbangan, beratnya dikurangi otomatis.
- **Pengaturan pemilik:** **Atur → ☕ Timbang sisa kopi saat tutup shift** (juga di Stok → Gramasi & aturan): jenis kopi, berat toples, gramasi per menu, wajib di shift malam/setiap shift/tidak, jam shift malam, gramasi rata-rata, toleransi.
- **Gramasi per menu:** semua menu kopi otomatis memakai **18 gram** (sekali, saat jenis kopi pertama ada). Menu yang memakai lebih sedikit diubah di **Stok → ☕ Timbang sisa kopi → Gramasi & aturan** (pilih jenis kopi + gram per menu). Gramasi ini sama dengan baris biji kopi di resep menu, jadi HPP dan stok ikut benar.
- **Jenis kopi:** bahan bersatuan gram/kg dengan nama seperti *kopi, biji, beans, arabika, robusta, blend* otomatis dianggap jenis kopi; centang/hapus centang di Gramasi & aturan. Setiap jenis kopi ditimbang terpisah.
- **Buka shift berikutnya:** muncul layar penuh *Perhitungan sisa biji kopi oleh shift tadi malam: 900 gram* yang harus diketuk **Oke, sudah sesuai**. Kalau keliru, **Hitung kembali**: hasilnya dicatat sebagai *Hitung ulang pagi* beserta selisihnya terhadap hitungan semalam.
- **Laporan untuk pemilik:** tabel di Stok (7/30 hari, bulan ini, bulan lalu; ketuk baris untuk rincian per menu), rekap tutup shift, struk total, dan laporan WhatsApp tutup shift (dengan ⚠️ bila kopi berkurang lebih dari seharusnya). Aturan wajib (malam / setiap shift / tidak), jam shift malam, gramasi rata-rata, dan toleransi diatur di Gramasi & aturan.

## Uang diterima dengan nominal bebas

- Di layar pembayaran tunai ada tombol cepat **Uang pas, Rp50.000, Rp100.000, …** dan tombol **Lainnya**.
- Kalau pelanggan memberi nominal lain (mis. 73.500), ketuk **Lainnya** lalu ketik jumlahnya di tombol angka yang muncul (ada tombol 000 dan hapus).
- Kembalian dihitung otomatis; tombol Selesaikan baru aktif kalau uangnya cukup.

## Nama customer & logo di struk

- Tombol **Pilih meja & nama** membuka isian **Nama customer** di bagian atas, lalu pilih meja. Nama yang pernah dipakai muncul sebagai saran. Untuk mengganti nama tanpa pindah meja, ketuk **Simpan nama**.
- Nama customer tercetak di struk, tampil di daftar pesanan belum bayar, dan masuk ke spreadsheet (kolom Nama pemesan).
- Logo Batang Garing tercetak di atas struk (printer thermal Bluetooth/USB lewat perintah gambar ESC/POS, atau lewat dialog cetak browser). Bisa dimatikan di **Atur → Printer → Logo di atas struk**.

## Struk barista & struk pelanggan ringkas

![Contoh struk](docs/struk-barista/contoh-struk.png)

- **Struk barista:** setiap pesanan mencetak struk pendek untuk barista: meja/bawa pulang + nama, no struk, jam, kasir, lalu daftar menu (huruf tebal & tinggi) dengan jumlahnya, tanpa harga. Dicetak **manual**: kasir mengetuk *Struk barista* / *Struk dapur* di layar struk setelah bayar atau di daftar pesanan belum bayar.
- **Minuman & makanan terpisah:** minuman dicetak di struk *BARISTA - MINUMAN*, makanan di struk *DAPUR - MAKANAN* untuk koki. Tujuan cetak tiap menu diatur di form menu (*Dicetak di struk*: Barista / Dapur); kalau belum diatur, ditebak dari kategori/nama (mis. Makanan, Snack, Roti, Nasi, Mie, Kentang = dapur; Kopi, Teh, Susu, Jus = barista). Tujuan tiap menu tampil di daftar Menu.
- **Pesanan ditambah:** kalau meja yang belum bayar ditambah menu, struk barista berikutnya hanya berisi tambahannya (bertanda *TAMBAHAN*). Saat dibayar, menu yang sudah dicetak tidak dicetak lagi.
- **Catatan menu:** ketuk *+ catatan* di bawah menu pada daftar pesanan (pilihan cepat: kurang manis, tanpa gula, es sedikit, tanpa es, panas, extra shot, atau ketik sendiri). Catatan tercetak di bawah menu di struk barista.
- **Cetak ulang:** tombol **Struk barista** dan **Struk dapur** (terpisah) di layar struk dan di daftar Belum bayar; tombol hanya muncul bila pesanan berisi minuman/makanan.
- **Struk pelanggan:** bawaannya struk lengkap (seperti dulu) dengan QR ulasan Google. Versi ringkas bisa dipilih di Atur bila ingin hemat kertas. **Versi ringkas (±30% lebih pendek):** no + tanggal + jam satu baris, kasir + meja satu baris, satu baris per menu (`2x Nama ... jumlah`), Subtotal hanya bila ada diskon/pajak, tunai & kembali satu baris, logo dan QR lebih kecil. Kode keaslian tetap ada.
- Atur di **Atur → Printer struk**: *Struk pelanggan dicetak* (Ringkas / Lengkap). **Semua struk dicetak manual** (struk pelanggan, barista, dapur, bukti deposit, bukti konsumsi, struk total shift): tidak ada yang keluar sendiri, kasir harus mengetuk tombol cetaknya.
- **QR ulasan Google:** QR di struk cetak sekarang mengarah ke halaman ulasan Google Batang Garing, dengan kalimat ajakan di atasnya. Link dan kalimatnya bisa diubah di **Atur → Printer struk** (*QR di struk cetak*: Ajakan ulasan Google / Cek keaslian struk). Kode keaslian tetap tercetak sebagai teks dan masih bisa dicek lewat **Cek struk** dengan mengetik nomor struk dan kodenya. Struk digital WhatsApp juga memakai QR ulasan ini (dan link ulasan di pesannya).
- Struk di layar dan struk digital WhatsApp tetap versi lengkap. Model struk cetak *Gambar modern* belum ikut diringkas.

## Struk total tutup shift

- Saat shift ditutup, struk total **tidak** tercetak otomatis. Ketuk **Cetak struk total** di layar rekap kalau perlu.
- Isi struk: kasir, jam buka/tutup, jumlah transaksi, menu terjual (dipisah Kafe dan Ice Cream), pembayaran per metode, total penjualan, refund, total bersih, pengeluaran, HPP dan laba kotor, konsumsi staf, stok keluar/sisa, hitungan kas laci dan selisih, serta kolom tanda tangan kasir.
- Pemilik bisa mencetak ulang struk total shift mana pun dari **Laporan → Riwayat shift → Struk total**.

## Ice Cream (terpisah dari menu kafe)

- Kasir, Menu, dan Stok punya tab **Kafe** dan **Ice Cream**. Tab yang dipilih menentukan menu, kategori, dan stok yang tampil. Satu pesanan tetap boleh berisi kopi dan es krim sekaligus.
- Menu ice cream baru otomatis memakai **Stok dihitung per barang**: isi stok tersedia (pcs), harga modal per pcs, dan batas menipis. Sisa stok tampil di kartu menu kasir dan berkurang tiap terjual.
- Untuk es krim per scoop dari kemasan besar, matikan centang itu lalu pakai resep (mis. Es krim vanila 80 ml + Cone 1 pcs) dari barang di **Stok → Ice Cream → + Tambah barang**.
- Halaman Stok tab Ice Cream: sisa, terjual hari ini, nilai stok, stok masuk, hitung ulang (opname), dan riwayat khusus ice cream.
- Laporan, pendapatan per hari, rekap tutup shift, WhatsApp, dan spreadsheet (kolom **Bagian** di Detail Item dan Sisa Stok) memisahkan penjualan Kafe dan Ice Cream.

## Pendapatan per hari

- Di **Laporan → Pendapatan per hari**: pilih 7 hari, 30 hari, bulan ini, atau bulan lalu.
- Grafik batang pendapatan bersih per hari (ketuk batang untuk melihat angkanya), total periode, rata-rata per hari buka, dan hari tertinggi.
- Tabel per tanggal: jumlah transaksi, penjualan, refund, pendapatan bersih, pengeluaran, dan laba kotor, dengan baris total.
- Dashboard pemilik (Apps Script) juga menampilkan pendapatan 7 hari terakhir.

## Laporan bulanan (Excel & PDF)

- **Laporan → Pendapatan per hari → 📊 Laporan bulanan (Excel/PDF)** (khusus pemilik). Pilih bulan; ringkasan pendapatan bersih, pengeluaran, dan laba langsung tampil.
- **Biaya tetap:** gaji, sewa, listrik & air, internet, dan biaya tetap lain bisa diisi per bulan (disimpan di perangkat) supaya laba bersih sudah dikurangi biaya yang tidak dicatat kasir per shift.
- **⬇️ Unduh Excel** membuat file `laporan-bulanan-YYYY-MM.xlsx` yang dibuka dengan lembar *Dashboard* (kartu angka utama, grafik pendapatan/pengeluaran per hari, rata-rata per hari dalam seminggu, cara bayar, pengeluaran terbesar, tabel per minggu, sorotan; semua rumus ke lembar lain, grafiknya memakai lembar *Data grafik*), lalu *Ringkasan* (pendapatan per metode bayar, pengeluaran per kategori, biaya tetap, laba bersih, margin, tanda tangan), *Harian* (tunai/QRIS/transfer/saldo member, refund, pengeluaran, sisa per hari), dan *Pengeluaran* (rincian + baris kuning untuk pengeluaran tambahan). Semua total memakai rumus Excel, jadi ikut berubah kalau sel kuning diubah. Tata letak sudah A4: di Excel/WPS/Google Sheets pilih **Simpan sebagai / Ekspor → PDF**.
- **🖨️ Cetak / PDF** membuka dialog cetak dengan laporan A4 (ringkasan, harian, rincian pengeluaran); pilih **Simpan sebagai PDF** untuk menyimpannya.
- File dibuat langsung di perangkat, tanpa internet. Di APK, unduh Excel butuh APK versi terbaru; APK lama tetap bisa memakai Cetak / PDF.

## Belanja & pengeluaran dari HP

**Kategori pengeluaran** (sama di kasir, halaman Belanja, dan laporan), dikelompokkan supaya laporan mudah dibaca:

| Kelompok | Kategori |
|---|---|
| ☕ Bahan & produksi | Bahan baku, Susu & sirup, Bahan ice cream, Buah & bahan segar, Makanan & roti, Es batu, Gas & air galon |
| 🥤 Kemasan | Cup, tutup & sedotan; Kantong & kemasan bawa pulang; Tisu & serbet |
| 🏪 Operasional toko | Kebersihan, Listrik / token, Air PDAM, Internet & pulsa, Kertas struk & ATK |
| 🔧 Perawatan & perbaikan | Upah perawatan / servis, Suku cadang & alat, Perbaikan bangunan |
| 🛵 Transport | Ongkos bensin, Parkir, Transport / ongkir, Ojek / kurir |
| 👥 Gaji & pegawai | Gaji harian, Gaji mingguan, Gaji bulanan, Lembur, Uang makan / harian, Bonus & THR |
| 📣 Pemasaran | Promosi & iklan, Hadiah & event member |
| 📦 Lain-lain | Iuran keamanan & sampah, Pajak & retribusi, Sumbangan, Lainnya |

**Nama barang & bagian Bar/Dapur:** setiap pengeluaran punya *Nama barang* (di HP belanja dan di form Catat pengeluaran kasir). Kalau kategori tidak dipilih, sistem menebak kategori dan bagian dari nama barang lewat kamus kata (`EXP_GUESS`), mis. *susu UHT* → Susu & sirup · Bar, *telur* → Makanan & roti · Dapur, *gas elpiji* → Dapur, *galon* → Bar. Bagian bisa juga dipilih manual (Bar / Dapur). Biaya yang tidak bisa ditentukan (parkir, bensin, tisu, kebersihan, servis, barang yang tidak dikenal) dicatat sebagai **biaya bersama**, lalu saat laporan dimasukkan ke bagian yang belanjanya paling besar di hari itu (kalau hari itu tidak ada belanja bar/dapur, pakai total bulan). Laporan bulanan menampilkan total belanja Bar dan Dapur beserta biaya bersama yang ikut di dalamnya.

Daftarnya ada di `EXP_GROUPS` (`src/app.html`) dan `GROUPS` (`belanja/index.html`); ubah keduanya bersamaan. Di laporan Excel, lembar *Pengeluaran* punya kolom *Kelompok* (otomatis dari lembar *Kategori*) dan *Ringkasan* menampilkan total per kelompok beserta rincian kategorinya.

- Halaman web **`belanja/`** (https://tengkuilhamsyahti-lgtm.github.io/kasir-batang-garing/belanja/) untuk mencatat belanja dari HP, misalnya saat di pasar atau toko. Bisa dipasang ke layar utama HP.
- **Tiga halaman:** **Catat** (isi belanja dan ringkasan hari ini), **Rekap** (total per bulan, dibanding bulan sebelumnya, Bar vs Dapur, per kelompok, daftar per tanggal, laporan WA ke owner), dan **Stok**. Menu ada di bawah layar HP, dan di sisi kiri pada tablet/laptop. Tombol Kembali di HP kembali ke halaman sebelumnya.
- **Sambungkan HP (sekali, oleh pemilik):** email dan kata sandi **akun cloud kasir** (sama dengan Monitor).
- **Ganti kata sandi akses (pemilik):** masuk sebagai pemilik → tombol **Akun** di kanan atas → isi kata sandi sekarang dan yang baru. HP itu tetap tersambung; tablet kasir, Monitor, dan HP staf terputus (paling lama ±1 jam) dan perlu masuk lagi dengan kata sandi baru, tablet kasir didahulukan (**Atur → Simpan data di cloud → Masuk & sinkron**). Stok dan transaksi yang dicatat tablet selama terputus tidak hilang. PIN diganti terpisah di tablet (**Atur → Pengguna & keamanan → Ganti PIN**).
- **Masuk staf:** setiap membuka halaman, staf memilih namanya (tampil dengan ID staf) dan mengetik **PIN kasir**. Nama dan ID staf tercatat di setiap belanja dan ikut ke laporan (Excel kolom *Dicatat oleh*). Keluar dengan tombol **Keluar**, atau otomatis setelah 15 menit tidak dipakai.
- **Ketik cepat:** 1 sampai 3 angka dianggap ribuan (`35` → Rp35.000), koma untuk ratusan (`35,5` → Rp35.500), dan 4 angka atau lebih dipakai apa adanya untuk angka tidak bulat (`35250` → Rp35.250). Hasilnya tampil di bawah kolom sebelum disimpan.
- **Catat:** isi jumlah uang, ketuk kategori (sama dengan kategori pengeluaran kasir), keterangan boleh kosong, tanggal (hari ini / kemarin / pilih), lalu **Simpan pengeluaran**. Pilih **Laci kasir** kalau uangnya diambil dari laci saat shift sedang buka: pengeluaran itu ikut dihitung di tutup shift. Selain itu pakai **Uang lain**.
- Data masuk ke cloud (`kasir_data`, coll `exps`, ditandai `via: "web"`) dan ditarik tablet kasir saat sinkron (paling lambat 30 detik). Belanja ini otomatis masuk ke Laporan → Pendapatan per hari (kolom Pengeluaran) dan **Laporan bulanan** Excel/PDF; di Excel kolom *Sumber uang* menulis *HP belanja*.
- **Foto bon / struk belanja:** di form ada kotak **Foto bon / struk** (boleh kosong, maks 3 foto): **📷 Foto bon** langsung membuka kamera HP, **🖼️ Dari galeri** memilih foto yang sudah ada. Foto dikecilkan otomatis (sisi terpanjang 1600 px, ±100–300 KB) supaya hemat kuota tapi tulisan tetap terbaca. Di daftar, belanja yang punya bon bertanda **🧾 Lihat bon** (layar penuh, bisa diperbesar dan **Simpan foto**); yang belum punya bertanda **📷 Lampirkan bon**, termasuk belanja yang dicatat di tablet kasir, jadi nota bisa menyusul. Foto yang sudah dilampirkan tidak bisa dihapus satu per satu (bukti untuk owner); ikut terhapus kalau belanjanya dihapus. Laporan harian WA ke owner menandai barang yang *🧾 ada bon* dan jumlah *Foto bon terlampir: N dari M catatan*. Sinyal lemah: foto disimpan dulu di HP lalu dikirim otomatis.
- Penyimpanan foto bon: baris terpisah di `kasir_data` (coll `bon`, id = id belanja, `data.imgs` berisi JPEG). Tablet kasir tidak menarik coll ini saat sinkron (`coll=neq.bon`), jadi sinkron kasir tetap ringan; foto hanya diunduh saat dibuka. Tidak perlu mengubah tabel Supabase.
- **Rekap:** pindah bulan dengan ‹ ›, cari barang/catatan/staf, dan saring per kelompok, *Perlu dicek*, atau *Belum ada bon*. Bulan berjalan dibandingkan dengan bulan sebelumnya sampai tanggal dan jam yang sama. Data terakhir disimpan di HP supaya tetap terbaca saat sinyal lemah. Catatan dari HP bisa dihapus dari HP; catatan dari kasir hanya bisa dihapus di kasir.
- Sinyal lemah: catatan disimpan dulu di HP lalu dikirim otomatis saat online.
- **Laporan harian ke WhatsApp owner:** kartu *Laporan harian ke owner* di halaman Rekap (hari ini / kemarin) menyusun total belanja, Bar vs Dapur, per kelompok, rincian barang beserta staf dan jam, serta uang laci vs uang lain, lalu membuka WhatsApp ke nomor owner dengan pesan siap kirim. Nomor diambil dari pengaturan kasir (Atur → Laporan WhatsApp); kalau belum diisi, nomor bisa diketik sekali di HP itu.

### Tab Stok di halaman Belanja

Tab **Stok** di halaman `belanja/` memakai data yang sama dengan halaman Stok di aplikasi kasir, bukan catatan terpisah.

- **Barang kosong langsung terlihat:** web dibuka di halaman Stok, dengan kartu **Barang kosong** lalu **Menipis** paling atas (ketuk barangnya untuk rincian). Jumlah barang kosong juga tampil di tombol Stok dari halaman mana pun.
- **Laci Ice Cream:** barang bagian *Ice Cream* digabung dalam satu laci yang dibuka dan ditutup dengan ketukan, di daftar stok serta di kartu Barang kosong dan Menipis. Jumlah yang kosong dan menipis tetap tertulis di luar laci. Pencarian dan saringan *Ice Cream* langsung menampilkan isinya.
- **Pantau:** sisa tiap barang, kemasan utuh dan terbuka, status (Aman / Menipis / Habis), masuk dan keluar (hari ini / 7 / 28 hari), perkiraan cukup berapa hari, saran beli, dan riwayat per barang (ketuk barangnya). Nilai stok hanya terlihat oleh pemilik. Tombol **Kirim rekap stok ke WhatsApp owner** menyusun daftar yang perlu dibeli dan semua sisa stok.
- **Barang dibeli online:** di halaman Catat pilih **Belum sampai** (perkiraan tiba boleh diisi). Uangnya langsung tercatat sebagai belanja, tetapi stok belum bertambah. Barangnya tampil di kartu **Sedang dikirim** di halaman Stok (yang lewat perkiraan ditandai *terlambat*), ikut mengurangi saran beli, dan tertulis di rekap WhatsApp. Saat datang, siapa pun mengetuk **Sudah sampai**, mencocokkan jumlah yang diterima, dan stok bertambah lewat tablet kasir. Pesanan yang batal dan uangnya kembali dihapus dari tombol yang sama. Disimpan di baris belanja: `kirim` (`st` *jalan* / *sampai*, `eta`, `at`, `by`); `stok` baru diisi saat sampai.
- **Isi stok (semua staf):** *Baru dibeli* melanjutkan ke halaman Catat supaya harganya ikut tercatat; *Tanpa belanja* untuk kiriman atau belanja yang sudah dicatat. **Terbuang** wajib diberi alasan.
  Jumlah masuk bisa diisi per kemasan atau langsung dalam satuannya (mis. 250 ml).
- **Hitung akhir bulan (semua staf):** kartu *Hitung akhir bulan* → **Mulai hitung**. Staf mengisi sisa tiap bahan (kemasan utuh dan yang terbuka); isian tersimpan di HP sampai dikirim dan boleh dicicil. Tanggal 1–10 bawaannya untuk bulan sebelumnya. Setelah tablet kasir sinkron, stok disesuaikan dengan hasil hitungan. **Lihat hasil** membandingkan per barang: stok awal + masuk − terjual sesuai resep − konsumsi − terbuang = *seharusnya*, lalu selisihnya dengan hitungan. Selisih sampai 3% dari pemakaian = *Sesuai*. Nilai rupiah hanya terlihat pemilik. Periode dimulai dari hitungan akhir bulan sebelumnya, atau tanggal 1 kalau belum pernah. Salah hitung diperbaiki dengan menghitung ulang di bulan yang sama. Datanya `stokreq` kind `count` dengan `opn` = bulan dan `rep` = rincian dari tablet (`opnRep`). Biji kopi tetap ditimbang di tablet.
- **Hanya pemilik:** **Hitung ulang** (opname), **+ Barang baru**, serta **Ubah** dan **Hapus barang ini** (ketuk barangnya). Yang bisa diatur: nama, satuan (pilih atau ketik sendiri), isi kemasan, harga beli, batas menipis, dan bagian. Isi kemasan dan harga boleh kosong (HPP barang itu Rp0). Biji kopi tetap ditimbang di tablet kasir.
- **Ubah / hapus barang** dikirim sebagai coll `stokedit` dan diterapkan tablet kasir (`webBarangApply`); hanya kolom yang berubah, angka stok tidak disentuh. Ditolak kalau: barang yang dihapus masih dipakai resep, satuan ukur (gram/kg/ml/liter) diganti padahal dipakai resep, nama sudah ada, atau bukan pemilik.
- **Cara tersambung:** web tidak menulis angka stok langsung, supaya potongan penjualan di tablet tidak tertimpa. Isian dikirim sebagai catatan `kasir_data` coll `stokreq`; tablet kasir memprosesnya saat sinkron (tiap 30 detik, `webStokApply` di `src/app.html`), mengubah stok dan riwayatnya, lalu menandai catatan itu `ok` atau `tolak` (dengan alasan). Selama belum diproses, isian tampil di *Menunggu tablet kasir* dan masih bisa dibatalkan. Hitung ulang dihitung menurut jam isian, jadi penjualan sesudahnya tetap memotong stok.
- Tablet kasir harus online dan memakai versi aplikasi yang sudah mengenal `stokreq`. Isian yang dikirim sebelum tablet diperbarui tidak hilang, hanya menunggu.

## Deteksi belanja tidak wajar

Setiap belanja dibandingkan otomatis dengan kebiasaan 30 hari sebelumnya dan jumlah pesanan. Ada 4 aturan:

| Temuan | Kapan muncul |
|---|---|
| **Dobel** | Barang & nominal yang sama dicatat lagi dalam 3 jam |
| **Berulang** | Barang yang sama dibeli 3x atau lebih dalam sehari, atau 4 hari dari 7 hari terakhir padahal pesanan di bawah 80% biasanya (hari ini dibandingkan sampai jam yang sama) |
| **Tidak sebanding pesanan** | Belanja bahan & kemasan hari itu ≥ Rp100.000 dan terlalu besar dibanding penjualan, atau pesanan kurang dari separuh biasanya. Untuk hari ini baru dinilai mulai jam 20.00, karena belanja pagi memang untuk sepanjang hari |
| **Nominal tidak biasa** | Satu belanja ≥ Rp100.000 dan lebih dari 3x nilai tengah kategori yang sama (60 hari terakhir) |

Gaji, listrik, air, internet, iuran dan pajak tidak ikut diperiksa. Temuan hanya tanda untuk dicek (cocokkan nota, tanyakan ke staf), bukan tuduhan.

Muncul di:
- **Halaman Belanja**: peringatan langsung setelah staf menyimpan, tanda ⚠️ di rekap, dan bagian "Belanja perlu dicek" di laporan WA harian ke owner.
- **Monitor pemilik**: pemberitahuan (toast + getar, dan notifikasi HP bila diizinkan lewat tombol 🔔 di tab Pengeluaran) saat ada temuan baru, panel di Ringkasan dan tab Pengeluaran.
- **Kasir**: bagian "⚠️ Belanja perlu dicek" di laporan WA tutup shift, baris di lembar Ringkasan dan lembar **Perlu dicek** di Excel bulanan, serta kotak peringatan dan halaman rincian di PDF bulanan.

Kode aturannya sama persis di `src/app.html`, `belanja/index.html` dan `monitor/index.html` (blok "deteksi belanja tidak wajar"); kalau diubah, salin ke ketiganya.

## Refund

- Buka dari **Laporan → Refund hari ini → + Refund**, tombol **Refund** di baris transaksi, tombol **Refund** saat membuka struk lama, atau menu nama kasir (pojok kiri bawah) → **Refund**.
- Pilih struk (7 hari terakhir), pilih item dan jumlahnya (bisa sebagian), alasan, dan cara uang dikembalikan (tunai dari laci atau sesuai metode bayar).
- Kasir butuh **PIN pemilik** untuk menyetujui refund. Pemilik langsung bisa.
- Centang **Kembalikan bahan ke stok** kalau menu belum dibuat, supaya stok dan HPP ikut kembali.
- Refund mengurangi omzet hari itu, laba kotor, dan uang yang seharusnya ada di laci shift yang sedang berjalan. Rekap tutup shift dan laporan WhatsApp mencantumkan setiap refund.
- Bukti refund bisa dicetak. Struk asal yang dicetak ulang menampilkan refund dan sisa bersihnya.
- Masuk ke sheet **Refund** di spreadsheet dan tampil di dashboard pemilik (tempel ulang `apps-script/Code.gs` lalu deploy versi baru).

## Pengeluaran & laporan WhatsApp

- **Catat pengeluaran:** saat shift berjalan, buka tab Laporan → **+ Catat pengeluaran**, atau ketuk nama di pojok kiri bawah → **Catat pengeluaran**. Isi jumlah, kategori (es batu, gas, bahan baku, dan lain-lain), keterangan, dan sumber uangnya.
- **Sumber uang:** pilih *Laci kasir* kalau uangnya diambil dari laci (mengurangi uang yang seharusnya ada di laci), atau *Uang lain / transfer* kalau dibayar dari luar laci (hanya dicatat).
- **Nomor penerima:** Atur → Laporan shift ke WhatsApp → isi nomor (format 08… atau 628…) → **Simpan nomor**. **Coba kirim** untuk mengetes.
- **Saat tutup shift:** WhatsApp terbuka otomatis dengan laporan berisi penjualan per metode bayar, daftar pengeluaran, hitungan kas laci, selisih, dan hasil bersih shift. Kasir tinggal menekan **Kirim**. Tombol **Kirim ke WhatsApp** di layar rekap bisa dipakai kalau perlu mengirim ulang.
- Pengeluaran juga masuk ke sheet `Pengeluaran` di spreadsheet dan tampil di dashboard pemilik (pengeluaran hari ini dan hasil bersih).

## Aplikasi Android (APK)

- Unduh dari tablet: https://github.com/tengkuilhamsyahti-lgtm/kasir-batang-garing/releases/latest/download/KasirBatangGaring.apk lalu buka file-nya. Izinkan *pasang dari sumber tidak dikenal* bila diminta.
- APK ini berjalan sendiri **tanpa Chrome dan tanpa internet**: tampilan kasir dibawa di dalam APK, dan semua data tersimpan di tablet. Pembaruan tampilan kasir datang lewat APK baru; aplikasi menampilkan pemberitahuan *Versi baru aplikasi tersedia* lalu tinggal unduh dan pasang di atasnya (data tetap ada).
- **Cadangan otomatis:** setiap hari dan setiap tutup shift, aplikasi menyimpan cadangan lengkap ke folder `Download/BatangGaring` (7 file terakhir disimpan). Salin folder itu sesekali ke HP/Google Drive supaya aman kalau tablet hilang atau rusak. Memulihkan: di layar *Buat akun pemilik* ketuk **Pulihkan dari file cadangan**, atau **Atur → Data → Pulihkan cadangan**, lalu pilih file terbaru. Android juga ikut mencadangkan data aplikasi ke akun Google kalau *Cadangan Google* di pengaturan tablet aktif.
- Printer Bluetooth disambung langsung oleh aplikasi (Bluetooth klasik/SPP, atau BLE kalau printernya hanya BLE). Ketuk **Sambung printer**, pilih printer yang sudah dipasangkan di pengaturan Bluetooth tablet, atau ketuk **Cari printer baru**. Saat pertama kali, izinkan *Perangkat sekitar*. Aplikasi mengingat printernya dan menyambung ulang sendiri.
- **Pindah dari APK lama (versi Chrome):** data lama tersimpan di Chrome, bukan di aplikasi. Sebelum memasang APK baru, buka aplikasi lama → **Atur → Data → Simpan cadangan lengkap** (file masuk ke folder Download). Pasang APK baru di atas yang lama (tidak perlu hapus), buka, lalu di layar *Buat akun pemilik* ketuk **Pindah dari aplikasi lama? Pulihkan dari file cadangan** dan pilih file tadi. Cara lain: ambil dari Supabase kalau data sudah tersinkron ke cloud.
- APK ditandatangani dengan kunci tetap (secret `KEYSTORE_BASE64`), jadi versi baru selalu bisa dipasang di atas versi lama.
- APK dibangun otomatis oleh GitHub Actions (`.github/workflows/apk.yml`) dari folder `android/`: di pull request hanya dibangun untuk diperiksa, di `main` diterbitkan ke Releases.

## Dashboard Aset & Keuangan (halaman `keuangan/`, khusus pemilik)

- Buka https://tengkuilhamsyahti-lgtm.github.io/kasir-batang-garing/keuangan/ di laptop atau HP. Masuk dengan akun cloud kasir (sama dengan Monitor), lalu **PIN pemilik**. Terkunci sendiri setelah 15 menit. Bisa dipasang sebagai aplikasi dari menu browser.
- **Otomatis dari kasir:** penjualan, refund, belanja (kasir dan HP belanja), deposit member, dan nilai stok bahan.
- **Diisi pemilik:** saldo awal rekening, aset, hutang/piutang, serta biaya yang tidak lewat kasir (gaji, sewa, listrik), uang yang diambil pemilik, setoran modal, dan pindah rekening. Biaya yang sudah dicatat di kasir jangan dicatat lagi di sini.
- **Halaman:** Dashboard, Laba Rugi, Neraca, Arus Kas, Kas & Bank, Jurnal Umum (unduh CSV), Buku Besar, Hutang & Piutang, Daftar Aset, Persediaan Bahan, Pengaturan. Laporan bisa dicetak / disimpan PDF.
- **Cocokkan saldo:** isi uang yang sebenarnya ada, selisihnya dicatat sebagai uang diambil pemilik, biaya, selisih kas, modal, atau pendapatan lain.
- **Aset:** disusutkan garis lurus per bulan mulai bulan pembelian: (harga beli - harga jual bekas) / umur pakai. Aset yang dibeli sebelum pembukuan dimulai masuk saldo awal. Kalau pembeliannya sudah tercatat sebagai pengeluaran kasir, pilih *Sudah tercatat sebagai pengeluaran di kasir* supaya tidak terhitung dua kali.
- **Persediaan:** belanja bahan menjadi beban saat dibeli, lalu dikoreksi dengan naik turunnya nilai stok. Nilai akhir bulan adalah potret terakhir yang tersimpan saat halaman dibuka di bulan itu.
- **Potensi Pajak:** perkiraan PBJT makanan dan minuman (pajak restoran daerah) dan PPh (Final 0,5% atau PPh Badan) per bulan, batas Rp500 juta dan Rp4,8 miliar, perkiraan tahun berikutnya dari omzet 30 hari terakhir, dan *Catat setoran*. Bentuk usaha, tarif, omzet bebas menurut perda, dan omzet sebelum ada kasir diisi di *Atur data pajak*. Tidak dijurnal sampai setorannya dicatat. PPh dihitung dari omzet sebelum diskon, PBJT dari jumlah yang dibayar pelanggan. Bawaan: usaha pribadi di Kabupaten Langkat (Perda 1/2024: PBJT 10%, bebas sampai Rp2,5 juta per bulan). Aturan diperiksa 31 Desember 2026 (PP 20/2026, UU 1/2022, PP 35/2023, PMK 105/2025); kalau berubah, sesuaikan `pajak()` di `hitung.js` dan `ATURAN` di `index.html`.
- **Data:** catatan pemilik disimpan di `kasir_data` coll `keu` (`t`: set, tx, aset, utang, stok). Tablet kasir mengabaikan coll ini, dan halaman ini tidak pernah mengubah data kasir. Karena itu catatan di sini tidak ikut ke Monitor atau laporan bulanan Excel di kasir.
- **Kode:** `keuangan/hitung.js` membuat satu daftar jurnal berpasangan, dan semua laporan berasal dari sana sehingga neraca selalu seimbang. Uji: `node keuangan/uji.js`. Kelompok kategori (`GRUP`) mengikuti `EXP_GROUPS` di `src/app.html`; kategori baru perlu ditambah di keduanya.

## Monitor pemilik (APK HP)

Aplikasi terpisah untuk HP pemilik: hanya melihat, tidak bisa mengubah data kasir. Isinya penjualan (hari ini, kemarin, 7 hari, bulan ini, bulan lalu), grafik per jam/per hari, cara bayar, menu terlaris, pengeluaran per kategori, shift yang sedang berjalan beserta uang yang seharusnya di laci, riwayat shift dengan selisih laci, refund, pesanan belum dibayar, dan stok menipis. Data diperbarui otomatis tiap 1 menit.

- **Real time:** setiap kali tablet kasir selesai mengirim data ke cloud (sekitar 2 detik setelah transaksi), kasir mengirim sinyal lewat Supabase Realtime (broadcast, channel `bg-<id akun>`, tanpa isi penjualan). Monitor mendengarkan lewat WebSocket, langsung menarik data baru, menampilkan tanda **● Live**, dan memunculkan pemberitahuan *🧾 Transaksi baru Rp… · kasir · no struk* (HP bergetar). Kalau sambungan real time putus, monitor otomatis menarik data tiap 15 detik. Tidak perlu mengubah database; di Supabase pastikan Realtime aktif dan *public channels* diizinkan (bawaan).
- Syarat: tablet kasir sudah tersambung ke cloud (Atur → Simpan data di cloud). Monitor masuk dengan email dan kata sandi akun cloud yang sama.
- **Ganti kata sandi cloud:** di bagian paling bawah halaman Monitor, sebelah tombol Keluar. Monitor di HP itu tetap masuk; tablet kasir dan HP Belanja/Stok perlu masuk lagi dengan kata sandi baru. Bisa juga dari web Belanja/Stok (tombol **Akun**).
- Halaman web: `monitor/` (https://tengkuilhamsyahti-lgtm.github.io/kasir-batang-garing/monitor/).
- APK: folder `android-monitor/`, dibangun oleh `.github/workflows/apk-monitor.yml`, diterbitkan di rilis tetap `monitor-apk`: https://github.com/tengkuilhamsyahti-lgtm/kasir-batang-garing/releases/download/monitor-apk/BatangGaringMonitor.apk
- Paket `id.batanggaring.monitor`, ditandatangani dengan kunci yang sama dengan APK kasir. Agar bilah alamat tidak muncul, paket ini harus tercantum di `.well-known/assetlinks.json` pada repo tengkuilhamsyahti-lgtm.github.io.

## Mode offline

- Setelah aplikasi pernah dibuka sekali saat online, kasir bisa dibuka dan dipakai penuh tanpa internet: login, transaksi, simpan pesanan, cetak struk Bluetooth, stok, pengeluaran, dan tutup shift.
- Saat offline muncul tanda merah **Offline · kasir tetap jalan** beserta jumlah transaksi yang menunggu dikirim. Semua data tersimpan di tablet.
- Begitu internet kembali, transaksi, shift, pengeluaran, stok, dan konsumsi otomatis dikirim ke spreadsheet (tanpa dobel).
- Yang butuh internet: kiriman ke spreadsheet, dashboard pemilik, dan pesan WhatsApp (pesan yang ditekan Kirim saat offline akan terkirim otomatis oleh WhatsApp saat online).

## Menyambungkan Google Spreadsheet (sekali saja, ±5 menit)

1. Buat Google Spreadsheet baru, misalnya "Penjualan Batang Garing Coffee".
2. Menu **Extensions → Apps Script**. Hapus isi lama, tempel isi `apps-script/Code.gs`.
3. Ganti `KUNCI` di baris atas dengan kata rahasia sendiri, lalu simpan.
4. **Deploy → New deployment → Web app**. Execute as: *Me*. Who has access: *Anyone*. Izinkan akses saat diminta.
5. Salin URL yang berakhiran `/exec`.
6. Di aplikasi kasir: tab **Atur**, tempel URL dan kunci yang sama, **Simpan**.
7. Ketuk **Tes koneksi**. Kalau muncul "Tersambung. Kunci rahasia cocok", sambungan sudah benar.
8. Tombol **Buka dashboard pemilik** memberi link untuk HP pemilik.

Aplikasi sekarang membaca balasan Apps Script: data baru ditandai terkirim kalau Apps Script menjawab "ok". Kalau kunci tidak cocok, data tetap disimpan di tablet dan muncul peringatan merah di **Atur**.

## Rekap otomatis ke Google Drive

1. Buka Apps Script dalam keadaan masuk ke akun Google pemilik (mis. batanggaringcoffe@gmail.com) dan pastikan isi `Code.gs` sudah versi terbaru.
2. Di atas editor, pilih fungsi **pasangRekapOtomatis**, klik **Run**, lalu izinkan akses Google Drive.
3. Folder **Rekap Aplikasi Kasir** muncul di Google Drive dengan subfolder per bulan. Setiap pagi (pukul 06–07) rekap hari kemarin disimpan sebagai spreadsheet + PDF: ringkasan omzet per metode bayar, refund, pengeluaran, HPP, laba, menu terjual, transaksi, shift.
4. Setelah mengganti `Code.gs`, jangan lupa **Deploy → Manage deployments → Edit → New version** supaya Web App ikut diperbarui.

## Dua perangkat kasir

Nomor struk berisi kode perangkat, mis. `261021-A-007` (tanggal-kode-urutan). Setiap perangkat mendapat kode acak otomatis; ganti di **Atur → Toko → Kode perangkat ini** (mis. tablet utama `A`, HP `B`). Kode ini tidak ikut sinkron, jadi dua perangkat tidak pernah membuat nomor struk yang sama.

## Menjalankan

- Coba cepat: buka `index.html` di Chrome.
- Untuk dipakai sungguhan (printer USB/Bluetooth dan pasang ke layar utama butuh HTTPS): unggah folder ini ke hosting statis gratis seperti GitHub Pages, Netlify, atau Cloudflare Pages, lalu buka alamatnya di tablet kasir.

## Setelan untuk Batang Garing Coffee

- Perangkat: tablet Android, buka lewat **Chrome**, lalu menu ⋮ → *Tambahkan ke layar utama*.
- Printer: Bluetooth mini 58 mm. Pasangkan dulu printer di pengaturan Bluetooth tablet (PIN biasanya 0000 atau 1234), lalu di aplikasi ketuk **Sambung printer** dan pilih printernya. Chrome meminta ini sekali setiap aplikasi dibuka ulang.
- Satu outlet: satu spreadsheet dan satu link dashboard pemilik.
- Ukuran tampilan: mode **Otomatis** menghitung skala dari lebar dan tinggi layar (antara 0,85× dan 1,3×), dan menghitung ulang saat tablet diputar atau jendela diubah ukurannya. Jadi tampilan pas di HP, tablet tegak/mendatar, maupun laptop. Bisa diatur manual di Atur → Toko → **Ukuran tampilan** (Kecil sampai Sangat besar).

## Catatan

- Data menu dan transaksi tersimpan di perangkat kasir, di IndexedDB (kapasitas besar). Versi lama memakai localStorage yang hanya muat ±5 MB; data lama dipindahkan otomatis saat versi baru pertama dibuka. Ukuran data terlihat di Atur → Data. Kalau penyimpanan gagal, muncul pita merah di atas layar.
- Nomor struk tidak pernah dipakai ulang di hari yang sama, walau transaksi dihapus. Struk yang dicetak ulang dari laporan diberi tanda **SALINAN**.
- Spreadsheet adalah cadangan dan rekapnya; antrean panjang dikirim bertahap 200 catatan sekali kirim.
- Menu dimulai kosong. Isi lewat tab **Menu → + Tambah menu**; tombol **Simpan & tambah lagi** mempercepat input banyak menu.
- Cadangkan menu lewat Atur → Salin data menu setelah selesai mengisi.
- Bluetooth di iPhone/iPad belum didukung Safari; pakai tablet Android atau PC untuk printer Bluetooth.

## Cetak penjualan per produk

Di **Laporan → Penjualan per produk**, pilih periode (Hari ini, Kemarin, 7 hari terakhir, Bulan ini, Bulan lalu). Tabel menampilkan nama produk, jumlah terjual, dan pendapatannya, dipisah Kafe dan Ice Cream. Angka sudah dikurangi refund. Ketuk **Cetak** untuk melihat contoh struk lalu cetak ke printer thermal: daftar produk, subtotal per bagian, jumlah item, jumlah transaksi, dan TOTAL PENDAPATAN.

## Simpan data di cloud (Supabase)

Data kasir (menu, transaksi, stok, shift, pengeluaran, refund, akun kasir, pengaturan) bisa disimpan juga di Supabase project **kasir-batang-garing**. Tabelnya `kasir_data` (lihat `supabase/schema.sql`), dilindungi Row Level Security: setiap akun cloud hanya bisa membaca dan menulis datanya sendiri.

1. Buka kasir sebagai pemilik → **Atur → Simpan data di cloud**.
2. Pertama kali: isi email dan kata sandi, ketuk **Buat akun baru**, lalu klik link konfirmasi di email dari Supabase. Setelah itu ketuk **Masuk & sinkron**.
3. Sinkron berjalan otomatis beberapa detik setelah ada perubahan dan setiap 30 detik. Saat offline, kasir tetap jalan dan data dikirim begitu internet kembali.
4. Perangkat baru (tablet kedua, HP, laptop): di layar **Buat akun pemilik**, ketuk **Data kasir sudah ada di cloud? Ambil dari Supabase**, lalu masuk dengan akun cloud yang sama. Akun kasir dan PIN ikut terunduh.

Kalau dua perangkat mengubah catatan yang sama, perubahan terakhir yang menang.

## Pantau kamera (CCTV tersembunyi via Supabase)
- Selama aplikasi kasir terbuka dan tablet tidak terkunci, kamera tablet memotret ±1 gambar/detik dan menyiarkannya lewat Supabase Realtime (channel `cam-<id akun cloud>`). Gambar tidak disimpan di database, hanya terlihat saat ditonton.
- Pemilik menontonnya di **aplikasi Monitor** di HP, buka tab **Kamera**. Monitor bergabung ke channel hanya saat tab Kamera dibuka (hemat data). Karena Monitor memuat halaman dari GitHub Pages, tab Kamera langsung muncul tanpa pasang ulang APK Monitor.
- Pengaturan tersembunyi di tablet: **Atur → Data**, ketuk baris info penyimpanan **7 kali**, lalu masukkan kata sandi pemilik. Di panel itu kamera bisa diaktif/matikan, pilih kamera depan/belakang, dan atur jeda.
- Syarat: akun cloud Supabase tersambung (sama antara tablet dan Monitor). Hanya aktif saat aplikasi kasir di depan dan layar tidak terkunci (hemat baterai saat tidak dipakai), dan tidak bentrok dengan pindai QR. Beri tahu karyawan bahwa area kasir dipantau kamera.
