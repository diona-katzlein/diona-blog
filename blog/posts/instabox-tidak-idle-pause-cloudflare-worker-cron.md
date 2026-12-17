---
title: "Cara Agar Sandbox Instabox Tidak Pause Saat Idle, Pakai Cloudflare Worker Cron"
description: "Sandbox Instabox pause otomatis setelah idle 30 menit. Panduan memakai activity lease resmi Instabox yang diperpanjang Cloudflare Worker Cron tiap 10 menit, lengkap dengan kode dan batas free plan."
author: "Isekai ID"
date: "2026-12-17"
category: "Tutorial"
tags: ["instabox", "cloudflare-workers", "cron", "sandbox", "heartbeat", "tutorial"]
slug: "instabox-tidak-idle-pause-cloudflare-worker-cron"
faq:
  - q: "Kenapa sandbox Instabox pause sendiri setelah 30 menit?"
    a: "Itu fitur auto-pause: mesin yang tidak dipakai selama 30 menit ditidurkan dengan memori dan proses tetap tersimpan, lalu bangun lagi saat dipakai. Di free plan waktu idle ini tetap dan tidak bisa dimatikan."
  - q: "Bagaimana cara mencegah Instabox idle-pause?"
    a: "Pegang activity lease resmi Instabox lewat PUT /v1/machines/{id}/activity-leases/{taskID} dan perpanjang sebelum habis, misalnya tiap 10 menit dari Cloudflare Worker Cron. Lease mencegah idle-pause dan membangunkan mesin yang pause sendiri."
  - q: "Apakah cara ini membuat Instabox free plan jalan 24/7 tanpa jeda?"
    a: "Tidak. Free plan punya max-run 120 menit yang tumbuh maks 480 menit bila mesin dipakai, lalu pause dan cooldown 5-20 menit. Lease dan ping tidak menghapus cooldown; sesudah cooldown selesai lease berikutnya membangunkan mesin lagi."
  - q: "Apakah Cloudflare Worker untuk ini gratis?"
    a: "Ya, cukup free plan Workers. Cron tiap 10 menit berarti 144 kali jalan per hari, jauh di bawah kuota gratis."
---

# Cara Agar Sandbox Instabox Tidak Pause Saat Idle, Pakai Cloudflare Worker Cron

