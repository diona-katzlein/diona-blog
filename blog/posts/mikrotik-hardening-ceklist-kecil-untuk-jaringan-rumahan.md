---
title: "Hardening MikroTik untuk Jaringan Rumahan: Ceklist Kecil yang Berdampak Besar"
description: "Router MikroTik di rumah tidak perlu konfigurasi rumit untuk jadi jauh lebih aman: backup dulu, update RouterOS, matikan layanan yang tidak perlu, kunci akses manajemen dari internet, dan rapikan Wi-Fi. Ini ceklist kecilnya, berurutan dan aman dikerjakan sendiri."
author: "Duscha Olya Arta Anas"
date: "2026-12-25"
category: "Tutorial"
tags: ["mikrotik", "routeros", "hardening", "jaringan", "tutorial"]
slug: "mikrotik-hardening-ceklist-kecil-untuk-jaringan-rumahan"
faq:
  - q: "Apa langkah hardening MikroTik pertama yang harus dilakukan?"
    a: "Backup konfigurasi dulu, lalu update RouterOS ke versi stabil terbaru. Backup membuatmu bisa kembali ke kondisi semula bila ada langkah yang keliru, dan update menutup celah keamanan yang sudah diketahui."
  - q: "Apakah Winbox dan SSH MikroTik boleh dibuka dari internet?"
    a: "Sebaiknya tidak. Akses manajemen seperti Winbox, SSH, dan WebFig idealnya hanya bisa dijangkau dari jaringan lokal atau lewat VPN. Membukanya langsung ke internet membuat router jadi sasaran percobaan login otomatis."
  - q: "Apakah mengganti port Winbox atau SSH membuat router aman?"
    a: "Tidak secara mendasar. Port yang tidak standar hanya mengurangi kebisingan dari pemindaian otomatis, bukan menggantikan password kuat, pembatasan akses, dan firewall. Anggap itu lapisan tambahan kecil, bukan benteng utama."
  - q: "Layanan apa saja yang sebaiknya dimatikan di MikroTik rumahan?"
    a: "Umumnya telnet, FTP, API, dan bandwidth-test bila tidak dipakai, serta akses www atau WebFig dari sisi WAN. Prinsipnya sederhana: layanan yang tidak digunakan sebaiknya tidak berjalan."
---

# Hardening MikroTik untuk Jaringan Rumahan: Ceklist Kecil yang Berdampak Besar

Router MikroTik di rumah, kos, atau UMKM kecil tidak butuh konfigurasi kelas data center untuk jadi jauh lebih aman. Yang paling berdampak justru ceklist kecil: **backup konfigurasi, update RouterOS, ganti kredensial admin, matikan layanan yang tidak perlu, jangan expose akses manajemen ke internet, rapikan firewall dasar dan Wi-Fi.** Enam hal itu menutup sebagian besar pintu yang paling sering dicoba dari luar.

Kerjakan berurutan saat kamu di rumah dan terhubung ke jaringan lokal, bukan dari jauh, supaya tidak mengunci diri sendiri di tengah jalan.

## 1. Backup Konfigurasi Dulu, Sebelum Mengubah Apa Pun

Ini langkah yang paling sering dilewati dan paling menyesal belakangan. MikroTik punya dua bentuk backup yang saling melengkapi:

- **File backup** (`.backup`): salinan konfigurasi untuk dipulihkan ke perangkat yang sama. Buat lewat menu **Files > Backup** di Winbox, atau perintah:

```
/system backup save name=sebelum-hardening
```

- **Export** (`.rsc`): konfigurasi dalam bentuk teks perintah RouterOS, enak dibaca, dibandingkan, dan dipindah ke perangkat lain:

```
/export file=sebelum-hardening
```

Unduh kedua file dari menu **Files** ke komputer atau HP. Jangan hanya menyimpannya di router: bila router di-reset, file di dalamnya ikut hilang.

## 2. Update RouterOS dan Firmware

Celah keamanan yang sudah dipublikasikan biasanya sudah ada perbaikannya di versi yang lebih baru. Periksa lewat **System > Packages > Check For Updates**, pilih channel **stable**, lalu unduh dan pasang. Router akan reboot, jadi lakukan saat jaringan tidak sedang dipakai untuk hal penting.

Setelah itu perbarui firmware lewat **System > Routerboard > Upgrade** bila tersedia, lalu reboot lagi. Bila perangkat sudah tidak menerima update, pertimbangkan penggantian.

## 3. Ganti Password Admin dan Buat User Sendiri

Password bawaan atau password yang sama dengan Wi-Fi adalah undangan terbuka. Buat user baru dengan nama kamu sendiri dan hak penuh, beri password panjang yang unik, lalu uji login dengan user baru itu sebelum menyentuh user lama. Di Winbox: **System > Users > +**, atau lewat terminal:

```
/user add name=adminrumah group=full password="frasa-sandi-panjang-yang-unik"
```

Setelah user baru terbukti bisa masuk, nonaktifkan user bawaan `admin` bila tidak dipakai lagi. Simpan password di password manager, bukan catatan tempel di router.

## 4. Matikan Layanan yang Tidak Perlu

Setiap layanan yang berjalan adalah pintu yang harus dijaga. Untuk pemakaian rumahan, beberapa layanan bawaan hampir tidak pernah dibutuhkan. Periksa di **IP > Services**, atau lewat terminal:

