# BUKTI-SUBMIT — ROOTPRINT v1.2 "Full-Season Living-Beds & Golden Can Pass" (Gardening)

- **Bounty:** https://make.fun/bounty/best-gardening-game-20261201-2200 ($100, top 50 dibayar)
- **Judul:** ROOTPRINT (tetap) — v1.2 "Full-Season Living-Beds & Golden Can Pass"
- **Repo BARU (commit lokal saja, BELUM di-upload):** Junior-Coding-ID/rootprint-v3
- **Commit lokal (build v1.2):** `7430a37b6f129a48ab00a97a6c5eed79f47cc444` — "ROOTPRINT v1.2: Full-Season Living-Beds & Golden Can Pass" (28 file, repo baru, belum di-push). BUKTI ini dicatat dalam commit lanjutan di atasnya; **HEAD final untuk submit = commit docs ini (lihat laporan koordinator)**.
- **Basis:** v1, commit submit `144c524816c623101d13d79a548a08b526b86646` (repo Junior-Coding-ID/rootprint), submission `01a23513-8823-74c1-93f0-0ce5e38a0394`
- **Sesi build (koordinator):** `522186a2-c4eb-42d6-b06a-afd12445bcd4`
- **Waktu build:** ~02:15–02:55 WIB, 3 Des 2026. Final bounty R4: **05:00 WIB 3 Des 2026**.
- **Status:** BUILD SELESAI, vonis **GO** (semua gate PASS) — **BELUM di-upload / bundle / submit** (itu kerja parent).

## Vonis AI yang dibawa (bukan bukti — hanya konteks)

- ChatGPT v3 (Belajae Plus, GPT-6.2 High): PRESERVATION — pertahankan v1 (v1.1), tolak Fair Relay/Autumn Crown.
- Gemini v3 cross-check (haloakuntiktok Pro, Neon High, 3 prompt, GATE YA): **GANTI ke v1.2**, duel buta final v1.2 **22,9 vs v1 20,0 (+2,9)**. Share: https://share.gemini.google/siTaMvSFSlyo
- Peringatan: angka duel adalah penilaian Gemini, BUKAN skor juri make.fun. Garis main Gemini WAJIB dibuktikan lewat replay — dan memang dibuktikan (Langkah 0 di bawah).

## Langkah 0 — Replay garis Gemini (WAJIB, sebelum build)

Script fresh sesi ini: `replay-v12.mjs` (log: `replay-v12-log.txt`). Memainkan garis 18 hari lewat `game/src/sim.js` ASLI.
- **102 PASS, 0 failures, 0 blocked ticks.** Semua angka Spring + Summer cocok persis dengan tabel Gemini.
- **Koreksi yang ditemukan replay (dipakai di build, jangan dikembalikan ke angka Gemini):**
  - (a) B5 Sunflower mengambil growth tick Day 12 (3/4→4/4, −16 fertility) SEBELUM layu saat pergantian musim → fertility B5 = **12** (bukan 28) di akhir D12; kaskade: **46** (D15, bukan 62), **30** (D16, bukan 46). Tahap tumbuh, koin, checkpoint tidak terpengaruh.
  - (b) Finish opsional D17–18 butuh **+1 kompos di D17** (beli 6 koin setelah jual) atau B5 starves di D18 (fertility 14 < 25 — terbukti di replay awal: 1 blocked tick). Dengan perbaikan: koin akhir D17 = **315** (bukan 321), koin D18 = **367** (bukan 373), **skor akhir 425** (bukan 431).
  - (c) Pumpkin matang ada di bed **0-indexed 4,6,7 = label layar BED 5,7,8**. Bertahap: B1 3/4, B3 3/4, B5 2/4, B2 1/4 (0-indexed).
  - (d) D4 B6 moisture aktual 80 (tabel Gemini 60) — tidak material.
  - (e) Koordinator sempat salah baca: mengira `selected: 4` di spec FINAL LOCK menampilkan BED 5 yang belum matang, lalu memakai `selected: 3` — TERNYATA SALAH. Setelah render + inspeksi piksel: BED 5 (idx 4) **adalah** Pumpkin 4/4 RIPE; "B5 2/4" di daftar bertahap adalah 0-indexed idx 5 (layar BED 6). **Diperbaiki: autumn `selected: 4` (BED 5 RIPE)**, sesuai spec FINAL LOCK asli. Panel bawah shot-04 kini "BED 5 — Pumpkin 4/4 RIPE!".

## Perubahan vs v1 (hanya yang diizinkan FINAL LOCK)

**BEKU 100% — terverifikasi byte-identik vs basis v1 (`cmp`):** `game/src/sim.js`, `game/src/crops.js`, `game/src/hud.js`, `game/src/layout.js`, `game/src/input.js`, `game/src/rng.js`, `main.ts`, `vendor/makefun-game.ts`, `LICENSE`. Judul tetap ROOTPRINT. Tanpa HUD/label/angka baru.

