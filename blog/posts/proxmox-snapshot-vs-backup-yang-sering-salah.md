---
title: "Snapshot vs Backup di Proxmox: Kesalahan yang Paling Sering Terjadi"
description: "Snapshot di Proxmox VE bukan backup: snapshot hidup di storage yang sama dan bergantung pada disk induk, sedangkan backup adalah salinan mandiri yang bisa dipulihkan walau host atau storage mati. Ini perbedaan, tabel perbandingan, dan alur aman sebelum upgrade."
author: "Duscha Olya Arta Anas"
date: "2026-12-25"
category: "Tutorial"
tags: ["proxmox", "backup", "snapshot", "virtualisasi", "tutorial"]
slug: "proxmox-snapshot-vs-backup-yang-sering-salah"
faq:
  - q: "Apakah snapshot Proxmox bisa menggantikan backup?"
    a: "Tidak. Snapshot menyimpan selisih perubahan di storage yang sama dan bergantung pada disk induk VM atau container. Kalau storage atau host rusak, snapshot ikut hilang bersama data aslinya. Backup adalah salinan mandiri yang tetap bisa dipulihkan dari media lain."
  - q: "Kapan snapshot tepat digunakan?"
    a: "Snapshot tepat untuk titik balik jangka pendek, misalnya sebelum upgrade, patch, atau eksperimen konfigurasi. Buat snapshot, lakukan perubahan, uji hasilnya, lalu hapus snapshot setelah sistem terbukti stabil."
  - q: "Berapa lama snapshot boleh disimpan?"
    a: "Sesingkat mungkin, idealnya hitungan jam sampai beberapa hari. Semakin lama snapshot hidup, semakin besar ruang yang dipakai rantai deltasnya dan semakin berat beban baca-tulis storage, terutama bila banyak snapshot bertumpuk."
  - q: "Apa beda vzdump dan Proxmox Backup Server?"
    a: "vzdump adalah alat backup bawaan Proxmox VE yang menulis arsip backup ke storage tujuan. Proxmox Backup Server (PBS) adalah server backup khusus dengan deduplikasi, enkripsi sisi klien, dan verifikasi integritas, sehingga lebih efisien untuk backup berkala banyak VM."
---
# Snapshot vs Backup di Proxmox: Kesalahan yang Paling Sering Terjadi

Jawaban singkatnya: **snapshot bukan backup.** Snapshot di Proxmox VE adalah titik balik jangka pendek yang hidup di storage yang sama dengan disk VM atau container dan bergantung penuh pada disk induknya. Backup adalah salinan data yang mandiri, tersimpan sebagai arsip terpisah, dan bisa dipulihkan walaupun host atau storage aslinya mati total. Menganggap snapshot sebagai backup adalah kesalahan paling umum di homelab maupun server produksi kecil, dan biasanya baru ketahuan saat storage benar-benar rusak.

## Cara Kerja Snapshot: Selisih Perubahan, Bukan Salinan

Saat kamu membuat snapshot, Proxmox tidak menyalin seluruh disk VM. Yang disimpan adalah mekanisme *copy-on-write*: blok data lama dipertahankan, dan perubahan baru ditulis ke lapisan delta. Keadaan disk pada saat snapshot bisa direkonstruksi dari gabungan disk induk dan rantai delta tersebut.

Konsekuensinya ada tiga. Pertama, snapshot sangat cepat dibuat karena tidak ada penyalinan besar. Kedua, snapshot tidak bisa berdiri sendiri — tanpa disk induk dan rantai deltanya, isinya tidak utuh. Ketiga, semakin lama snapshot dibiarkan dan semakin banyak perubahan terjadi, semakin besar ruang yang dimakan delta dan semakin panjang rantai yang harus dibaca storage. Snapshot yang berumur berbulan-bulan bisa membuat performa VM menurun dan ruang storage membengkak tanpa terasa.

## Kapan Snapshot Tepat Dipakai

Snapshot adalah alat yang bagus untuk satu tujuan: **titik balik sebelum perubahan berisiko**. Contoh pemakaian yang benar:

- Sebelum upgrade sistem operasi atau aplikasi di dalam VM.
- Sebelum mengubah konfigurasi yang sulit dibatalkan, misalnya migrasi database.
- Sebelum eksperimen yang hasilnya belum pasti.

Polanya selalu sama: buat snapshot, lakukan perubahan, uji hasilnya, lalu **hapus snapshot setelah sistem terbukti stabil**. Rollback snapshot memang cepat, tetapi itu keuntungan untuk jendela perubahan yang pendek, bukan alasan menyimpannya lama-lama. Di GUI Proxmox VE, snapshot dibuat dari menu Snapshots pada VM atau container; lewat CLI, perintahnya misalnya `qm snapshot <vmid> <nama-snapshot>` untuk VM.

## Kapan Backup Wajib Ada

