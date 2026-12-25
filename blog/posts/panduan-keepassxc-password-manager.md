---
title: "Panduan KeePassXC: Password Manager Gratis dengan Database Lokal Terenkripsi"
description: "KeePassXC adalah password manager gratis dan open source yang menyimpan semua kata sandi dalam satu file database terenkripsi di perangkat kamu sendiri, tanpa akun cloud. Panduan ini membahas cara membuat database, mengatur master passphrase, sampai backup yang aman."
author: "Duscha Olya Arta Anas"
date: "2026-12-25"
category: "Tutorial"
tags: ["keepassxc", "password-manager", "keamanan", "tutorial"]
slug: "panduan-keepassxc-password-manager"
faq:
  - q: "Apakah KeePassXC gratis dan aman digunakan?"
    a: "Ya. KeePassXC gratis dan open source, dan database-nya tersimpan sebagai file terenkripsi di perangkat kamu sendiri. Keamanannya sangat bergantung pada kekuatan master passphrase dan kebiasaan backup kamu."
  - q: "Apa yang terjadi kalau saya lupa master passphrase KeePassXC?"
    a: "Database tidak bisa dibuka dan tidak ada tombol reset, karena tidak ada server yang menyimpan salinan kunci kamu. Itulah sebabnya master passphrase harus ditulis dan disimpan di tempat fisik yang aman."
  - q: "Apakah KeePassXC bisa dipakai di HP dan laptop sekaligus?"
    a: "Bisa, dengan menyinkronkan file database .kdbx antar perangkat, misalnya lewat layanan cloud yang kamu percaya atau Syncthing. Di HP, gunakan aplikasi kompatibel format KDBX dari sumber resmi."
  - q: "Apa beda KeePassXC dengan password manager cloud?"
    a: "Password manager cloud menyimpan brankas di server penyedia dan biasanya menyediakan akun serta sinkronisasi otomatis. KeePassXC menyimpan brankas sebagai file lokal, jadi kamu yang memegang file dan tanggung jawab backup-nya."
---

# Panduan KeePassXC: Password Manager Gratis dengan Database Lokal Terenkripsi

KeePassXC adalah password manager gratis dan open source yang menyimpan semua kata sandi kamu dalam satu file database terenkripsi di perangkat kamu sendiri. Tidak ada akun cloud bawaan dan tidak ada server perusahaan yang memegang brankasmu. Kamu cukup mengingat satu master passphrase untuk membuka semuanya.

