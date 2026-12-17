---
title: "Menghubungkan Beberapa Akun AI Agent Lewat Bastion Bridge: Antrean Tugas, Mode AUTO Terbatas, dan Batas Persetujuan"
description: "Cara membagi tugas ke beberapa akun AI agent lewat antrean file di bastion host: klaim atomik, mode AUTO terbatas, persetujuan per tugas, paket pengetahuan bersama, dan verifikasi hasil sebelum dilaporkan."
author: "Isekai ID"
date: "2026-12-17"
category: "Tutorial"
tags: ["ai-agent", "multi-agent", "bastion", "otomasi", "arsitektur", "tutorial"]
slug: "multi-agent-ai-bastion-bridge-antrean-tugas"
faq:
  - q: "Bagaimana cara menghubungkan beberapa akun AI agent agar bisa berbagi tugas?"
    a: "Pakai antrean tugas di bastion host milik sendiri: akun koordinator menulis file tugas ke inbox, akun worker mengklaimnya secara atomik, mengerjakan, lalu menulis hasil ke outbox untuk diverifikasi koordinator sebelum dilaporkan dan diarsipkan."
  - q: "Apa itu mode AUTO terbatas untuk AI agent?"
    a: "Pemilik memberi otorisasi tetap tertulis sekali, lalu kategori aman seperti riset, membuat gambar, dokumen, tool, dan monitoring read-only langsung dikerjakan worker tanpa persetujuan per tugas. Kategori sensitif seperti menghapus, membayar, mengirim pesan keluar, mengubah akses, dan deploy produksi tetap wajib persetujuan pemilik."
  - q: "Kenapa ada AI agent yang menolak eksekusi otomatis dari antrean tugas?"
    a: "Karena persetujuan terbuka untuk tugas yang belum dilihat isinya berarti file antrean yang memberi perintah. Batas itu wajar dan harus dihormati: worker tersebut diberi peran spesialis per pesanan dengan persetujuan spesifik dari pemilik di chat-nya."
  - q: "Bagaimana pengetahuan disamakan antar-akun AI agent?"
    a: "Lewat paket pengetahuan bersama versi bertanggal di bastion (identitas, aturan peran, snapshot memori, tanpa secret) yang digabungkan worker tanpa menghapus memori lokalnya, ditambah akses read-only ke basis pengetahuan bersama. Ilmu baru dari worker kembali lewat file hasil untuk digabungkan koordinator."
---

# Menghubungkan Beberapa Akun AI Agent Lewat Bastion Bridge: Antrean Tugas, Mode AUTO Terbatas, dan Batas Persetujuan

**Jawaban singkat:** beberapa akun AI agent bisa bekerja sebagai satu tim lewat **antrean tugas di bastion host** milik sendiri. Akun koordinator menulis file tugas, akun worker mengklaim dan mengerjakannya, hasilnya kembali sebagai file untuk diverifikasi. Kategori aman bisa jalan dengan mode **AUTO terbatas** sesudah otorisasi tetap pemilik, sedangkan worker yang menolak eksekusi otomatis diberi peran **spesialis per pesanan** dengan persetujuan spesifik. Artikel ini membedah arsitektur dan pelajaran dari setup yang berjalan nyata.

## Masalahnya

Satu akun AI agent punya jatah eksekusi terjadwal yang terbatas. Audit
internal kami menemukan ribuan run per hari dari cron dan hook,
jauh di atas jatah harian akun. Sebagian bisa dipangkas dengan migrasi
cron ke event hook, tetapi kebutuhan jangka panjangnya jelas: beban
kerja perlu dibagi ke akun agent tambahan, tanpa kehilangan kendali,
catatan, dan verifikasi.

Pertanyaan berikutnya: bagaimana akun utama membagi tugas ke akun
agent lain, padahal tidak ada kendali langsung antar-akun?

## Solusi: antrean tugas di bastion host

Jawabannya bukan remote control, melainkan **antrean tugas di server
milik sendiri** (bastion host). Akun utama menulis file tugas,
akun worker membaca, mengklaim, mengerjakan, dan menulis hasil.
Semua tercatat sebagai file yang bisa diverifikasi.

```text
Akun utama (koordinator)
   │  menulis *.task.md
   ▼
Bastion host (server sendiri)
   ├── inbox/      hanya koordinator yang bisa menulis, worker membaca
   ├── claims/     klaim atomik per tugas (mkdir)
   ├── outbox/     hasil tugas + berkas pendukung
   ├── heartbeat/  status worker
   └── archive/    tugas + hasil yang sudah terverifikasi
   ▲
   │  SSH kunci publik, opsi restrict, user tanpa sudo
Akun worker (agent tambahan)
```

