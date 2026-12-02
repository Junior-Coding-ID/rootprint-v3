Kamu koordinator build Gardening v3 "v1.2 Full-Season Living-Beds & Golden Can Pass" — sesi build TERCATAT (fresh write, ≥2 pesan, jangan salin kode orang lain, jangan fabrikasi transkrip). Waktu: sekarang ~02:15 WIB, final bounty 05:00 WIB 3 Des 2026. Anggaran build 45–50 menit; kalau tidak bisa selesai by ~03:15 WIB, laporkan status dan berhenti (parent yang putuskan).

## SUMBER (baca dulu, semua ada di VM)
- Arsip LENGKAP percakapan Gemini cross-check (FINAL LOCK v1.2 + garis main hari-per-hari ada di sini): ~/workspace/bounty-00h30-03des/gardening-v3-gemini-arsip.txt — baca bagian "FINAL LOCK v1.2 (Siap Build 50 Menit)" (~baris 632) dan "Verifikasi Garis Main Hari-per-Hari v1.2" (~baris 756 s.d. akhir). Share link publik (untuk referensi, kamu tidak bisa buka browser): https://share.gemini.google/siTaMvSFSlyo
- Basis v1: ~/workspace/bounty-09h-02des/best-gardening-game-20261201-2200/build-rootprint (tree identik dengan commit submit 144c5248). JANGAN ubah dir ini — SALIN ke dir kerjamu.
- Dir kerja: ~/workspace/bounty-00h30-03des/gardening-v3/ (sudah dibuat, masih kosong). Repo baru (commit lokal saja): Junior-Coding-ID/rootprint-v3. JANGAN upload GitHub / bundle / submit — itu kerja parent.

## VONIS YANG DIBAWA (Gemini cross-check, 3 prompt, haloakuntiktok Pro Neon High, GATE YA)
GANTI ke v1.2 FINAL LOCK "ROOTPRINT: Full-Season Living-Beds & Golden Can Pass". Duel buta final: v1.2 22,9 vs v1 20,0 (+2,9, di atas ambang telak 2,0). Peringatan: angka duel adalah penilaian Gemini, BUKAN skor juri make.fun — garis mainnya diklaim terverifikasi dari sim.js/crops.js, TAPI kamu WAJIB membuktikan sendiri lewat simulasi sebelum vonis GO.

## LANGKAH 0 (WAJIB DULU, sebelum tulis build): REPLAY GARIS GEMINI
Tulis script node kecil (fresh, di sesi ini) yang memainkan garis 18 hari Gemini lewat sim.js ASLI (import dari game/src/sim.js) dan cetak state tiap checkpoint. Verifikasi ANGKA PERSIS klaim Gemini:
- shot-01 garden: Spring Day 5, crate 0/9, koin 54, 7/8 bed hidup, sweepsLeft 2, B2 retak kering moisture 15.
- shot-02 soil: Summer Day 11, crate 7/9, koin 172, 7/8 bed, B4–B5 kering moisture 25.
- shot-03 festival: Summer Day 12, crate 9/9 COMPLETE, koin 232, trophy true, 6/8 bed, kaleng emas.
- shot-04 autumn: Autumn Day 17, crateDone, trophy, koin 243, 7/8 bed, TEPAT 3 Pumpkin 4/4 di B4,B6,B7 (label layar 1-indexed) + Pumpkin bertahap B1 3/4, B3 3/4, B5 2/4, B2 1/4.
- 0 blocked tick di seluruh garis; semua sweep legal (1 bed atau 2 bed bersebelahan sebaris); tidak ada tanam di bed yang sudah terisi; koin tidak pernah negatif.
Kalau SATU ANGKA SAJA menyimpang: coba SATU garis koreksi dalam intent desain yang sama (file beku sama, perubahan render sama, hari shot sama). Kalau garis koreksi juga tidak jalan → NO-GO, BERHENTI, laporkan apa yang gagal (jangan submit, jangan lanjut build).

## BEKU 100% (git diff HARUS 0): game/src/sim.js, crops.js, hud.js, layout.js, input.js, rng.js, main.ts, vendor/makefun-game.ts, LICENSE. Judul tetap ROOTPRINT. Tanpa HUD/label/angka baru.
## UBAH TERBATAS (hanya ini):
- game/src/render.js HANYA drawGardener (~18 baris): const gold = Boolean(state.trophy); scale kaleng 1.18; palet kuningan/tembaga #d4924a/#7a4c1e/#3f260d + kilau #f3c98b saat trophy false; emas #f4c430/#b88412/#6b4904 + kilau #fff4b8 + 3 titik kilau #fff9d6 saat trophy true. (Kaleng emas hanya masuk akal di shot-03/04 karena trophy true setelah Festival.)
- game/src/shots.js: playFestivalLine / playAutumnLine / buildShot mengikuti garis 18 hari TERVERIFIKASI (dari Langkah 0).
- tests/playtest.mjs: assertion BARU sesuai garis terverifikasi (ganti angka kanonik lama: garden Day 5/crate 0/koin 54/7 bed; soil Day 11/crate 7/koin 172/7 bed; festival Day 12/crate 9/trophy/koin 232/6 bed; autumn Day 17/crateDone/trophy/koin 243/7 bed, 3 Pumpkin 4/4 di B4,B6,B7 + 4 Pumpkin bertahap).
- tests/gates.mjs: HANYA G2 (garden Day 5/crate 0/planted ≥6/≥2 tahap/sweepsLeft ≤3 + soil Day 11/crate 7).
- README.md sinkronisasi opsional. dossier.json JANGAN dibuat manual (main.ts menghasilkannya otomatis di /output).

## GATE (semua harus PASS, kalau satu gagal → NO-GO):
P0 baseline hijau → P1 render+shots → P2 playtest + G2 → P3 render 4 PNG 1280x800 (tiap ≤256 KiB) + gates penuh G1–G12 + git diff (hanya file yang diizinkan berubah) → P4 glance side-by-side v1.2 vs v1 (contact sheet 768x480 + 256x160).
- main.ts 2x byte-identik (G11). PNG tepat 4, 1280x800, ≤256 KiB (G10).
- G5 kill switch: kalau di side-by-side v1.2 TIDAK langsung terlihat lebih hidup/kaya musim dan kaleng lebih terbaca dari v1 → NO-GO, fallback v1 commit 144c5248 apa adanya.
- NO-GO MUTLAK: blocked tick / penyimpangan simulasi / gate gagal / PNG melanggar caps / kaleng 1.18x menabrak BED 1/BED 5 atau nama Mara (turunkan ke 1.10x, kalau masih aneh rollback) / side-by-side tidak jelas lebih baik.

## OUTPUT YANG DILAPORKAN KE PARENT
Vonis GO atau NO-GO + bukti: output replay Langkah 0 (angka checkpoint vs klaim), sha256 main.ts + entry, hasil playtest + gates (log), verdict glance + catatan side-by-side, commit lokal (sha + pesan), session id build ini, daftar file yang berubah (git diff --stat). Tulis juga BUKTI-SUBMIT.md (hasil lengkap + H2H vs v1) dan PROMPT.md (SATU pesan user verbatim berisi instruksi build FINAL LOCK ini). JANGAN upload/bundle/submit.