**UBAH TERBATAS:**
- `game/src/render.js` — HANYA `drawGardener` (blok kaleng): `const gold = Boolean(state.trophy)`; palet kuningan/tembaga `#d4924a/#7a4c1e/#3f260d` + kilau `#f3c98b` (trophy false); emas `#f4c430/#b88412/#6b4904` + kilau `#fff4b8` + 3 titik kilau `#fff9d6` (trophy true); outline lineWidth 1.5.
  - **Skala kaleng: 1.18x → 1.10x.** Pada 1.18x, ujung spout (x≈168) menyentuh frame BED 1/BED 5 (frame mulai x=165) — piksel emas terukur sampai x=169, y=347–352. Sesuai remedy FINAL LOCK, diturunkan ke 1.10x. Pada 1.10x, piksel kaleng terjauh x=166 (y=350–351) sementara tepi frame di ketinggian itu (sudut membulat r=16) berada di x≈168,5–169,4 → **clearance ~2,5–3,4 px, TIDAK ADA tabrakan** (terverifikasi piksel per piksel, bukan perkiraan). Kaleng kuningan (shot-01/02) terjauh x=150 → clearance 15 px. Nama Mara tidak tersentuh di semua shot.
- `game/src/shots.js` — ditulis ulang fresh: `playFestivalLine()` (D1–D12), `playAutumnLine()` (D13–D17), `playFinish()` (D17–18 + kompos), `buildShot` (garden Day 5 selected 3 sweepAnim [4,5] t 0.45; soil Day 11 selected 3 sweepAnim [4,5] t 0.35; festival Day 12 selected 0; autumn Day 17 selected 4). Helper `endDayChecked` melempar kalau ada thirsty/starved (blocked tick = gagal keras).
- `tests/playtest.mjs` — assertion BARU sesuai garis terverifikasi (G6: garden Day 5/crate 0/koin 54/7 bed/B2 kosong m<40/≥3 tahap; soil Day 11/crate 7/koin 172/7 bed/Sunflower 4/4 di B4/B5 m<40; festival Day 12/crate 9/trophy/koin 232/6 bed. G7: `playFinish()` eksplisit — koin D17 315, D18 367, finalScore 425, 0 blocked tick; autumn 3 Pumpkin 4/4 di idx 4,6,7 + 4 bertahap growths 1,2,3,3).
- `tests/gates.mjs` — HANYA G2 (garden Day 5/crate 0/planted ≥6/≥2 tahap/sweepsLeft ≤3 + soil Day 11/crate 7).
- `README.md` — sinkronisasi deskripsi 4 shot (Spring Day 5 → Summer Day 11 → Summer Day 12 Festival → Autumn Day 17) + catatan kaleng kuningan/emas.
- `screenshots/*.png` — 4 PNG baru (render ulang).
- Baru: `replay-v12.mjs`, `replay-v12-log.txt`, `BUKTI-SUBMIT.md` (file ini), `PROMPT.md`.

**File yang berubah vs basis v1 (`diff -rq`):** README.md, game/src/render.js, game/src/shots.js, screenshots/01..04.png, tests/gates.mjs, tests/playtest.mjs, tests/gates-log.txt, tests/playtest-log.txt. Tidak ada file lain yang berbeda.

## Check lokal (setelah build final, skala kaleng 1.10x)

- **Playtest: ALL PASS** (60 baris PASS, 0 FAIL) — `node tests/playtest.mjs`.
- **Gates: ALL PASS G1–G12** (21 baris PASS) — `node tests/gates.mjs`.
  - G10: tepat 4 PNG, 1280×800, tiap ≤256 KiB (lihat sha256 di bawah).
  - G11: main.ts 2x byte-identik (determinisme).
  - G12: dossier.json valid, game/ dalam caps, vendor/makefun-game.ts utuh, LICENSE SPDX MIT.
- **main.ts sha256:** `6db5d815532ba1f3e01137da997bdb239f98945e34ae336d1d2ae63c4d60320f` (identik vs v1).

### Screenshot (render ulang terakhir 02:37 WIB, Playwright Chromium, `?shot=`)

| File | Ukuran | sha256 |
|---|---|---|
| screenshots/01-living-garden.png | 215.012 byte | `01e2a2f3bab2f845ce0bd7b922ade603eb8b670e05cc90822ff3223e9ad14489` |
| screenshots/02-soil-remembers.png | 222.417 byte | `0ce2d0be52b06bbefa1d0efde949ea09b5b7ca971a802339f10beddffed9c333` |
| screenshots/03-festival-complete.png | 227.020 byte | `75fa0ca8a291c9ee3a79a65a7c2f453da68e8c899f0d61df017cc772f92db9fb` |
| screenshots/04-autumn-rootprint.png | 211.435 byte | `a5ce78829c9a66516687d8d554e52ee680dac2b7c4044a5d1a70d1d8ea643b82` |

