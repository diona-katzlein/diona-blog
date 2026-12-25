---
title: "Panduan Menulis Kebijakan Keamanan Informasi: Singkat, Disetujui Pimpinan, dan Bisa Dijalankan"
description: "Kebijakan keamanan informasi yang baik itu singkat, disetujui pimpinan, dan bisa dijalankan staf sehari-hari — bukan dokumen tebal untuk laci. Panduan ini membahas struktur, langkah menyusun, dan kerangka contoh yang bisa ditiru UMKM, kantor, sekolah, maupun rumah sakit."
author: "Alya Nadzira Arta Anas"
date: "2026-12-25"
category: "Tata Kelola"
tags: ["kebijakan-keamanan-informasi", "iso-27001", "tata-kelola", "kepatuhan"]
slug: "panduan-menulis-kebijakan-keamanan-informasi"
faq:
  - q: "Apa isi minimal kebijakan keamanan informasi?"
    a: "Minimal memuat tujuan, ruang lingkup, peran dan tanggung jawab, pernyataan kebijakan untuk topik utama seperti akun, perangkat, data, backup, dan insiden, serta ketentuan peninjauan berkala. Dokumennya sebaiknya singkat dan memakai bahasa yang dipahami seluruh staf."
  - q: "Apa beda kebijakan keamanan informasi dengan SOP?"
    a: "Kebijakan menetapkan aturan dan arah yang wajib dipatuhi, misalnya semua akun wajib memakai verifikasi dua langkah. SOP menjelaskan langkah teknis menjalankannya, misalnya cara mengaktifkan verifikasi dua langkah pada aplikasi tertentu."
  - q: "Siapa yang harus menyetujui kebijakan keamanan informasi?"
    a: "Pimpinan tertinggi organisasi atau pejabat yang diberi wewenang, karena kebijakan mengikat seluruh unit dan membutuhkan dukungan sumber daya. Tanpa persetujuan pimpinan, kebijakan mudah dianggap sekadar dokumen tim IT."
  - q: "Seberapa sering kebijakan keamanan informasi ditinjau ulang?"
    a: "Minimal setahun sekali, dan setiap ada perubahan besar seperti sistem baru, insiden serius, atau perubahan struktur organisasi. Hasil tinjauan dicatat, lalu perubahan disosialisasikan kembali kepada staf."
---

# Panduan Menulis Kebijakan Keamanan Informasi: Singkat, Disetujui Pimpinan, dan Bisa Dijalankan

Kebijakan keamanan informasi yang baik itu singkat, disetujui pimpinan, dan bisa dijalankan staf dalam pekerjaan sehari-hari. Bukan dokumen tebal hasil salin-tempel yang tersimpan rapi di laci, tidak pernah dibaca, dan baru dicari ketika auditor atau insiden datang.

Bagi pemilik UMKM, admin rumah sakit, pengelola sekolah, atau tim IT kecil, kabar baiknya adalah dokumen pertama tidak harus sempurna. Yang penting arahnya jelas, aturannya masuk akal, ada pemiliknya, dan benar-benar dipakai sebagai acuan. Panduan ini membantu menyusunnya langkah demi langkah.

## Kebijakan, SOP, dan Standar Teknis: Jangan Dicampur

Tiga jenis dokumen ini sering tertukar, padahal fungsinya berbeda.

**Kebijakan** adalah pernyataan resmi organisasi tentang apa yang wajib, dilarang, dan menjadi tanggung jawab siapa. Contohnya: "Setiap akun karyawan wajib memakai kata sandi unik dan verifikasi dua langkah." Kalimat ini tidak menjelaskan tombol apa yang harus diklik.

**SOP atau prosedur** menjelaskan cara menjalankan kebijakan itu langkah demi langkah, misalnya cara membuat akun karyawan baru, cara mereset kata sandi, atau cara melaporkan email mencurigakan.

**Standar teknis** berisi ketentuan rinci untuk sistem, misalnya konfigurasi server, panjang minimal kata sandi pada aplikasi tertentu, atau jadwal pembaruan perangkat lunak.

Memisahkan ketiganya membuat kebijakan tetap awet. Ketika aplikasi berganti, SOP dan standar teknis yang diperbarui, sedangkan kebijakan pokoknya tidak perlu ditulis ulang dari nol.

## Struktur Dokumen yang Disarankan

Kebijakan keamanan informasi yang rapi umumnya memuat bagian-bagian berikut.

