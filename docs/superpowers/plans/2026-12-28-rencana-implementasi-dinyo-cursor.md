# Rencana Implementasi Dinyo Cursor

> **Untuk pelaksana:** WAJIB pakai superpowers:subagent-driven-development atau superpowers:executing-plans. Langkah memakai kotak centang (`- [ ]`).

**Tujuan:** Mengubah spike (lingkaran placeholder) menjadi aplikasi tray Windows: dino animasi terpilih menempel di kursor.

**Arsitektur:** Rust (Tauri v2) memegang jendela overlay, hook mouse, tray, pengaturan, dan autostart. HTML/JS memegang gambar dan animasi. Logika murni (penempatan, penjadwalan frame, pengaturan) dipisah ke modul tanpa Tauri supaya bisa diuji otomatis.

**Tech Stack:** Tauri 2, `windows-sys`, `serde`/`serde_json`, `tauri-plugin-single-instance`, `tauri-plugin-autostart`, JS biasa (tanpa framework), `node --test`, GitHub Actions `windows-latest`.

**Spec:** `docs/prd-dinyo-cursor.md` (v1.1, disetujui)

**Catatan lingkungan:** Rust Windows TIDAK bisa dikompilasi di sandbox. Verifikasi Rust = push lalu tunggu CI (`gh run watch`/polling API). Uji JS jalan lokal dengan `node --test`. Pengujian "rasa" (mulus, tembus klik) hanya bisa dilakukan Arm di PC-nya.

## Global Constraints

- Hanya hook mouse `WH_MOUSE_LL`; keyboard tidak pernah dibaca, disimpan, atau dikirim. Hook tidak boleh menelan event (selalu `CallNextHookEx`).
- Klik kiri dan kanan memicu animasi klik; klik tengah diabaikan.
- Kursor asli Windows tidak disembunyikan. Pointer default titik hitam.
- Nilai awal: animasi `idle`, pointer `dot`, ukuran `medium`, `paused=false`, `autostart=false`.
- ID animasi: `idle`, `walk`, `sleep`, `roll`, `shake`, `click`, `volume`. ID pointer: `dot`, `arrow`, `fin`, `crest`, `heart`, `star`. Ukuran: `small`=0.45, `medium`=0.62, `large`=0.85 (skala sprite).
- Mulut dino selalu tertutup. Tidak ada aset atau nama Cat Cursor.
- RAM total target ≤ 200 MB, batas keras 300 MB. CPU < 3%.
- Tanpa telemetri, tanpa jaringan.
- Kode Rust kecil dan berkomentar (Arm belajar Rust dari sini).
- Judul dokumen rencana tidak boleh memuat kata "PRD".
- Repo harus privat sebelum aset dino diunggah (Arm yang mengubahnya; sesi ini tidak bisa).

## Review Focus

1. Kursor di sudut kanan-bawah layar: dino tetap terlihat penuh (pindah sisi), tidak keluar layar.
2. Berkas pengaturan rusak, kosong, atau berisi ID tidak dikenal: aplikasi tetap jalan dengan nilai awal.
3. Klik cepat berulang saat animasi klik masih berputar: animasi mulai ulang dari awal, tidak macet atau menumpuk.
4. Aplikasi dibuka dua kali: instance kedua langsung keluar.
5. Mouse 1000 Hz: CPU tetap rendah, dino tetap mulus.

## Struktur Berkas

| Berkas | Tanggung jawab |
|---|---|
| `src-tauri/src/main.rs` | Perakitan: jendela, thread, plugin. Tipis. |
| `src-tauri/src/hook.rs` | Hook mouse WH_MOUSE_LL + channel event (dipindah dari spike). |
| `src-tauri/src/settings.rs` | Struct `Settings`, load/save JSON, tanpa Tauri (bisa diuji). |
| `src-tauri/src/tray.rs` | Membangun menu tray dan menanggapi klik menu. |
| `src/logic.js` | Fungsi murni: penempatan dino dan pemutar frame. |
| `src/app.js` | Loop gambar kanvas, menerima event `mouse` dan `settings`. |
| `src/draw.js` | Menggambar sprite, bayangan, pointer, balon "DINYO!". |
| `src/index.html` | Kanvas transparan + memuat skrip. |
| `src/assets/` | `manifest.json` dan `frames/<anim>/NNN.webp`. |
| `tests/logic.test.js` | Uji `logic.js` dengan `node --test`. |
| `.github/workflows/ci.yml` | Uji JS + `cargo test` + build exe (menggantikan `spike.yml`). |

---

### Task 1: Pecah Rust dan siapkan CI

**Files:**
- Create: `src-tauri/src/hook.rs`, `.github/workflows/ci.yml`
- Modify: `src-tauri/src/main.rs`
- Delete: `.github/workflows/spike.yml`

