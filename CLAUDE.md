# Dinyo Cursor — panduan untuk Claude Code

Aplikasi Windows gratis (Tauri v2 / Rust + HTML/JS): dino dari boneka Arm menempel di kursor. Pengguna memilih SATU animasi; tidak ada mesin state. Kursor Windows asli TIDAK disembunyikan. Pointer default titik hitam.

Pemilik: Arm (bahasa Indonesia, suka komunikasi to the point). Balas dalam bahasa Indonesia.

## Baca dulu (urutan)
1. `docs/prd-dinyo-cursor.md` — apa dan kenapa (disetujui, v1.1). Bagian **Task 0** di paling atas wajib dikerjakan lebih dulu.
2. `docs/superpowers/plans/2026-12-28-rencana-implementasi-dinyo-cursor.md` — 9 tugas, kerjakan berurutan, satu commit per tugas. Sudah disetujui Arm.
3. `docs/reference/picker.js` — kode demo lama: acuan gambar (bayangan, pointer, balon "DINYO!", Zzz). Ini template; placeholder `__DATA__` bukan bug. Jangan dijalankan, cukup dibaca dan dipindah ke `src/draw.js`.

## Aturan keras
- Hanya hook mouse `WH_MOUSE_LL`. Keyboard tidak boleh dibaca/disimpan/dikirim. Hook tidak boleh menelan event.
- Klik kiri dan kanan memicu animasi klik; klik tengah diabaikan.
- Mulut dino selalu tertutup. Jangan menambah aset atau nama dari Cat Cursor.
- RAM total (app + semua `msedgewebview2`) target ≤ 200 MB, batas keras 300 MB; CPU < 3%.
- Tanpa telemetri dan tanpa jaringan.
- Kode Rust kecil dan berkomentar jelas (Arm belajar Rust dari sini).
- Aset di `src/assets/` bukan MIT; lihat `ASSETS-LICENSE.md`. Jangan mengunggah klip Veo mentah atau file besar lain.
- Repo ini **privat** sampai validasi selesai. Jangan mengubah visibilitas; itu keputusan Arm.
- Pakai `superpowers:test-driven-development` (uji dulu) dan `superpowers:systematic-debugging` bila ada bug. Review akhir: `superpowers:requesting-code-review`.
- Dokumen rencana tidak boleh berjudul memuat kata "PRD".

## Lingkungan
- PC Arm: Windows 11, skala 125%, **satu monitor**. Monitor kedua tidak bisa diuji → beri label "belum diuji".
- Arm belum punya Rust. Pilihan: (a) pasang `rustup` + Visual Studio Build Tools (MSVC) lalu `npm install` dan `npx tauri dev`; atau (b) pakai CI GitHub Actions (`windows-latest`) dan unduh artifact `.exe`. Pilih (a) bila Arm setuju memasangnya; tanyakan sekali.
- Uji JS: `node --test tests/`. Uji Rust murni: `cargo test --manifest-path src-tauri/Cargo.toml`.
- "Rasa" (mulus, tembus klik, tidak mengganggu mengetik) hanya bisa dinilai Arm. Setiap tugas yang bertanda "Uji Arm" berhenti dan menunggu laporan Arm.

## Status saat serah terima (2026-12-28)
- Spike lulus 7 kriteria di PC Arm (klik tembus, mengikuti kursor, klik global, fokus aman, CPU ringan, keluar via tray, 125%). RAM total 174 MB (pengukuran awal, belum 1 jam).
- Aset dino sudah ada di `src/assets/` (7 animasi, 5,2 MB) dan `manifest.json` sudah dibuat → **Tugas 3 tinggal verifikasi**, bukan impor.
- Tugas 1–2 dan 4–9 belum dikerjakan.