```
/ip service disable telnet,ftp,api,api-ssl
```

Telnet dan FTP tanpa enkripsi, API jarang dibutuhkan di rumah, dan bandwidth-test sebaiknya mati bila tidak menguji. Bila tidak memakai WebFig, matikan juga `www` dan `www-ssl`; bila dipakai, batasi hanya dari jaringan lokal, jangan pernah dari WAN.

Untuk layanan yang tetap dipakai, misalnya Winbox dan SSH, isi kolom **Available From** dengan subnet jaringan lokalmu saja, contohnya `192.168.88.0/24`, sesuaikan dengan alamat LAN yang kamu pakai. Dengan begitu, walau ada yang mencoba dari internet, layanan manajemen itu tidak menjawab.

## 5. Firewall Dasar: Manajemen Tidak Boleh Terlihat dari Internet

Konfigurasi bawaan MikroTik untuk rumahan sebenarnya sudah punya firewall dasar yang masuk akal, asal tidak diutak-atik sembarangan. Prinsip yang perlu kamu pastikan:

- Trafik masuk ke router dari WAN (**chain input**) pada dasarnya ditolak, kecuali yang merupakan balasan dari koneksi yang dimulai dari dalam (**established/related**) dan layanan yang memang sengaja kamu buka.
- Tidak ada aturan yang membuka Winbox, SSH, atau WebFig ke internet. Bila butuh akses dari luar rumah, gunakan VPN seperti WireGuard, bukan membuka port manajemen. Panduan memasangnya ada di artikel [cara setting WireGuard di MikroTik untuk akses server lokal](https://baca.readme.id/blog/cara-setting-wireguard-mikrotik-akses-server-lokal.html).
- **Port forwarding** hanya untuk layanan yang benar-benar perlu dijangkau dari luar, diarahkan ke perangkat yang tepat, dan dimatikan lagi bila sudah tidak dipakai. Setiap forwarding adalah pintu masuk ke jaringan rumahmu.
- **UPnP** sebaiknya mati di jaringan rumahan, kecuali ada kebutuhan spesifik. UPnP membiarkan aplikasi di dalam jaringan membuka port sendiri tanpa kamu sadari.

Bila kamu ingin melangkah lebih jauh, firewall MikroTik juga bisa dipakai untuk memblokir domain berbahaya di level jaringan, seperti dibahas di artikel [cara blokir domain C2 ClickFix dengan MikroTik](https://baca.readme.id/blog/cara-blokir-c2-domain-clickfix-mikrotik.html).

## 6. DNS: Jangan Jadi Open Resolver

Router yang menjawab DNS dari internet bisa disalahgunakan membanjiri pihak lain. Pastikan **Allow Remote Requests** di **IP > DNS** hanya melayani jaringan lokal dan firewall menolak permintaan DNS dari WAN.

Periksa juga DNS upstream: alamat asing yang tidak dikenal bisa jadi tanda konfigurasi diubah pihak lain. Kembalikan ke DNS pilihanmu dan ganti password admin.

## 7. Wi-Fi: Passphrase Kuat, WPS Mati, Tamu Terpisah

Wi-Fi adalah pintu masuk fisik ke jaringan rumah, jadi perlakukan sama seriusnya:

- Gunakan **WPA2** atau **WPA3** bila perangkat mendukung, dengan passphrase panjang yang tidak mudah ditebak dan berbeda dari password admin router.
- Matikan **WPS**, karena kemudahan menyambung dengan PIN atau tombol itu juga kemudahan bagi orang yang tidak berhak.
- Bila router mendukung, buat **SSID tamu** terpisah untuk pengunjung dan perangkat IoT seperti kamera atau smart TV, supaya mereka tidak satu jaringan dengan laptop dan penyimpanan datamu.

Setelah passphrase diganti, semua perangkat menyambung ulang; kerjakan saat koneksi tidak sedang kritis.

## 8. Ganti Port Bukan Keamanan Utama

Mengubah port Winbox atau SSH hanya mengurangi kebisingan pemindaian otomatis; pemindai serius tetap menemukannya. Pertahanan utamanya tetap pembatasan akses LAN/VPN, password kuat, layanan tak perlu mati, dan firewall rapi. Prinsip sama berlaku di server: [hardening SSH Linux dengan kunci Ed25519](https://baca.readme.id/blog/cara-hardening-ssh-server-linux-kunci-ed25519.html).

## 9. Logging dan Jadwal Cek Berkala

Di **System > Logging**, aturan bawaan sudah mencatat kejadian penting; periksa log saat ada yang terasa janggal, misalnya percobaan login gagal berulang.

Sebulan sekali luangkan lima menit memeriksa update, daftar user, dan memastikan tidak ada layanan atau port forwarding asing. Hardening adalah kebiasaan, bukan pekerjaan sekali selesai.

## 10. Uji dari Luar, pada Jaringan Sendiri

Terakhir, verifikasi dari sudut pandang internet: dari data seluler HP, periksa apakah port manajemen routermu terlihat terbuka. Yang diharapkan: tidak ada Winbox, SSH, WebFig, atau DNS yang menjawab dari luar. Uji hanya jaringan milikmu sendiri.

Bila masih ada yang terbuka, periksa aturan layanan/firewall yang membukanya, tutup, lalu uji lagi. Ingat urutan emasnya: backup dulu, ubah satu hal, uji, baru lanjut.