**Jawaban singkat:** sandbox [Instabox](https://instabox.sh) pause otomatis bila idle 30 menit. Cara resmi mencegahnya adalah memegang **activity lease** lewat API Instabox dan memperpanjangnya berkala. Artikel ini menunjukkan cara melakukannya otomatis tiap 10 menit memakai **Cloudflare Worker Cron** yang gratis, tanpa server sendiri — sekalian exec-ping ringan agar max-run free plan ikut memanjang.

## Masalahnya: Auto-Pause 30 Menit

Instabox adalah sandbox Linux di cloud (Firecracker VM) yang enak untuk agent dan eksperimen. Secara default, mesin yang tidak dipakai selama **30 menit** akan pause: memori dan proses disimpan, lalu bangun lagi saat dipakai berikutnya. Untuk mesin dev yang ditinggal semalam ini fitur bagus, tapi untuk worker monitoring atau bot yang harus selalu siap, pause di tengah jalan itu mengganggu.

Menurut [dokumentasi auto-pause Instabox](https://instabox.sh/docs/idle-suspend):

- Di **paid plan**, waktu idle bisa diubah, bahkan dimatikan dengan `instabox auto-suspend <nama> 0`.
- Di **free plan**, waktu idle tetap 30 menit dan tidak bisa dimatikan.
- Mesin dianggap idle bila tidak ada agent bekerja, tidak ada trafik SSH/terminal, tidak ada input desktop, dan CPU tidak ada beban.
- Mesin yang pause **sendiri** bangun saat dipakai lagi (exec, SSH, kunjungan URL publik, atau lease). Mesin yang di-pause/stop **manual oleh pemilik** tidak bangun oleh cara apa pun selain resume/start manual.

## Solusi Resmi: Activity Lease

Untuk tugas yang lama menunggu tanpa output, Instabox menyediakan **activity lease**:

```bash
curl -X PUT \
  https://api.instabox.sh/v1/machines/m_.../activity-leases/task-1 \
  -H "X-API-Key: $INSTABOX_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"ttlSeconds": 300}'
```

Lease mencegah idle-pause selama berlaku, dan mengambil lease juga membangunkan mesin yang pause sendiri. Lease habis sesuai `ttlSeconds` (30–3600 detik), jadi harus diperpanjang berkala dengan request yang sama. Di sinilah Cloudflare Worker Cron masuk: ia berjalan terjadwal di edge Cloudflare, gratis, dan tidak bergantung pada server kita yang bisa ikut mati.

Satu hal penting: di free plan, **lease saja tidak memperpanjang max-run**. Max-run mulai 120 menit dan hanya tumbuh (maks 480 menit) bila mesin benar-benar dipakai — perintah, akses file, request ke port, trafik SSH, atau beban CPU. Karena itu Worker kita melakukan dua hal tiap 10 menit:

1. Perpanjang lease 1 jam (cegah idle-pause).
2. Exec-ping `true` (pemakaian nyata, membantu max-run tumbuh).

Cara ini sudah kami uji langsung: dua sandbox free plan melewati batas awal 120 menit tanpa jeda, max-run-nya tumbuh menjadi 210 dan 180 menit dan terus bertambah selama dipakai.

## Kode Worker-nya

Simpan sebagai `worker.js`. Konfigurasi machine dibaca dari variable dan secret, jadi tidak ada API key di dalam kode. Mendukung sampai 10 machine, termasuk yang beda akun/workspace (masing-masing dengan key sendiri).

```js
const API_BASE = "https://api.instabox.sh";
const MAX_MACHINES = 10;

function machines(env) {
  const list = [];
  for (let i = 1; i <= MAX_MACHINES; i++) {
    const id = env[`MACHINE_${i}_ID`];
    const key = env[`INSTABOX_KEY_${i}`];
    if (id && key) list.push({ index: i, id, key });
    else if (id || key) console.log(`machine ${i}: ID or key missing, skipped`);
  }
  return list;
}

async function call(machine, method, path, body) {
  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers: {
      "X-API-Key": machine.key,
      "Content-Type": "application/json",
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  console.log(`machine ${machine.index} ${method} -> HTTP ${res.status}`);
  return res.status;
}

async function heartbeat(env) {
  for (const machine of machines(env)) {
    try {
      await call(machine, "PUT",
        `/v1/machines/${machine.id}/activity-leases/cloudflare-heartbeat`,
        { ttlSeconds: 3600 });
      await call(machine, "POST",
        `/v1/machines/${machine.id}/exec`,
        { argv: ["true"], timeoutSeconds: 30 });
    } catch (e) {
      console.log(`machine ${machine.index}: failed ${e.message}`);
    }
  }
}

export default {
  async scheduled(event, env, ctx) {
    ctx.waitUntil(heartbeat(env));
  },
  async fetch(request, env) {
    return new Response("instabox-heartbeat: cron active every 10 minutes\n", {
      headers: { "content-type": "text/plain" },
    });
  },
};
```

## Cara Deploy Lewat Dashboard Cloudflare

Tanpa install apa pun:

1. Buka dashboard Cloudflare → **Workers & Pages → Create → Worker**, beri nama `instabox-heartbeat`, deploy starter-nya.
2. **Edit code**, hapus isi editor, tempel kode di atas, lalu **Deploy**.
3. **Settings → Variables and Secrets**, tambahkan:
   - Variable `MACHINE_1_ID` = ID machine Anda (`m_...`, dari dashboard Instabox atau `instabox ls`)
   - Secret `INSTABOX_KEY_1` = API key Instabox untuk akun/workspace machine itu
   - Machine berikutnya: `MACHINE_2_ID` + `INSTABOX_KEY_2`, dan seterusnya.
4. **Settings → Triggers → Cron Triggers → Add**: `*/10 * * * *`
5. Tunggu ±10 menit, buka **Logs** Worker: harus ada baris HTTP 200 untuk lease dan exec tiap machine.

## Cara Deploy Lewat Wrangler CLI

Buat `wrangler.toml`:

```toml
name = "instabox-heartbeat"
main = "worker.js"
compatibility_date = "2026-12-17"
workers_dev = true

[triggers]
crons = ["*/10 * * * *"]

[vars]
MACHINE_1_ID = "m_REPLACE_WITH_YOUR_MACHINE_ID"
```

Lalu:

```bash
npx wrangler login
npx wrangler secret put INSTABOX_KEY_1   # tempel API key saat diminta
npx wrangler deploy
npx wrangler tail                        # lihat log cron tiap 10 menit
```

API key hanya disimpan sebagai Worker Secret (terenkripsi, tidak tampil lagi di dashboard). Jangan pernah menaruh key di kode, `wrangler.toml`, atau chat. Gunakan key khusus untuk Worker ini agar bisa dicabut terpisah; scope `machines:write` sudah cukup.

## Verifikasi Berhasil

- Log Worker tiap 10 menit: HTTP 200 untuk lease + exec tiap machine.
- Status API machine: `state: "running"`, `maxRunMinutes` tumbuh melewati 120, `cooldownUntil: null`.
- Tinggalkan sandbox tanpa SSH lebih dari 30 menit: ia tetap running, atau bangun lagi oleh lease berikutnya bila sempat idle-pause.

## Batas yang Harus Jujur Diakui

Cara ini menghilangkan idle-pause, tapi **tidak bisa menghapus cooldown free plan**. Setelah max-run mencapai batasnya (maks 480 menit), mesin pause dan masuk cooldown 5–20 menit; selama cooldown mesin tidak bisa dibangunkan, sesudahnya lease berikutnya membangunkannya lagi. Jadi tetap ada jeda singkat kira-kira tiap 8 jam. Itu memang desain free plan-nya.

Untuk 24/7 tanpa jeda sama sekali, jalur resminya paid plan: `instabox auto-suspend <nama> 0` plus max-run unlimited.

Alternatif lain yang sering terpikir — ping URL publik sandbox lewat Cloudflare Tunnel, atau membebani CPU di dalam box — tidak kami sarankan. Request ke public port memang terhitung aktivitas, tapi membuka port hanya untuk di-ping menambah permukaan serangan. Lease API adalah jalur resmi dan paling bersih.

## Pertanyaan Umum (FAQ)

**Kenapa sandbox Instabox pause sendiri setelah 30 menit?**
Itu fitur auto-pause: mesin yang tidak dipakai selama 30 menit ditidurkan dengan memori dan proses tetap tersimpan, lalu bangun lagi saat dipakai. Di free plan waktu idle ini tetap dan tidak bisa dimatikan.

**Bagaimana cara mencegah Instabox idle-pause?**
Pegang activity lease resmi Instabox lewat `PUT /v1/machines/{id}/activity-leases/{taskID}` dan perpanjang sebelum habis, misalnya tiap 10 menit dari Cloudflare Worker Cron seperti panduan ini.

**Apakah cara ini membuat Instabox free plan jalan 24/7 tanpa jeda?**
Tidak. Max-run free plan maks 480 menit lalu cooldown 5–20 menit tetap berlaku; sesudah cooldown, lease berikutnya membangunkan mesin lagi.

**Apakah Cloudflare Worker untuk ini gratis?**
Ya. Cron tiap 10 menit berarti 144 kali jalan per hari, jauh di bawah kuota Workers free plan.

---

*Sumber: [dokumentasi auto-pause dan max-run Instabox](https://instabox.sh/docs/idle-suspend). Kode di artikel ini dirilis sebagai instabox-cloudflare-heartbeat v1.0.0 (lisensi MIT).*