Backup menjawab pertanyaan yang berbeda: "kalau host ini mati sekarang, data saya bisa kembali atau tidak?" Backup yang benar punya ciri berikut:

- **Mandiri.** Arsip backup tidak bergantung pada disk induk, jadi bisa dipulihkan ke host lain.
- **Di luar host.** Salinan yang hanya ada di disk yang sama dengan VM akan ikut hilang saat disk itu rusak. Prinsip 3-2-1 adalah pegangan yang baik: tiga salinan data, di dua media berbeda, satu di lokasi terpisah.
- **Terjadwal dan berretensi.** Backup manual yang mengandalkan ingatan akan bolong. Jadwalkan backup berkala, misalnya dengan vzdump bawaan Proxmox VE ke storage terpisah, atau ke [Proxmox Backup Server](https://baca.readme.id/blog/proxmox-backup-server-memilih-dedup-encryption-verification.html) yang menyediakan deduplikasi, enkripsi, dan verifikasi integritas.
- **Pernah diuji restore.** Backup yang belum pernah dipulihkan adalah harapan, bukan jaminan.

Perintah backup manual lewat CLI contohnya `vzdump <vmid> --storage <nama-storage> --mode snapshot`. Perhatikan: mode snapshot di vzdump hanya cara agar VM tetap berjalan selama backup diambil; hasil akhirnya tetap arsip backup mandiri, bukan snapshot yang menempel di disk.

## Tabel Perbandingan Snapshot vs Backup

| Aspek | Snapshot | Backup |
|---|---|---|
| Lokasi | Storage yang sama dengan disk VM | Media terpisah, idealnya di luar host |
| Ketergantungan | Bergantung pada disk induk dan rantai delta | Salinan mandiri, bisa dipindah host |
| Kecepatan rollback | Sangat cepat | Lebih lambat, perlu proses restore |
| Tahan kegagalan storage/host | Tidak, ikut hilang | Ya, selama salinan di media lain utuh |
| Retensi yang wajar | Jam sampai beberapa hari | Mingguan sampai bulanan sesuai kebutuhan |
| Tujuan utama | Titik balik sebelum perubahan | Pemulihan bencana dan riwayat data |

## Kesalahan yang Sering Terjadi

**Snapshot berbulan-bulan.** Awalnya "buat jaga-jaga", lalu dilupakan. Rantai delta terus tumbuh, storage penuh, dan menghapus snapshot tua yang besar bisa membebani storage dalam waktu lama.

**Backup di disk yang sama.** Arsip vzdump disimpan di storage lokal host yang sama dengan VM-nya. Saat disk host rusak, VM dan backup-nya hilang bersamaan. Ini hanya sedikit lebih baik daripada tidak backup sama sekali.

**Tidak pernah uji restore.** File backup terlihat ada dan ukurannya masuk akal, tetapi belum tentu bisa dipulihkan. Uji restore ke VM sementara secara berkala, dan catat berapa lama prosesnya.

**Mengandalkan snapshot sebelum upgrade besar tanpa backup.** Snapshot membantu kalau upgrade gagal di tengah jalan, tetapi tidak membantu kalau storage bermasalah saat proses itu berlangsung.

## Alur Aman Sebelum Upgrade

Gabungkan keduanya sesuai fungsinya:

1. Pastikan backup terakhir VM berhasil dan, bila memungkinkan, sudah terverifikasi.
2. Buat snapshot sesaat sebelum upgrade dimulai.
3. Lakukan upgrade dan uji layanan yang berjalan di VM.
4. Kalau bermasalah, rollback ke snapshot. Kalau stabil, hapus snapshot dan biarkan backup terjadwal berikutnya mengambil keadaan baru.

Dengan alur ini, snapshot memberi jalan mundur yang cepat untuk kesalahan perubahan, sedangkan backup memberi jalan pulang kalau yang rusak adalah infrastrukturnya. Sambil membenahi kebiasaan backup, sekalian perkuat akses host-nya, misalnya dengan [hardening SSH server Linux memakai kunci Ed25519](https://baca.readme.id/blog/cara-hardening-ssh-server-linux-kunci-ed25519.html), karena host virtualisasi yang jebol berarti semua VM di dalamnya ikut terancam.

## Kesimpulan

Snapshot dan backup bukan pilihan salah satu; keduanya alat berbeda untuk risiko berbeda. Snapshot untuk perubahan yang akan segera diuji dan dibatalkan bila gagal, backup untuk bencana yang tidak bisa dijadwalkan. Kalau hari ini VM pentingmu hanya dilindungi snapshot, itu bukan perlindungan — itu penundaan masalah. Jadwalkan backup ke media di luar host, uji restore-nya, dan biarkan snapshot kembali ke tugas aslinya: berumur pendek. Rujukan resmi cara kerja keduanya bisa dibaca di [dokumentasi Proxmox VE](https://pve.proxmox.com/pve-docs/).
