<p align="center">
  <img src="docs/images/banner.png" alt="Dinyo Cursor: dino imut yang menempel di kursor Windows" width="100%">
</p>

<p align="center">
  <a href="README.md">English</a> · <b>Bahasa Indonesia</b>
</p>

<p align="center">
  <a href="https://github.com/4rmnd/dinyo-cursor/releases/latest"><img alt="Rilis terbaru" src="https://img.shields.io/github/v/release/4rmnd/dinyo-cursor?label=rilis&color=8faa8c"></a>
  <a href="https://github.com/4rmnd/dinyo-cursor/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/4rmnd/dinyo-cursor/actions/workflows/ci.yml/badge.svg"></a>
  <img alt="Platform" src="https://img.shields.io/badge/platform-Windows%2010%20%7C%2011-5b4030">
  <img alt="Dibuat dengan Tauri" src="https://img.shields.io/badge/Tauri-v2-f4c542">
  <a href="LICENSE"><img alt="Lisensi kode: MIT" src="https://img.shields.io/badge/kode-MIT-8faa8c"></a>
</p>

<p align="center">
  <b>Dinyo Cursor</b> membuat dino mungil dari boneka milik Arm menempel di kursor Windows-mu.<br>
  Gratis, tanpa telemetri, tanpa jaringan, dan kodenya terbuka.
</p>

<p align="center">
  <a href="https://github.com/4rmnd/dinyo-cursor/releases/latest"><b>⬇️ Unduh installer</b></a>
  &nbsp;·&nbsp; <a href="#fitur">Fitur</a>
  &nbsp;·&nbsp; <a href="#cara-pakai">Cara pakai</a>
  &nbsp;·&nbsp; <a href="#privasi-dan-keamanan">Privasi</a>
  &nbsp;·&nbsp; <a href="#bangun-sendiri">Bangun sendiri</a>
</p>

---

<p align="center">
  <img src="docs/images/demo.gif" alt="Demo: dino senang dan berseru DINYO! saat diklik" width="440">
</p>

## Fitur

