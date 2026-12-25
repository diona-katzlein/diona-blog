---
title: "Proxmox Backup Server: Kapan Layak Dipakai, Cara Kerja Dedup, Enkripsi, dan Verifikasi"
description: "Proxmox Backup Server layak dipakai bila kamu membackup banyak VM dan container secara berkala. Tiga fitur penentunya adalah deduplikasi, enkripsi sisi klien, dan verifikasi integritas — ini cara kerjanya dan cara memulainya dengan aman."
author: "Duscha Olya Arta Anas"
date: "2026-12-25"
category: "Tutorial"
tags: ["proxmox", "proxmox-backup-server", "backup", "virtualisasi", "tutorial"]
slug: "proxmox-backup-server-memilih-dedup-encryption-verification"
faq:
  - q: "Apa beda Proxmox Backup Server dengan vzdump biasa?"
    a: "vzdump menulis arsip backup utuh ke storage tujuan, misalnya NFS atau disk lokal. Proxmox Backup Server (PBS) adalah server backup khusus yang menyimpan backup sebagai potongan data (chunk) terdeduplikasi, mendukung enkripsi sisi klien, dan bisa memverifikasi integritas backup secara terjadwal."
  - q: "Apakah backup di Proxmox Backup Server terenkripsi?"
    a: "Bisa, dengan enkripsi sisi klien: data dienkripsi di sisi Proxmox VE sebelum dikirim, sehingga server PBS hanya menyimpan data terenkripsi. Konsekuensinya, kunci enkripsi dipegang pengguna — bila kunci hilang, backup tidak bisa dibaca lagi, jadi kunci wajib disimpan terpisah dari server backup."
  - q: "Bisakah Proxmox Backup Server dipasang di host yang sama dengan Proxmox VE?"
    a: "Secara teknis bisa untuk belajar, tetapi tidak disarankan untuk backup sungguhan. Bila host atau disk yang sama rusak, VM dan backup-nya hilang bersamaan. PBS sebaiknya berjalan di mesin atau storage terpisah dari host Proxmox VE."
  - q: "Seberapa sering verifikasi backup PBS perlu dijalankan?"
    a: "Jadwalkan verify job secara berkala, misalnya mingguan, agar kerusakan data (bit rot) terdeteksi sebelum backup dibutuhkan. Lengkapi dengan prune untuk retensi, garbage collection untuk membersihkan chunk yang tidak terpakai, dan uji restore berkala."
---

# Proxmox Backup Server: Kapan Layak Dipakai, Cara Kerja Dedup, Enkripsi, dan Verifikasi

Proxmox Backup Server (PBS) layak dipakai bila kamu membackup banyak VM dan container secara berkala dan ingin retensi panjang tanpa ruang penyimpanan membengkak. Tiga fitur penentunya adalah **deduplikasi** yang menghemat ruang, **enkripsi sisi klien** yang menjaga isi backup tetap privat, dan **verifikasi integritas** yang memastikan backup benar-benar bisa dipulihkan. Bila kamu hanya punya satu-dua VM dan backup sesekali, vzdump ke storage biasa mungkin sudah cukup.