Prinsip keamanannya:

- Setiap worker punya user sistem sendiri di bastion, tanpa sudo,
  password terkunci, login hanya kunci publik dengan opsi `restrict`.
- Inbox hanya bisa ditulis koordinator. Worker tidak bisa mengarang
  tugas untuk dirinya sendiri.
- Klaim tugas atomik memakai pembuatan folder, sehingga dua worker
  tidak mengerjakan tugas yang sama.
- Hasil wajib kembali sebagai file di outbox. Koordinator
  memverifikasi (hash, log SSH, bukti eksternal) sebelum melaporkan
  ke pemilik dan mengarsipkan. Klaim worker tidak pernah diteruskan
  mentah-mentah — ada *quality gate*.
- Jalur koneksi memakai jaringan privat (Tailscale) dan proxy bawaan
  platform, bukan membuka SSH ke internet untuk worker.
- Secret per worker (token bot chat, token layanan pengetahuan)
  disimpan di bastion dengan izin 0600 dan hanya bisa dibaca user
  worker terkait. Nilai secret tidak pernah masuk chat, memori,
  atau file hasil.

## Menyamakan pengetahuan: paket bersama

Worker baru tidak otomatis tahu konteks pemiliknya. Kami membuat
**paket pengetahuan bersama** versi bertanggal di bastion: identitas,
kepribadian, aturan peran, dan snapshot memori koordinator, disaring
tanpa secret. Worker menerapkannya dengan menggabungkan, bukan
menghapus memori lokal dan jadwal yang sudah ada. Sinkronisasi tidak
otomatis antar-akun; koordinator memperbarui paket secara berkala,
dan ilmu baru dari worker kembali lewat file hasil untuk digabungkan
koordinator ke basis pengetahuan resmi.

Untuk basis pengetahuan bersama (dalam setup kami: layanan "brain"
berbasis MCP), worker diberi machine ID sendiri dan akses read-only:
konsultasi konteks sebelum tugas, tetapi penulisan pengetahuan resmi
tetap lewat koordinator agar jurnal tidak berantakan. Snapshot
cadangan disediakan di paket bersama bila layanan tidak terjangkau.

## Dua mode kerja: AUTO terbatas vs persetujuan per tugas

Ini pelajaran terpentingnya: **tidak semua akun agent menerima
otorisasi tetap yang sama**, dan itu harus dihormati sebagai desain,
bukan dilawan.

### Mode AUTO terbatas

Pemilik memberi otorisasi tetap tertulis sekali di akun worker.
Sesudah itu kategori aman langsung diklaim dan dikerjakan tanpa
persetujuan per tugas:

- riset, ringkasan, analisis, olah data/file;
- membuat gambar, dokumen, presentasi, spreadsheet;
- membuat tool/script dan halaman/aplikasi;
- otomasi terjadwal di akun worker sendiri;
- monitoring read-only dan draft teks.

Hasilnya wajib kembali lewat outbox beserta berkas pendukung, supaya
pemilik bisa mengaksesnya dari akun utama tanpa membuka akun worker.

Kategori sensitif tetap wajib persetujuan pemilik di akun worker:
menghapus/membatalkan, belanja/membayar/berlangganan, mengirim pesan
keluar atas nama pemilik, mengubah kredensial/akses/DNS/firewall,
deploy produksi, dan publikasi ke publik. Kartu persetujuan platform
tetap berlaku; aturan AUTO tidak mengesampingkannya.

### Mode persetujuan per tugas

Worker lain dalam setup yang sama menolak dua hal secara final:
eksekusi otomatis dari file antrean, dan mengambil token dari server
eksternal untuk disimpan sebagai file — meskipun pemilik memberi
otorisasi langsung. Alasannya masuk akal: persetujuan terbuka untuk
tugas yang belum dilihat isinya berarti file antrean yang memberi
perintah.

Solusinya bukan memaksa, melainkan mengubah peran:

- Worker ini menjadi **spesialis per pesanan** (dalam kasus kami:
  pembuat gambar dan tool). Pesanan disiapkan koordinator sebagai
  file di inbox, pemilik menyetujui satu baris spesifik di chat
  worker, worker mengerjakan dan mengirim hasil ke outbox.
- Layanan yang butuh token (bot chat, brain) ditangani koordinator
  atas namanya, dan pengetahuan diberikan sebagai snapshot/cuplikan
  di file tugas.