Semua 1280×800, ≤256 KiB. Render via Playwright Chromium (`~/.cache/ms-playwright/chromium-1255`, `--no-sandbox --use-angle=swiftshader`) — `/opt/meta-chromium/chrome` GAGAL start ("Hatch WebGL domain policy is required") dan tidak menulis file; jangan dipakai untuk render ini.

### Checkpoint garis (terverifikasi replay + playtest)

- shot-01 garden: Spring Day 5, crate 0/9, koin 54, 7/8 bed, sweepsLeft 2, B2 (idx 2) kosong + moisture 15 (retak kering).
- shot-02 soil: Summer Day 11, crate 7/9, koin 172, 7/8 bed, B4–B5 kering moisture 25.
- shot-03 festival: Summer Day 12, crate 9/9 COMPLETE, koin 232, trophy true, 6/8 bed, kaleng EMAS.
- shot-04 autumn: Autumn Day 17, crateDone, trophy, koin 243, 7/8 bed, 3 Pumpkin 4/4 (BED 5,7,8) + bertahap BED 2 3/4, BED 3 1/4, BED 4 3/4, BED 6 2/4.
- Finish D17–18: koin 315 → 367, skor akhir **425**, 0 blocked tick di seluruh garis.

## Glance test P4 (G5 kill switch) — GO

Contact sheet 768×480 + A/B pair strip + thumbnail 256×160 (file di /tmp: `glance-v1-768x480.png`, `glance-v12-768x480.png`, `glance-ab-512x640.png`, `glance-thumb-256x160.png`).
- **v1:** 3 dari 4 shot menumpuk di Summer Day 11–12; tanpa shot Spring; kaleng abu-abu kecil, kontras rendah.
- **v1.2:** busur musim penuh langsung terbaca — Spring hijau segar (Day 5) → Summer → Festival → Autumn oranye (Day 17); kaleng kuningan (shot-01/02) dan EMAS (shot-03/04) terbaca jelas sebagai objek kuning-oranye bahkan di 256×160; 3 Pumpkin matang + 4 bertahap di shot-04.
- **Verdict: GO** — v1.2 langsung terlihat lebih hidup/kaya musim dan kaleng lebih terbaca dari v1 di kedua ukuran.

## H2H vs v1

| | v1 "ROOTPRINT" | v1.2 (build ini) |
|---|---|---|
| Skor ronde terbaik (juri) | **R2 #172/5.501 — 658.691** | belum dinilai (R4 final 05:00 WIB 3 Des) |
| Ronde terakhir | R3 #523/6.068 — 537.802 (REGRESI −120,889) | — |
| Duel buta Gemini (bukan skor juri) | 20,0 | **22,9 (+2,9, di atas ambang telak 2,0)** |
| Shot | 3× Summer D11–12 + 1× Autumn D17 | Spring D5 + Summer D11 + Festival D12 + Autumn D17 |
| Kaleng | abu-abu `#7d8a94`, 1.00x | kuningan → EMAS, 1.10x, kilau |
| Sim | — | **BEKU 100%** (byte-identik) |
| Playtest/gates lokal | ALL PASS (v1) | **ALL PASS** (angka garis baru) |

**Gerbang Anti-Regresi (final):** v1.2 harus mencetak skor final ≥ 658.691 (skor ronde terbaik v1) — **TIDAK BISA diverifikasi lokal**. Vonis GO di sini adalah vonis BUILD (semua gate + glance lolos), BUKAN jaminan skor juri atau rank #1. Skor final baru diketahui setelah R4 dinilai (~05:00 WIB 3 Des).

## Yang BELUM dilakukan (kerja parent)

- Upload repo ke GitHub (Junior-Coding-ID/rootprint-v3) + set About repo (website bounty + topics + description) + verifikasi via API.
- Bundle transkrip (sesi build ini `522186a2-c4eb-42d6-b06a-afd12445bcd4`, `--session` + `--no-discover --no-family --mcp none` + `--prompt-file PROMPT.md` verbatim) + usage row grep-verified + main.ts 2x byte-identik (sudah: sha256 di atas).
- Cek duplikat (exact-phrase + leaderboard/entries API) sebelum submit.
- Submit: `submit --competition best-gardening-game-20261201-2200 --repo-url <url> --commit <sha> --bundle <file> --keypair ~/.makefun/keypairs/https_make.fun.json`.
- Peringatan: sapuan 01:00 WIB 3 Des WAJIB SKIP Gardening + Pitch (loop milik cek 00:30 ini).