Artikel ini membahas cara kerja ketiganya, syarat penempatan yang benar, dan alur memulai yang aman. Kalau kamu masih mencampuradukkan snapshot dan backup, baca dulu [snapshot vs backup di Proxmox](https://baca.readme.id/blog/proxmox-snapshot-vs-backup-yang-sering-salah.html) — snapshot bukan pengganti keduanya.

## Apa Itu PBS, dan Bedanya dengan vzdump

vzdump adalah alat backup bawaan Proxmox VE. Hasilnya berupa arsip backup utuh per VM atau container yang ditulis ke storage tujuan: disk lokal, NFS, SMB, atau storage lain yang terdaftar di PVE. Sederhana dan cukup untuk banyak kebutuhan, tetapi setiap backup pada dasarnya salinan penuh, sehingga retensi panjang cepat memakan ruang.

PBS adalah server backup khusus dari ekosistem Proxmox yang memang dirancang sebagai tujuan backup PVE. Alih-alih menerima arsip utuh, PBS menerima data backup dalam bentuk potongan-potongan kecil bernama chunk, menyimpannya di datastore, dan mengelola retensi, verifikasi, serta pembersihan ruang secara terpusat. Dari sisi PVE, PBS ditambahkan sebagai storage, lalu jadwal backup dibuat seperti biasa.

## Deduplikasi: Kenapa Retensi Panjang Jadi Masuk Akal

Inti penghematan PBS ada pada deduplikasi berbasis chunk. Data backup dipecah menjadi potongan-potongan, dan setiap potongan hanya disimpan sekali. Bila backup hari ini dan kemarin sebagian besar isinya sama — dan pada VM yang berjalan normal memang begitu — potongan yang tidak berubah tidak ditulis ulang; PBS cukup mencatat bahwa backup baru merujuk potongan yang sama.

Dampak praktisnya dua. Pertama, backup berikutnya jauh lebih ringan ditulis karena hanya potongan yang berubah yang benar-benar dikirim dan disimpan. Kedua, menyimpan banyak titik retensi — harian, mingguan, bulanan — tidak lagi berarti mengalikan ukuran VM sebanyak titik tersebut. Inilah yang membuat strategi retensi berlapis realistis di homelab maupun kantor kecil.

Perlu dicatat, deduplikasi bukan kompresi ajaib untuk semua data. Data yang sudah terenkripsi atau terkompresi dari sananya, misalnya arsip media di dalam VM, memang tidak banyak menyusut. Keuntungan terbesar terasa pada banyak VM dengan sistem operasi dan aplikasi yang mirip.

## Enkripsi Sisi Klien: Kunci di Tanganmu, Risiko Juga

PBS mendukung enkripsi sisi klien. Artinya, data dienkripsi di sisi Proxmox VE sebelum dikirim ke PBS, dan PBS hanya menyimpan hasil enkripsinya. Bahkan bila seseorang mengakses datastore PBS, isi backup tidak bisa dibaca tanpa kunci.

Konsekuensinya harus dipahami sejak awal: **kunci enkripsi dipegang pengguna, dan kunci hilang berarti backup tidak terbaca** — tidak ada tombol reset, tidak ada pihak yang bisa membukakannya untukmu. Karena itu:

- Simpan salinan kunci di tempat terpisah dari PBS dan dari host PVE, misalnya password manager dan salinan luring yang aman.
- Uji restore dengan kunci tersebut sebelum mengandalkan backup terenkripsi untuk data penting.
- Perlakukan kunci seperti kata sandi utama: siapa pun yang memegangnya bisa membaca backup.

Enkripsi terutama penting bila datastore berada di lokasi yang tidak sepenuhnya kamu kendalikan, misalnya server sewaan atau storage bersama. Untuk PBS di jaringan lokal sendiri, enkripsi tetap nilai tambah, asal pengelolaan kuncinya disiplin.

## Verifikasi, Prune, dan Garbage Collection

Backup yang tidak pernah diperiksa hanyalah harapan. PBS menyediakan tiga pekerjaan pemeliharaan yang sebaiknya semuanya terjadwal:

- **Verify job** memeriksa integritas chunk di datastore, sehingga kerusakan data yang diam-diam terjadi (bit rot) terdeteksi lebih awal, bukan saat restore darurat.
- **Prune** menerapkan kebijakan retensi: berapa backup harian, mingguan, dan bulanan yang dipertahankan per VM atau container. Backup di luar kebijakan ditandai untuk dihapus.
- **Garbage collection (GC)** membersihkan chunk yang sudah tidak dirujuk backup mana pun setelah prune, sehingga ruang benar-benar kembali.

Urutan sehatnya: backup terjadwal dari PVE, prune sesuai retensi, GC berkala untuk merebut kembali ruang, dan verify berkala untuk memastikan yang tersisa masih utuh. Semua ini bisa dijadwalkan dari antarmuka PBS, jadi tidak ada alasan membiarkannya manual.

## Syarat dan Penempatan yang Benar

Aturan terpenting: **PBS jangan tinggal di disk atau host yang sama dengan VM yang dibackup.** Bila host PVE atau disknya mati, backup ikut hilang — persis kegagalan yang ingin dicegah backup. Penempatan yang masuk akal:

- Mesin terpisah, bisa server lama, mini PC, atau VM di host lain, dengan datastore di disk yang sehat.
- Jaringan yang cukup cepat antara PVE dan PBS, karena backup pertama selalu mengirim data penuh; backup berikutnya ringan berkat deduplikasi.
- Akses PBS dibatasi: akun khusus untuk PVE, kata sandi kuat, dan bila memungkinkan akses administrasi hanya dari jaringan manajemen. Prinsip yang sama seperti [hardening SSH server Linux](https://baca.readme.id/blog/cara-hardening-ssh-server-linux-kunci-ed25519.html) berlaku di sini: layanan backup adalah target bernilai tinggi bagi penyerang, karena menguasainya berarti bisa menghapus jalan pulangmu saat insiden.

Untuk belajar, PBS boleh saja dipasang sebagai VM di host yang sama. Untuk backup sungguhan, pisahkan.

## Alur Memulai yang Aman

1. **Pasang PBS** di mesin terpisah, lalu buat datastore pada disk tujuan backup.
2. **Buat akun/token khusus** di PBS untuk dipakai PVE, jangan memakai akun administrator untuk backup harian.
3. **Hubungkan PVE ke PBS** dengan menambahkan PBS sebagai storage, lalu uji koneksinya.
4. **Buat jadwal backup** untuk VM dan container penting, mulai dari yang paling kritis. Aktifkan enkripsi bila memang dibutuhkan, dan langsung amankan kuncinya di tempat terpisah.
5. **Atur retensi (prune)** sejak awal, misalnya kombinasi harian dan mingguan sesuai ruang yang tersedia.
6. **Jadwalkan verify dan garbage collection** secara berkala di PBS.
7. **Uji restore**: pulihkan satu file dari backup (file-level restore) dan satu VM penuh ke lokasi uji. Backup dianggap ada hanya setelah restore terbukti jalan.

Dokumentasi resmi PBS di [pbs.proxmox.com/docs](https://pbs.proxmox.com/docs/) adalah rujukan utama untuk detail pemasangan dan konfigurasi.

## Kapan vzdump Sederhana Sudah Cukup

PBS bukan kewajiban. vzdump ke storage terpisah sudah memadai bila VM kamu sedikit, jadwal backup jarang, retensi pendek, dan ruang penyimpanan bukan masalah. PBS mulai terasa manfaatnya ketika jumlah VM bertambah, retensi ingin panjang, atau kamu ingin verifikasi integritas dan enkripsi yang terkelola rapi. Memaksakan PBS tanpa disiplin kunci dan uji restore justru menambah kompleksitas tanpa menambah keamanan.

## Kesalahan Umum yang Perlu Dihindari

- **Datastore di disk yang sama dengan VM.** Satu kegagalan disk menghapus semuanya sekaligus.
- **Enkripsi aktif, kunci tidak diamankan.** Backup terenkripsi tanpa kunci sama saja tidak punya backup.
- **Retensi tanpa prune dan GC.** Datastore penuh perlahan sampai backup gagal ditulis.
- **Tidak pernah verify dan uji restore.** Kerusakan baru ketahuan saat darurat, ketika sudah terlambat.
- **Akun administrator dipakai untuk semua.** Bila kredensial PVE bocor, penyerang bisa menghapus backup dari PBS.

Kesimpulannya, PBS adalah pilihan tepat bila backup Proxmox-mu sudah menjadi rutinitas banyak VM: deduplikasi membuat retensi panjang terjangkau, enkripsi sisi klien menjaga privasi isi backup, dan verifikasi terjadwal memastikan backup layak dipulihkan. Syaratnya tiga dan tidak bisa ditawar: tempatkan terpisah dari host PVE, amankan kunci enkripsi, dan buktikan dengan uji restore.