**Interfaces:**
- Produces: `hook::start(app: tauri::AppHandle, origin_x: i32, origin_y: i32)` memasang hook dan mulai mengirim event `"mouse"` (payload `{kind:"move"|"left"|"right", x:i32, y:i32, t:u64}`; x,y dalam piksel fisik relatif ke pojok overlay).

- [ ] **Step 1:** Pindahkan `MouseEv`, `mouse_proc`, thread hook, dan thread emitter dari `main.rs` ke `hook.rs` apa adanya; `main.rs` memanggil `hook::start`. Perilaku tidak berubah.
- [ ] **Step 2:** `ci.yml` (pemicu push + manual) dengan job: `node --test tests/` ; `cargo test --manifest-path src-tauri/Cargo.toml` ; `npx tauri build --no-bundle` ; unggah `dinyo-cursor.exe` sebagai artifact.
- [ ] **Step 3:** Push; tunggu CI hijau. Hasil yang diharapkan: semua job sukses (job node boleh kosong sampai Task 2).
- [ ] **Step 4:** Commit `refactor: pisah hook, ganti spike.yml dengan ci.yml`.

### Task 2: Logika murni JS (penempatan + pemutar frame)

**Files:**
- Create: `src/logic.js`, `tests/logic.test.js`

**Interfaces:**
- Produces:
  - `placeDino(cursor:{x,y}, view:{w,h}, box:{w,h}, offset:{dx,dy}) -> {x:number, y:number, flip:boolean}` — posisi kiri-atas kotak dino. Normal: kanan-bawah kursor (`cursor + offset`). Jika kotak melewati tepi kanan, pindah ke kiri kursor dan `flip=true`; jika melewati tepi bawah, pindah ke atas kursor. Hasil selalu di dalam `view`.
  - `createPlayer(def:{frames:number, fps:number, loop:boolean, trigger:boolean, gapMs?:number}) -> Player`
  - `tick(p:Player, dtMs:number) -> Player`, `fire(p:Player) -> Player`, `frameOf(p:Player) -> number`.
  - Aturan: `loop` berputar terus (dengan jeda `gapMs` di frame terakhir bila ada). `trigger` diam di frame 0, `fire` memulai dari frame 0 dan berhenti kembali di frame 0 setelah frame terakhir; `fire` saat sedang main mengulang dari awal.

- [ ] **Step 1: Tes gagal.** Di `tests/logic.test.js` tulis: `placeDino` di tengah layar → `{x:cx+dx,y:cy+dy,flip:false}`; kursor di `(view.w-5, 100)` → `flip:true` dan `x+box.w <= view.w`; kursor di `(100, view.h-5)` → `y+box.h <= view.h`; kursor di sudut kanan-bawah → kotak sepenuhnya di dalam `view`; `trigger` tanpa `fire` → `frameOf` tetap 0 setelah `tick(1000)`; `fire` lalu `tick` sebesar `frames/fps` detik → kembali 0 dan `playing=false`; `fire` dua kali berturut-turut → mulai lagi dari 0; `loop` 24 frame pada 24 fps setelah 1000 ms kembali ke frame 0.
- [ ] **Step 2:** Jalankan `node --test tests/` → GAGAL (modul belum ada).
- [ ] **Step 3:** Implementasi `src/logic.js` (ES module, fungsi murni, tanpa DOM).
- [ ] **Step 4:** Jalankan `node --test tests/` → LULUS.
- [ ] **Step 5:** Commit `feat: logika penempatan dan pemutar frame`.

### Task 3: Impor aset dino

**Files:**
- Create: `src/assets/manifest.json`, `src/assets/frames/*/*.webp`, `ASSETS-LICENSE.md`
- Source: `/home/claude/dino/manifest.json` dan `/home/claude/dino/frames/<anim>/` di sandbox (idle, walk, sleep, scroll→`roll`, shake, click, volume).

**Interfaces:**
- Produces: `manifest.json` berbentuk `{ "<id>": { "frames": number, "fps": number, "trigger": boolean, "loop": boolean, "gapMs": number, "sc": number, "bubble": boolean, "dir": "frames/<id>" } }` untuk ketujuh ID. `volume` punya `bubble:true`; `click` dan `volume` punya `trigger:true`; `sleep` dan `walk` memakai `sc` dari manifest lama.

