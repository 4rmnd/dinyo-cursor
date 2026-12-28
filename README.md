# Dinyo Cursor

Dino lucu dari boneka milik Arm yang menempel di kursor Windows kamu. Gratis, tanpa telemetri, tanpa jaringan.

- Pilih **satu** animasi dari menu tray (diam bernapas, jalan, tidur, guling, panik goyang, gepeng saat klik, senang + "DINYO!" saat klik).
- Kursor Windows diganti pointer panah stiker, panah hijau dino, panah klasik, atau titik hitam (atau kembalikan yang asli).
- Dino memudar saat mouse diam supaya teks di bawahnya tetap terbaca; klik membangunkannya lagi.
- Ukuran kecil/sedang/besar, posisi kanan-bawah atau kanan-atas kursor, Jeda, dan opsi mulai bersama Windows.
- Pilihan tersimpan otomatis.

Semua pengaturan lewat ikon di tray (pojok kanan bawah, mungkin di "hidden icons").

## Pasang

Unduh installer `.exe` dari halaman **Releases**, lalu jalankan.

**Peringatan SmartScreen.** Aplikasi ini belum ditandatangani kode (tanda tangan berbayar), jadi Windows bisa menampilkan "Windows protected your PC". Klik **More info → Run anyway** bila kamu percaya. Kodenya terbuka di repo ini.

Butuh WebView2 (sudah bawaan Windows 11; di Windows 10 mungkin perlu [runtime WebView2](https://developer.microsoft.com/microsoft-edge/webview2/)).

## Privasi dan keamanan

- Aplikasi memasang **hook mouse global** (`WH_MOUSE_LL`) untuk tahu posisi dan klik kiri/kanan. **Keyboard tidak pernah dibaca, disimpan, atau dikirim.** Klik tengah diabaikan, dan hook tidak menelan event.
- Tidak ada telemetri dan tidak ada koneksi jaringan.
- Pengaturan disimpan lokal di folder config aplikasi (`settings.json`).
- Aplikasi mengganti kursor sistem Windows. Keluar lewat tray → **Keluar** mengembalikannya. Jika aplikasi mati paksa, kursor tetap bergambar pointer dino sampai aplikasi dijalankan lalu keluar normal, atau sampai logoff/restart.

**Game dan anti-cheat.** Hook mouse global kadang dicurigai anti-cheat atau antivirus. Gunakan **Jeda** (mengembalikan kursor asli) saat bermain game online. Dino tidak dijamin tampil di atas game layar penuh eksklusif, taskbar, atau layar kunci.

## Batasan yang diketahui

- **Monitor kedua: belum diuji.** Overlay saat ini menutupi monitor utama saja.
- Skala layar diuji di 125% saja; 100% dan 150% belum diuji.
- Dino tidak tampil di atas taskbar dan menu Start (kursornya tetap terlihat).

## Bangun sendiri

Butuh Node.js, Rust (rustup), dan Visual Studio Build Tools (MSVC).

```powershell
npm install
npx tauri build --no-bundle   # hasil: src-tauri/target/release/dinyo-cursor.exe
node --test tests/*.test.js
cargo test --manifest-path src-tauri/Cargo.toml
```

## Lisensi

- Kode: [MIT](LICENSE).
- Aset dino (`src/assets/`): khusus untuk aplikasi ini, lihat [ASSETS-LICENSE.md](ASSETS-LICENSE.md). Karakter adalah boneka milik Arm; jangan dipakai ulang di produk lain tanpa izin.