Model ini cocok untuk kamu yang ingin kendali penuh atas file kata sandi, nyaman mengelola backup sendiri, dan tidak keberatan mengatur sinkronisasi antar perangkat secara manual. Sebaliknya, kalau kamu butuh berbagi kata sandi keluarga yang serba otomatis dan pemulihan akun yang mudah, password manager cloud mungkin lebih praktis. Perbandingan memilihnya dibahas di artikel [panduan memilih password manager untuk keluarga](https://baca.readme.id/blog/panduan-memilih-password-manager-untuk-keluarga.html).

## Langkah 1: Unduh dari Situs Resmi

Unduh KeePassXC hanya dari [keepassxc.org](https://keepassxc.org/). Jangan mengambil installer dari situs unduhan pihak ketiga, karena password manager adalah aplikasi yang paling tidak boleh berasal dari sumber meragukan. Setelah terpasang, buka aplikasinya dan pilih **Create new database** untuk membuat database baru.

## Langkah 2: Buat Database .kdbx

KeePassXC menyimpan brankasmu dalam satu file berformat `.kdbx`. Saat membuat database, kamu akan diminta menentukan nama database dan lokasi penyimpanan file. Simpan file ini di folder yang jelas dan mudah kamu backup, misalnya folder dokumen khusus, bukan di folder unduhan yang sering dibersihkan.

Pengaturan enkripsi bawaan sudah memadai untuk penggunaan umum, jadi kamu tidak perlu mengutak-atiknya kecuali paham betul dampaknya. Yang jauh lebih menentukan keamanan adalah langkah berikutnya: master passphrase.

## Langkah 3: Buat Master Passphrase yang Kuat

Master passphrase adalah satu-satunya kunci pembuka database. Gunakan frasa panjang yang terdiri dari beberapa kata acak yang tidak berhubungan, ditambah angka atau simbol bila mau. Frasa panjang lebih mudah diingat manusia, tetapi jauh lebih sulit ditebak mesin dibanding kata sandi pendek yang rumit.

Dua hal yang wajib kamu pahami. Pertama, **tidak ada reset password** di KeePassXC. Kalau master passphrase lupa dan tidak ada catatan, database tidak bisa dibuka lagi oleh siapa pun, termasuk pengembangnya. Kedua, karena itu tulislah master passphrase di kertas dan simpan di tempat fisik yang aman, misalnya amplop tertutup di laci terkunci. Catatan kertas di rumah jauh lebih aman daripada file teks polos di laptop yang sama.

Untuk lapisan tambahan, KeePassXC mendukung key file dan kunci keamanan perangkat keras seperti YubiKey sebagai faktor pembuka pendamping. Ini opsional. Aktifkan hanya setelah kamu paham cara backup-nya, karena kehilangan key file tanpa salinan sama akibatnya dengan lupa master passphrase.

## Langkah 4: Isi Entri dan Gunakan Generator

Setelah database terbuka, buat entri untuk tiap akun: judul layanan, username, kata sandi, dan URL. Gunakan **generator password** bawaan KeePassXC untuk membuat kata sandi acak yang panjang dan unik untuk setiap layanan. Inilah tujuan utama password manager: satu layanan bocor tidak membuka layanan lain.

Kalau kamu belum yakin akun mana yang pernah bocor, cek dulu dengan panduan [cara cek apakah email kamu bocor di data breach](https://baca.readme.id/blog/cara-cek-email-bocor-data-breach-have-i-been-pwned.html), dan baca penjelasan [apakah Have I Been Pwned aman](https://baca.readme.id/blog/have-i-been-pwned-apakah-aman.html) sebelum memasukkan email ke layanan pengecekan mana pun. Prioritaskan mengganti kata sandi akun yang terbukti bocor dan akun penting seperti email utama serta perbankan.

## Langkah 5: Aktifkan Integrasi Browser

KeePassXC bisa mengisi formulir login di browser melalui ekstensi resmi **KeePassXC-Browser**. Aktifkan dulu integrasi browser di pengaturan KeePassXC, lalu pasang ekstensinya dari toko ekstensi resmi browser kamu dan hubungkan keduanya. Saat pertama kali terhubung, KeePassXC akan meminta persetujuan dan memberi nama koneksi tersebut.

Biasakan memeriksa nama domain sebelum menyetujui pengisian otomatis. Ekstensi membantu mencocokkan URL entri dengan situs yang dibuka, tetapi kewaspadaanmu tetap lapisan terakhir melawan situs phishing yang mirip aslinya.

## Langkah 6: Sinkronisasi Antar Perangkat dengan Hati-hati

Karena database hanya berupa satu file, kamu bisa menyinkronkannya antar perangkat lewat layanan cloud yang kamu percaya, Syncthing, atau memindahkannya manual. Di HP, gunakan aplikasi yang kompatibel dengan format KDBX dan unduh dari sumber resmi.

Risiko utama sinkronisasi file adalah konflik: database diubah di dua perangkat pada waktu berdekatan, lalu salah satu versi menimpa versi lain. Untuk mengurangi risiko ini, gunakan layanan dengan fitur riwayat versi (version history), hindari membuka dan mengubah database bersamaan di banyak perangkat, dan selalu simpan salinan cadangan sebelum melakukan perubahan besar.

## Langkah 7: Backup Database Secara Sederhana

File `.kdbx` yang hilang berarti semua kata sandi hilang, jadi backup bukan pilihan. Terapkan pola 3-2-1 sederhana: simpan tiga salinan database, di dua media berbeda, dengan satu salinan di lokasi lain. Contoh praktisnya: file utama di laptop, salinan di flashdisk atau hard disk eksternal, dan satu salinan terenkripsi di cloud.

Uji backup-mu sesekali dengan membuka salinannya. Backup yang belum pernah diuji hanya memberi rasa aman palsu, dan baru ketahuan rusak saat kamu paling membutuhkannya.

## Kebiasaan Keamanan Sehari-hari

Aktifkan **auto-lock** agar database terkunci otomatis setelah beberapa menit tidak dipakai atau saat komputer tidur. Atur juga agar clipboard dibersihkan otomatis setelah kata sandi disalin, sehingga kata sandi tidak tertinggal dan ikut tertempel di tempat lain. Terakhir, kunci database secara manual setiap selesai menggunakannya, terutama di komputer yang dipakai bergantian.

## Kesimpulan

KeePassXC memberi kamu brankas kata sandi yang benar-benar kamu pegang sendiri: gratis, open source, terenkripsi, dan tanpa akun cloud. Harga dari kendali itu adalah tanggung jawab: master passphrase yang kuat dan tercatat aman, sinkronisasi yang hati-hati, serta backup yang teruji. Kalau tiga hal itu kamu jalankan, KeePassXC adalah fondasi keamanan akun yang sangat solid.