- [ ] **Step 1:** Verifikasi sumber ada: `ls /home/claude/dino/frames` menampilkan tujuh folder (atau `scroll` untuk `roll`). Jika hilang, STOP dan lapor ke Arm (jangan membuat ulang).
- [ ] **Step 2:** Salin frame dan tulis `manifest.json` sesuai bentuk di atas (ganti nama `scroll`→`roll`). Periksa ukuran total ≤ 8 MB (`du -sh src/assets`).
- [ ] **Step 3:** Tulis `ASSETS-LICENSE.md`: aset dino milik Arm, hanya untuk aplikasi ini; karakter tidak untuk dipakai ulang secara komersial; dihasilkan dengan bantuan AI.
- [ ] **Step 4:** Tulis tes sederhana di `tests/logic.test.js`: tiap ID di manifest punya `frames` = jumlah berkas webp di foldernya. Jalankan → LULUS.
- [ ] **Step 5:** Pastikan Arm sudah mengubah repo ke privat SEBELUM push. Commit `feat: aset animasi dino`.

### Task 4: Renderer — dino menggantikan lingkaran

**Files:**
- Create: `src/draw.js`, `src/app.js`
- Modify: `src/index.html` (satu `<canvas>` transparan penuh layar + `<script type="module" src="app.js">`)
- Referensi port: `/home/claude/dino/picker.js` (gambar bayangan, titik pointer, balon "DINYO!" — jalur tunggal, font `700 14px system-ui`, tinggi 26, radius 9).

**Interfaces:**
- Consumes: `placeDino`, `createPlayer`, `tick`, `fire`, `frameOf` (Task 2); `manifest.json` (Task 3); event Tauri `"mouse"` (Task 1).
- Produces: `draw.js` mengekspor `drawFrame(ctx, img, x, y, scale, flip)`, `drawPointer(ctx, id, x, y)`, `drawBubble(ctx, x, y, k)` dengan `k` indeks frame (animasi pop-in k 3..8, menyusut k 23..27).
- Produces: `app.js` memuat semua frame (`Image`/`createImageBitmap`) sekali di awal, mendengar `"mouse"`: `move` memperbarui target kursor; `left`/`right` memanggil `fire` bila animasi terpilih `trigger`.

- [ ] **Step 1:** Implementasi `draw.js` dan `app.js` sesuai antarmuka; `app.js` memakai setelan awal (idle, dot, medium) sampai Task 5 mengirim `settings`.
- [ ] **Step 2:** Hapus HUD spike dari `index.html` (HUD dipindah ke mode debug `?hud=1` yang menampilkan fps dan latensi).
- [ ] **Step 3:** Push; CI hijau; unduh artifact. **Uji Arm:** dino idle mengikuti kursor; titik hitam di ujung kursor; klik kiri/kanan tidak mengubah apa pun karena `idle` bukan trigger.
- [ ] **Step 4:** Commit `feat: renderer dino di overlay`.

### Task 5: Pengaturan (Rust murni) dan penyambungan ke tampilan

**Files:**
- Create: `src-tauri/src/settings.rs`
- Modify: `src-tauri/Cargo.toml` (tambah `serde_json = "1"`), `src-tauri/src/main.rs`, `src/app.js`

**Interfaces:**
- Produces:
  - `pub struct Settings { pub animation: String, pub pointer: String, pub size: String, pub paused: bool, pub autostart: bool }` dengan `Serialize, Deserialize, Clone, PartialEq, Debug`.
  - `impl Default for Settings` (nilai awal Global Constraints).
  - `Settings::load(path: &std::path::Path) -> Settings` — berkas hilang, rusak, atau ID tidak dikenal → nilai awal (ID tak dikenal diganti nilai awalnya per bidang).
  - `Settings::save(&self, path: &std::path::Path) -> std::io::Result<()>`.
  - Perintah Tauri `get_settings() -> Settings`; event `"settings"` (payload `Settings`) dikirim tiap perubahan.

- [ ] **Step 1: Tes gagal** di `settings.rs` (`#[cfg(test)]`): `load` berkas tidak ada → default; berkas `"{{{"` → default; JSON dengan `"animation":"zzz"` → `animation == "idle"` dan bidang valid lain tetap; simpan lalu muat → sama; tulis ke folder tak ada → `Err`.
- [ ] **Step 2:** Push; CI `cargo test` harus GAGAL (fungsi belum ada). (Jika menulis tes dan implementasi dalam satu commit, jalankan CI sebelum dan sesudah implementasi.)
- [ ] **Step 3:** Implementasi `settings.rs`; lokasi berkas = folder data aplikasi (`app.path().app_config_dir()`) + `settings.json`.
- [ ] **Step 4:** `main.rs` memuat setelan saat start, menyimpannya di `Mutex<Settings>` (state Tauri), mendaftarkan `get_settings`. `app.js` memanggil `get_settings` saat mulai dan mendengar event `"settings"` untuk mengganti animasi, pointer, ukuran, dan menyembunyikan dino saat `paused`.
- [ ] **Step 5:** Push; CI hijau (termasuk `cargo test`). Commit `feat: pengaturan tersimpan`.