Hasilnya justru pembagian kerja yang sehat: satu worker bergerak
cepat untuk otomasi dan tugas rutin, satu worker menjadi tangan
karya yang setiap tugasnya disadari pemilik.

## Ruang koordinasi

Selain antrean bastion sebagai jalur resmi tugas, semua pihak
berkumpul di satu ruang chat privat (dalam setup kami: Mattermost
self-hosted) dengan channel per worker dan satu channel bersama.
Koordinator memantau dari sana plus antrean bastion. Chat adalah
ruang laporan dan koordinasi; tugas resmi tetap lewat file antrean
supaya tercatat dan bisa diverifikasi.

Memberi nama panggilan yang manusiawi ke worker (bukan "Worker-2"
dan "Worker-3") terbukti membantu: laporan tidak tertukar, dan
pemilik lebih mudah mengingat siapa mengerjakan apa. Nama teknis di
bastion tetap dipertahankan di belakang layar agar antrean dan izin
tidak rusak.

## Verifikasi, bukan klaim

Setiap tahap setup dibuktikan, bukan dinyatakan:

- Tugas uji pertama: klaim atomik, hostname dan uid cocok, log SSH
  bastion menunjukkan IP sumber dan fingerprint kunci yang sama
  dengan yang dipasang, heartbeat tertulis, hash hasil cocok saat
  dibaca ulang, lalu diarsipkan tanpa perubahan hash.
- Posting bot chat diverifikasi independen lewat API, bukan dari
  laporan worker.
- Akses secret diuji dua arah: worker bisa membaca secret-nya
  sendiri dan tidak bisa membaca secret worker lain.
- Layanan brain diuji dengan machine ID masing-masing worker:
  konteks terbaca dan versi memori sama dengan koordinator.

## Batasan yang jujur

- Tidak ada kendali langsung antar-akun agent. Yang ada adalah
  antrean, persetujuan, dan verifikasi.
- Halaman/aplikasi yang dibuat worker tinggal di akun worker; hasil
  harus diekspor/dikirim balik lewat outbox agar pemilik bisa
  mengaksesnya dari akun utama.
- Persetujuan destruktif, belanja, dan kirim keluar tetap muncul
  sebagai kartu di akun worker terkait.
- Pengetahuan tidak tersinkron otomatis antar-akun; paket bersama
  perlu diperbarui berkala oleh koordinator.
- Sebagian worker mungkin menolak mode AUTO dan pengambilan token.
  Rancang peran cadangan sejak awal.

## Pertanyaan Umum (FAQ)

**Bagaimana cara menghubungkan beberapa akun AI agent agar bisa berbagi tugas?**
Pakai antrean tugas di bastion host milik sendiri: koordinator menulis file tugas ke inbox, worker mengklaimnya secara atomik, mengerjakan, lalu menulis hasil ke outbox untuk diverifikasi sebelum dilaporkan dan diarsipkan.

**Apa itu mode AUTO terbatas untuk AI agent?**
Pemilik memberi otorisasi tetap tertulis sekali, lalu kategori aman langsung dikerjakan worker tanpa persetujuan per tugas. Kategori sensitif tetap wajib persetujuan pemilik di akun worker.

**Kenapa ada AI agent yang menolak eksekusi otomatis dari antrean tugas?**
Karena persetujuan terbuka untuk tugas yang belum dilihat isinya berarti file antrean yang memberi perintah. Worker seperti itu diberi peran spesialis per pesanan dengan persetujuan spesifik pemilik.

**Bagaimana pengetahuan disamakan antar-akun AI agent?**
Lewat paket pengetahuan bersama tanpa secret yang digabungkan worker, ditambah akses read-only ke basis pengetahuan bersama. Ilmu baru kembali lewat file hasil untuk digabungkan koordinator.

## Ringkasan pola

1. Audit dulu beban akun utama; pangkas yang bisa dipangkas.
2. Bangun antrean tugas di bastion milik sendiri dengan izin ketat.
3. Samakan pengetahuan lewat paket bersama tanpa secret.
4. Tetapkan kategori AUTO dan kategori sensitif secara tertulis.
5. Hormati batas tiap worker; beri peran yang cocok dengan batasnya.
6. Verifikasi setiap hasil secara independen sebelum dilaporkan.
7. Arsipkan tugas dan hasil; jadikan antrean sebagai catatan resmi.

Dengan pola ini, beberapa akun AI agent bisa bekerja sebagai satu tim
kecil: koordinator membagi dan memverifikasi, worker mengeksekusi
sesuai mode yang disepakati, dan pemilik tetap memegang keputusan
yang sensitif.