- 🦖 **Dino selalu menemani kursor.** Gerakannya halus, dan di dekat tepi layar dia meluncur pindah sisi supaya tidak terpotong.
- 🎬 **7 animasi, pilih satu.** Diam bernapas, jalan, tidur, guling, panik goyang, serta dua animasi yang main setiap kamu klik.
- 🖱️ **Pointer ikut berganti.** Kursor Windows diganti panah stiker, panah hijau dino, panah klasik, atau titik hitam. Berlaku di seluruh sistem, termasuk taskbar dan menu Start. Bisa dikembalikan ke kursor asli kapan saja.
- 🌫️ **Tidak menghalangi bacaan.** Saat mouse diam, dino memudar (tingkatnya bisa kamu pilih) dan klik membangunkannya lagi. Dino juga bisa ditaruh di atas kursor supaya teks di bawahnya bebas.
- ⚙️ **Semua lewat ikon tray.** Ukuran kecil/sedang/besar, Jeda, mulai bersama Windows. Pilihanmu tersimpan otomatis.
- 🪶 **Ringan.** CPU di bawah 1% dan latensi rata-rata kurang dari 1 ms (angkanya di [Performa](#performa)).
- 🚫 **Klik tembus.** Dino tidak pernah mencegat klik atau mencuri fokus, jadi mengetik dan bekerja tetap normal.

## Galeri animasi

<p align="center">
  <img src="docs/images/animasi.png" alt="Ketujuh animasi dino" width="100%">
</p>

Animasi **Gepeng** dan **Senang + DINYO!** berupa animasi pemicu: dino diam, lalu memainkan animasinya sekali setiap kamu klik kiri atau kanan. Klik tengah diabaikan.

## Pasang

1. Buka halaman [**Releases**](https://github.com/4rmnd/dinyo-cursor/releases/latest) dan unduh `Dinyo.Cursor_…_x64-setup.exe`.
2. Jalankan installer-nya.
3. Cari ikon dino di tray (pojok kanan bawah, mungkin di *hidden icons*).

> [!NOTE]
> **Peringatan SmartScreen.** Aplikasi ini belum ditandatangani kode (sertifikatnya berbayar), jadi Windows bisa menampilkan *"Windows protected your PC"*. Klik **More info → Run anyway** jika kamu percaya. Seluruh kodenya bisa kamu baca di repo ini.

**Persyaratan:** Windows 10 atau 11. Windows 11 sudah membawa WebView2; di Windows 10 kamu mungkin perlu memasang [runtime WebView2](https://developer.microsoft.com/microsoft-edge/webview2/).

## Cara pakai

Tidak ada jendela utama. Klik kanan ikon dino di tray untuk membuka menu:

| Menu | Isi |
|---|---|
| **Animasi** | Diam bernapas · Jalan di tempat · Tidur · Guling · Panik goyang · Gepeng (klik) · Senang + DINYO! (klik) |
| **Pointer** | Kursor Windows asli · Titik hitam · Panah stiker · Panah hijau dino · Panah klasik hitam |
| **Ukuran** | Kecil · Sedang · Besar |
| **Posisi dino** | Kanan-bawah kursor · Kanan-atas kursor |
| **Memudar saat mouse diam** | Tidak memudar · Sedikit (60%) · Sedang (30%) · Hampir hilang (10%) |
| **Jeda** | Menyembunyikan dino dan mengembalikan kursor asli sementara |
| **Mulai bersama Windows** | Jalan otomatis saat login (default mati) |
| **Keluar** | Menutup aplikasi dan mengembalikan kursor asli |

Pengaturan disimpan di `%APPDATA%\com.dinyo.cursor\settings.json`. Hapus berkas itu untuk kembali ke pengaturan awal.

## Privasi dan keamanan

Dinyo Cursor memasang **hook mouse global** (`WH_MOUSE_LL`) supaya tahu posisi kursor dan klik kiri/kanan di aplikasi mana pun. Yang dilakukan dan tidak dilakukannya:

| ✅ Yang dilakukan | ❌ Yang tidak pernah dilakukan |
|---|---|
| Membaca posisi dan klik kiri/kanan mouse | Membaca, menyimpan, atau mengirim **keyboard** |
| Menyimpan pengaturan di komputermu | Mengirim data apa pun lewat jaringan (tidak ada telemetri) |
| Meneruskan setiap event mouse ke aplikasi lain | Menelan atau mengubah klikmu |

**Game online dan anti-cheat.** Hook mouse global kadang dicurigai oleh anti-cheat atau antivirus. Gunakan **Jeda** saat bermain game online. Dino juga tidak dijamin tampil di atas game layar penuh eksklusif atau layar kunci.

**Kursor sistem.** Aplikasi mengganti gambar kursor Windows. Keluar lewat tray → **Keluar** mengembalikannya. Kalau aplikasi mati paksa, kursor tetap bergambar pointer dino (tetap terlihat) sampai aplikasi dijalankan lagi lalu keluar normal, atau sampai kamu logoff atau restart.

## Performa

Diukur di Windows 11, skala layar 125%, satu monitor.

| Metrik | Hasil | Target |
|---|---|---|
| Latensi hook → tampilan | rata-rata 0,8–0,9 ms, maksimum 3–4 ms | ≤ 50 ms |
| CPU (setelah 1 jam) | 0,7% | < 3% |
| RAM total (app + semua proses WebView2) | 64–199 MB | ≤ 200 MB (batas keras 300 MB) |
| Stabil selama 1 jam | ya, tanpa crash dan tanpa tanda kebocoran | ya |

RAM paling tinggi terjadi saat animasi berulang sedang aktif; saat tampilan diam, aplikasi berhenti menggambar dan memorinya turun. Rinciannya ada di [docs/hasil-validasi.md](docs/hasil-validasi.md).

## Batasan yang diketahui

- 🖥️ **Monitor kedua: belum diuji.** Overlay saat ini menutupi monitor utama saja.
- 📐 Skala layar diuji di 125%. Skala 100% dan 150% belum diuji.
- 🧱 Dino tidak tampil di atas taskbar dan menu Start (kursornya tetap terlihat di sana).
- 🎮 Tidak dijamin tampil di game layar penuh eksklusif.

Menemukan masalah? Silakan buka [issue](https://github.com/4rmnd/dinyo-cursor/issues) dan sebutkan versi Windows serta skala layarmu.

## Bangun sendiri

Butuh [Node.js](https://nodejs.org), [Rust](https://rustup.rs), dan Visual Studio Build Tools (beban kerja *Desktop development with C++*).

```powershell
npm install
npx tauri build --no-bundle        # hasil: src-tauri/target/release/dinyo-cursor.exe
npx tauri build                    # sekaligus membuat installer NSIS

node --test tests/*.test.js        # uji logika JS
cargo test --manifest-path src-tauri/Cargo.toml   # uji Rust
```

Menjalankan `dinyo-cursor.exe --hud` menampilkan fps dan latensi di pojok kiri atas, berguna untuk mengukur performa.

### Struktur proyek

| Berkas | Fungsi |
|---|---|
| `src-tauri/src/main.rs` | Perakitan: jendela overlay, plugin, perintah ke JS |
| `src-tauri/src/hook.rs` | Hook mouse global dan pengiriman event |
| `src-tauri/src/cursor.rs` | Memasang dan memulihkan kursor sistem |
| `src-tauri/src/settings.rs` | Pengaturan (muat/simpan JSON, tahan data rusak) |
| `src-tauri/src/tray.rs` | Menu tray |
| `src/logic.js` | Logika murni: penempatan dino, pemutar frame, transisi halus |
| `src/app.js`, `src/draw.js` | Loop gambar kanvas dan fungsi gambar |
| `src/assets/` | Frame animasi dino (WebP) dan `manifest.json` |
| `tests/` | Uji logika dan manifest aset |

Rust memegang overlay, hook, tray, dan pengaturan; HTML/JS memegang gambar dan animasi. Logika murni dipisah dari Tauri supaya bisa diuji otomatis. CI (GitHub Actions) menjalankan semua uji, membangun installer, dan membuat Release otomatis saat ada tag `v*`.

## Lisensi

- **Kode:** [MIT](LICENSE).
- **Aset dino** (`src/assets/` dan gambar di `docs/images/`): khusus untuk aplikasi ini, lihat [ASSETS-LICENSE.id.md](ASSETS-LICENSE.id.md). Karakternya adalah boneka milik Arm; jangan dipakai ulang di produk lain atau untuk keperluan komersial tanpa izin tertulis.

## Kredit

Dibuat oleh **Arm** ([@4rmnd](https://github.com/4rmnd)), dengan bantuan Claude Code. Dibangun dengan [Tauri](https://tauri.app).