**Tujuan.** Jelaskan mengapa dokumen ini ada: melindungi data pelanggan, pasien, siswa, atau karyawan; menjaga layanan tetap berjalan; dan memenuhi kewajiban hukum maupun kontrak.

**Ruang lingkup.** Sebutkan siapa dan apa yang tercakup: seluruh karyawan, tenaga kontrak, relawan, perangkat milik organisasi, serta perangkat pribadi yang dipakai untuk bekerja. Batasan yang jelas mencegah perdebatan di kemudian hari.

**Definisi.** Jelaskan istilah yang mungkin asing bagi staf non-IT, seperti data sensitif, insiden keamanan, dan verifikasi dua langkah. Cukup istilah yang benar-benar dipakai dalam dokumen.

**Peran dan tanggung jawab.** Tuliskan siapa menyetujui kebijakan, siapa mengelola keamanan sehari-hari, siapa memberi akses akun, dan apa kewajiban setiap karyawan. Di organisasi kecil, satu orang boleh memegang beberapa peran, asalkan tertulis.

**Pernyataan kebijakan per topik.** Inilah inti dokumen. Susun per tema agar mudah dicari:

- **Akun dan kata sandi.** Akun bersifat pribadi dan tidak boleh dipakai bersama, kata sandi harus unik, verifikasi dua langkah wajib untuk email dan sistem penting, dan akses dicabut segera ketika karyawan keluar. Untuk membantu staf mengelola banyak kata sandi unik, organisasi dapat menganjurkan password manager seperti yang dibahas dalam [panduan KeePassXC](https://baca.readme.id/blog/panduan-keepassxc-password-manager.html).
- **Perangkat dan BYOD.** Perangkat kerja wajib dikunci layar, diperbarui, dan dilindungi antivirus. Bila perangkat pribadi boleh dipakai bekerja, tuliskan syaratnya, misalnya data kerja dipisah dan perangkat harus bisa dihapus datanya dari jarak jauh bila hilang.
- **Data dan klasifikasinya.** Kelompokkan data menjadi publik, internal, dan rahasia. Tuliskan cara menangani tiap kelompok: data rahasia tidak dikirim ke email pribadi, tidak disimpan di layanan sembarangan, dan hanya diakses yang berwenang.
- **Email dan internet.** Larang membuka lampiran mencurigakan, atur penggunaan internet untuk keperluan pribadi, dan wajibkan pelaporan pesan penipuan. Kebijakan ini akan lebih efektif bila dibarengi pelatihan, seperti dibahas pada [panduan phishing awareness untuk tim non-IT](https://baca.readme.id/blog/panduan-phishing-awareness-untuk-tim-non-it.html).
- **Backup.** Tentukan data apa yang dicadangkan, seberapa sering, di mana salinannya disimpan, dan siapa yang menguji pemulihannya. Backup yang tidak pernah diuji belum bisa dianggap perlindungan.
- **Insiden.** Jelaskan apa yang dianggap insiden, ke mana melapor, dan bahwa pelapor yang beriktikad baik tidak akan dihukum. Kecepatan laporan jauh lebih berharga daripada mencari siapa yang salah.
- **Pihak ketiga.** Vendor, konsultan, dan mitra yang mengakses sistem atau data wajib terikat perjanjian kerahasiaan dan hanya diberi akses seperlunya selama masa kerja sama.

**Sanksi dan pengecualian.** Tuliskan konsekuensi pelanggaran secara proporsional, serta cara mengajukan pengecualian bila aturan tidak bisa dijalankan, lengkap dengan siapa yang menyetujui dan berapa lama pengecualian berlaku.

**Tinjauan berkala.** Cantumkan jadwal peninjauan, minimal setahun sekali, dan pemicu tinjauan di luar jadwal seperti insiden besar atau perubahan sistem.

## Kerangka Contoh yang Bisa Ditiru

Berikut kerangka sederhana yang dapat dijadikan titik awal, lalu disesuaikan dengan kondisi organisasi masing-masing:

1. Judul dokumen, nomor versi, tanggal berlaku, dan nama penyetuju.
2. Tujuan kebijakan.
3. Ruang lingkup: orang, unit, sistem, dan data yang tercakup.
4. Definisi istilah penting.
5. Peran dan tanggung jawab: pimpinan, pengelola keamanan informasi, tim IT, dan seluruh karyawan.
6. Kebijakan akun, kata sandi, dan verifikasi dua langkah.
7. Kebijakan perangkat kerja dan perangkat pribadi (BYOD).
8. Kebijakan klasifikasi dan penanganan data.
9. Kebijakan email, internet, dan media sosial.
10. Kebijakan backup dan pemulihan data.
11. Kebijakan pelaporan dan penanganan insiden.
12. Kebijakan pihak ketiga dan vendor.
13. Sanksi pelanggaran dan tata cara pengecualian.
14. Jadwal peninjauan dan riwayat perubahan dokumen.
15. Lampiran: formulir komitmen karyawan dan daftar dokumen terkait.

## Langkah Menyusunnya

Mulailah dari inventaris sederhana: data apa yang paling berharga, sistem apa yang dipakai, dan risiko apa yang paling mungkin terjadi, misalnya kata sandi bocor, laptop hilang, atau data terhapus tanpa backup. Kebijakan yang lahir dari risiko nyata akan terasa relevan bagi staf.

Libatkan pimpinan sejak awal, bukan hanya diminta tanda tangan di akhir. Dukungan pimpinan menentukan apakah aturan seperti verifikasi dua langkah benar-benar dijalankan atau berhenti sebagai imbauan.

Tulis dengan bahasa yang dipahami staf. Hindari kalimat berbelit dan istilah teknis tanpa penjelasan. Bila sebuah aturan tidak bisa dijelaskan dalam satu-dua kalimat sederhana, kemungkinan aturan itu perlu dipecah atau dipindah ke SOP.

Setelah disetujui, sosialisasikan. Adakan sesi penjelasan singkat, beri kesempatan bertanya, lalu minta setiap karyawan menandatangani komitmen bahwa mereka telah membaca dan memahami kebijakan. Simpan dokumen di tempat yang mudah diakses, bukan hanya di komputer tim IT.

Terakhir, tinjau minimal setahun sekali. Catat perubahan dalam riwayat versi dan sosialisasikan kembali bagian yang berubah.

## Kaitan dengan ISO/IEC 27001:2022

Dalam ISO/IEC 27001:2022, kebijakan keamanan informasi adalah salah satu fondasi Sistem Manajemen Keamanan Informasi (SMKI atau ISMS). Kebijakan menunjukkan komitmen manajemen dan menjadi acuan bagi penilaian risiko, pemilihan kontrol, dan dokumen turunan lainnya. Bagi yang ingin memahami gambaran besarnya, silakan membaca [ISO/IEC 27001 untuk pemula: risk assessment dan Statement of Applicability](https://baca.readme.id/blog/iso-27001-untuk-pemula-risk-assessment-dan-soa.html).

Perlu dicatat, memiliki dokumen kebijakan tidak otomatis membuat organisasi tersertifikasi ISO/IEC 27001. Sertifikasi menilai apakah keseluruhan sistem manajemen benar-benar berjalan dan dibuktikan dengan catatan, bukan hanya kelengkapan dokumen. Namun bagi organisasi yang belum mengejar sertifikasi pun, menyusun kebijakan dengan kerangka yang tertib tetap memberi manfaat nyata.

## Kesalahan Umum yang Perlu Dihindari

Kesalahan pertama adalah menyalin mentah kebijakan organisasi lain, termasuk nama perusahaan dan sistem yang tidak dimiliki. Dokumen seperti itu langsung kehilangan wibawa di mata staf.

Kesalahan kedua adalah menulis terlalu teknis. Kebijakan yang dipenuhi konfigurasi server tidak akan dibaca kasir, perawat, guru, atau staf administrasi, padahal merekalah yang harus menjalankannya.

Kesalahan ketiga adalah tidak menunjuk pemilik dokumen. Tanpa pemilik, tidak ada yang bertanggung jawab memperbarui, menjawab pertanyaan, dan memastikan sosialisasi berjalan.

Kesalahan keempat adalah tidak pernah meninjau ulang. Organisasi berubah, aplikasi berganti, ancaman berkembang; kebijakan yang membeku bertahun-tahun akan ditinggalkan praktik di lapangan.

## Penutup

Mulailah dari dokumen yang ringkas, jujur terhadap kondisi organisasi, dan disetujui pimpinan. Sepuluh halaman yang dibaca dan dijalankan jauh lebih melindungi daripada seratus halaman yang hanya menjadi pajangan audit. Setelah kebijakan pertama berjalan, sempurnakan sedikit demi sedikit pada setiap tinjauan tahunan — begitulah tata kelola yang sehat tumbuh.