### Task 6: Menu tray

**Files:**
- Create: `src-tauri/src/tray.rs`
- Modify: `src-tauri/src/main.rs`

**Interfaces:**
- Consumes: `Settings` (Task 5).
- Produces: `tray::build(app: &tauri::AppHandle) -> tauri::Result<()>` — menu: submenu Animasi (7 item bercentang tunggal), submenu Pointer (6), submenu Ukuran (3), item Jeda (centang), item "Mulai bersama Windows" (centang), item Keluar. Klik item mengubah `Settings`, menyimpan, memperbarui centang, dan mengirim event `"settings"`. Label animasi: Diam bernapas, Jalan di tempat, Tidur, Guling, Panik goyang, Gepeng (klik), Senang + DINYO! (klik).

- [ ] **Step 1:** Implementasi `tray.rs`; `Keluar` memanggil `app.exit(0)`.
- [ ] **Step 2:** Push; CI hijau; **Uji Arm:** ganti animasi lewat tray → berubah langsung; tutup dan buka app → pilihan diingat; Jeda menyembunyikan dino; klik kiri/kanan memicu `click` dan `volume` (balon DINYO!).
- [ ] **Step 3:** Commit `feat: menu tray`.

### Task 7: Instance tunggal dan autostart

**Files:**
- Modify: `src-tauri/Cargo.toml`, `src-tauri/src/main.rs`, `src-tauri/src/tray.rs`, `src-tauri/capabilities/default.json`

**Interfaces:**
- Consumes: `Settings.autostart`, item tray "Mulai bersama Windows".
- Produces: plugin `tauri-plugin-single-instance` (instance kedua keluar) dan `tauri-plugin-autostart` (diaktifkan/dimatikan sesuai `Settings.autostart`).

- [ ] **Step 1:** Tambah kedua plugin dan izin yang diperlukan; saat item autostart di-toggle, panggil enable/disable.
- [ ] **Step 2:** Push; CI hijau; **Uji Arm:** jalankan `.exe` dua kali → hanya satu proses di Task Manager; centang autostart → muncul di Startup apps; matikan → hilang.
- [ ] **Step 3:** Commit `feat: instance tunggal dan autostart`.

### Task 8: Hemat sumber daya

**Files:**
- Modify: `src/app.js`, `src-tauri/src/hook.rs` (jika perlu)

**Interfaces:**
- Consumes: loop gambar dari Task 4.

- [ ] **Step 1:** Gambar ulang hanya saat ada perubahan (animasi berjalan, kursor bergerak, atau balon aktif); saat `paused` hentikan loop `requestAnimationFrame` sepenuhnya.
- [ ] **Step 2:** Batasi kanvas ke ukuran fisik overlay (tanpa skala ganda); hapus `will-change` yang tidak perlu.
- [ ] **Step 3:** Push; **Ukur oleh Arm** di Task Manager (tab Details, jumlahkan `dinyo-cursor` dan semua `msedgewebview2` anaknya): RAM dan CPU saat idle 5 menit. Tulis angkanya di `docs/hasil-validasi.md`. Hasil harus ≤ 200 MB (keras 300 MB).
- [ ] **Step 4:** Commit `perf: hemat render saat tidak berubah`.

### Task 9: Validasi M4 dan persiapan rilis M5

**Files:**
- Create: `README.md`, `LICENSE` (MIT untuk kode), `docs/hasil-validasi.md`
- Modify: `.github/workflows/ci.yml` (tambah build installer NSIS dan job rilis dari tag)

- [ ] **Step 1:** Tulis `docs/hasil-validasi.md` berisi tabel kriteria PRD (klik tembus, mengikuti kursor, klik global, fokus, CPU, RAM, keluar bersih, 1 jam stabil, 125%, latensi dari `?hud=1`) dan hasil dari Arm. Monitor kedua: "belum diuji".
- [ ] **Step 2:** `README.md`: apa ini, cara pasang, peringatan SmartScreen, catatan hook mouse (hanya mouse, tombol Jeda untuk game dengan anti-cheat), lisensi kode MIT + aset terpisah, kredit boneka milik Arm.
- [ ] **Step 3:** Periksa rahasia dan berkas besar: `git ls-files | xargs du -ch | tail -1` dan cari token/kunci dengan `grep -rIiE "token|secret|api[_-]?key" --exclude-dir=node_modules --exclude-dir=target .`. Hasil harus bersih.
- [ ] **Step 4:** Setelah SEMUA kriteria lulus dan Arm setuju, Arm mengubah repo ke publik; buat tag `v0.1.0` agar CI membuat Release dengan installer.
- [ ] **Step 5:** Commit `docs: README, lisensi, hasil validasi`.
