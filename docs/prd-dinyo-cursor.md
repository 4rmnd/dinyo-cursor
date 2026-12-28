---
artifact: prd
version: "1.0"
created: 2026-12-28
status: approved
---

## Task 0: Verifikasi Wajib (BLOCKING — kerjakan sebelum task lain manapun)

**Yang harus dicek**
1. Toolchain lokal: `rustc --version`, `cargo --version`, Visual Studio Build Tools (MSVC) terpasang; `npm install` lalu `npx tauri build --no-bundle` berhasil di PC Arm. Jika Arm belum mau memasang Rust, putuskan memakai CI dan catat.
2. Spike lokal: jalankan hasil build dan catat dari HUD: latensi hook→tampilan (rata-rata, maksimum) dan RAM total semua proses (app + `msedgewebview2`) setelah 5 menit idle.
3. Aset: `src/assets/manifest.json` memuat 7 animasi dan jumlah berkas webp tiap folder sama dengan `frames` di manifest.

**Cara cek**: langkah di atas; catat hasil di `docs/hasil-validasi.md` (buat berkasnya).

**Sinyal STOP**: jika build lokal tidak mungkin dan CI juga gagal, atau RAM total > 300 MB, atau latensi maksimum > 50 ms secara konsisten, HENTIKAN implementasi, lapor ke Arm, jangan lanjut ke Tugas 1.

---

# PRD: Dinyo Cursor

## Overview

### Problem Statement
Cat Cursor (kucing animasi yang menempel di kursor) hanya ada di Mac dan berbayar. Pengguna Windows tidak punya padanan gratis. Arm ingin versi gratis untuk Windows dengan karakter berbeda: dino dari boneka miliknya sendiri.

### Solution Summary
Aplikasi tray Windows kecil (Tauri/Rust + HTML/JS). Sebuah overlay transparan yang selalu di atas dan tembus klik menampilkan dino di dekat kursor. Pengguna memilih **satu** animasi dari daftar. Dino hanya memutar animasi itu, tanpa mesin state. Kursor Windows asli tidak disembunyikan.

### Target Users
Arm (pemakai pertama, penguji). Setelah lolos validasi, siapa saja di Windows 10/11 yang ingin kursor lucu gratis (repo publik).

## Goals & Success Metrics

### Goals
1. Dino mengikuti kursor dengan mulus dan tidak mengganggu pekerjaan (klik, mengetik, fokus).
2. Pengguna bisa memilih animasi, pointer, ukuran, dan autostart tanpa jendela pengaturan rumit.
3. Rilis publik di GitHub setelah lolos daftar validasi di bawah.

### Success Metrics

| Metrik | Baseline (spike 2026-12-28) | Target v1 |
|---|---|---|
| Klik tembus ke aplikasi di bawah | Lulus (Win 11, 125%) | Lulus di tiap tes |
| Dino mengikuti kursor tanpa tertinggal terlihat | Lulus | Lulus, termasuk gerak cepat |
| Klik kiri/kanan di aplikasi lain terbaca | Lulus | Lulus; klik tengah diabaikan |
| Tidak mencuri fokus saat mengetik | Lulus (Notepad) | Lulus |
| CPU rata-rata | Tidak diukur angka (dirasa ringan) | < 3% setelah 1 jam |
| RAM total (semua proses app + WebView2) | 174 MB (pengukuran awal, belum 1 jam) | Target ≤ 200 MB; batas keras 300 MB (keputusan Arm 2026-12-28). Optimasi dicoba dulu agar mendekati 150 MB |
| Keluar lewat tray bersih | Lulus | Lulus, tidak ada proses tersisa |
| Stabil 1 jam tanpa crash/kebocoran | Belum diuji | Lulus |
| Layar kedua dan skala 100/150% | Belum diuji | Layar kedua tidak bisa diuji (Arm hanya punya 1 monitor): rilis dengan label "belum diuji". Skala 125% diuji |

### Non-Goals
- Menyembunyikan kursor asli Windows.
- Mesin state / transisi antar animasi otomatis (pendekatan itu sudah dinyatakan gagal).
- Membaca keyboard, menyimpan atau mengirim data apa pun.
- Memakai aset, nama, atau animasi dari Cat Cursor.
- Menampilkan dino di atas game layar penuh eksklusif atau layar kunci.
- macOS dan Linux.

## User Stories

| ID | User Story | Prioritas |
|---|---|---|
| US-1 | Sebagai pengguna, saya ingin dino menempel di kursor tanpa menghalangi klik, agar saya bekerja seperti biasa. | P0 |
| US-2 | Saya ingin memilih satu animasi dari daftar lewat menu tray. | P0 |
| US-3 | Saya ingin animasi "klik" (gepeng, senang + DINYO!) berputar saat saya mengklik kiri atau kanan di aplikasi mana pun. | P0 |
| US-4 | Saya ingin keluar dari aplikasi dengan satu klik di tray. | P0 |
| US-5 | Saya ingin memilih ukuran dino (kecil/sedang/besar). | P1 |
| US-6 | Saya ingin pilihan saya diingat setelah aplikasi dibuka ulang. | P1 |
| US-7 | Saya ingin dino pindah sisi kursor di dekat tepi layar agar tidak terpotong. | P1 |
| US-8 | Saya ingin opsi mulai bersama Windows (default mati). | P1 |
| US-9 | Saya ingin tombol "Jeda" untuk menyembunyikan dino sementara. | P1 |
| US-10 | Saya ingin dino tampil juga di monitor lain. | P1 |

## Scope

### In Scope (v1)
- Overlay transparan, selalu di atas, tembus klik (terbukti di spike).
- Hook mouse global WH_MOUSE_LL, hanya mouse.
- 7 animasi yang sudah ada: diam bernapas, jalan di tempat, tidur, guling (scroll), panik goyang, gepeng (klik), senang + DINYO! (klik).
- Pointer: titik hitam sebagai default; 6 pilihan pointer dari demo tetap tersedia di menu.
- Menu tray: Animasi, Pointer, Ukuran (3), Jeda, Mulai bersama Windows, Keluar.
- Simpan pengaturan ke berkas lokal.
- Build `.exe` + installer via GitHub Actions.

### Out of Scope
- Hotkey global.
- Jendela pengaturan terpisah.
- Menambah animasi sendiri lewat folder.
- Update otomatis.
- Tanda tangan kode (SmartScreen akan memperingatkan; dicatat di README).

### Future Considerations
- Animasi tambahan (ngantuk, duduk, melambai) setelah v1 lolos.
- Folder animasi buatan pengguna.
- Hotkey Jeda.

## Solution Design

### Functional Requirements

#### Overlay dan input
- FR-1: Overlay transparan tanpa dekorasi, selalu di atas, tidak masuk taskbar, tembus klik, menutupi monitor.
- FR-2: Posisi kursor dan klik diterima dari hook mouse global (WH_MOUSE_LL) di thread terpisah. Callback hook hanya meneruskan event ke channel.
- FR-3: Hook hanya menangani gerak, klik kiri, dan klik kanan. Klik tengah dan semua event lain diabaikan. Hook tidak pernah menelan event (selalu meneruskan ke hook berikutnya).
- FR-4: Tidak ada hook, pembacaan, atau penyimpanan keyboard.
- FR-5: Koordinat dikonversi benar di skala 100/125/150% (piksel fisik ke piksel CSS).

#### Animasi
- FR-6: Pengguna memilih satu animasi; hanya animasi itu yang diputar. Animasi loop (diam, jalan, tidur, guling, goyang) berputar terus. Animasi pemicu (gepeng, senang + DINYO!) menampilkan frame awal statis dan diputar sekali setiap klik kiri atau kanan.
- FR-7: Dino diletakkan relatif terhadap kursor dengan penghalusan gerak; di dekat tepi layar dino pindah ke sisi seberang kursor agar tidak terpotong.
- FR-8: Saat tidak ada perubahan yang perlu digambar, aplikasi tidak menggambar ulang berlebihan (tujuan: CPU dan RAM rendah).

#### Pengaturan
- FR-9: Menu tray berisi: Animasi (radio), Pointer (radio), Ukuran (kecil/sedang/besar), Jeda (centang), Mulai bersama Windows (centang, default mati), Keluar.
- FR-10: Pengaturan disimpan di berkas lokal dan dimuat saat start. Pilihan awal: animasi "Diam bernapas", pointer titik hitam, ukuran sedang.
- FR-11: "Keluar" menghentikan hook dan menutup semua proses.

### User Experience
Tidak ada jendela utama. Semuanya lewat ikon tray. Dino berukuran sedang tampil dengan bayangan di bawah kaki, mulut selalu tertutup, dan titik hitam kecil menandai posisi kursor.

### Edge Cases

| Skenario | Perilaku |
|---|---|
| Kursor di tepi kanan atau bawah layar | Dino pindah ke sisi lain kursor, tidak terpotong |
| Kursor berpindah ke monitor lain | Dino mengikuti ke monitor itu |
| Mouse 1000 Hz | Event gerak dibatasi (~125/detik); gerak tetap mulus |
| Aplikasi layar penuh eksklusif (game) | Dino tidak dijamin tampil; tidak boleh membuat game crash atau lag |
| Layar dikunci / UAC | Dino tidak tampil; tidak ada error |
| Pengaturan rusak atau hilang | Pakai nilai awal, jangan crash |
| Dua kali dijalankan | Instance kedua keluar (satu proses saja) |

## Technical Considerations

### Constraints
- Tauri v2 (Rust), WebView2 (bawaan Windows 11; Windows 10 mungkin perlu runtime).
- Kode Rust kecil (sekitar 150-300 baris), berkomentar jelas, agar Arm bisa membaca dan belajar. Tampilan dan animasi di HTML/JS.
- Kompilasi lewat GitHub Actions (`windows-latest`); Arm belum memasang Rust lokal.
- Frame animasi berupa WebP (~7 MB total) disematkan di aplikasi.

### Integration Points
- Win32 `SetWindowsHookExW(WH_MOUSE_LL)` lewat crate `windows-sys`.
- Tauri: window, tray, event, autostart (plugin atau kunci registry Run milik pengguna).

### Data Requirements
Hanya berkas pengaturan lokal (animasi, pointer, ukuran, autostart). Tidak ada telemetri, tidak ada jaringan.

## Dependencies & Risks

### Dependencies
- Repo `4rmnd/dinyo-cursor` (kini publik; Arm akan mengubahnya ke privat).
- Frame animasi dari sesi Dino: `manifest.json` + `frames/*.webp` (sudah ada di sandbox, belum di repo).

### Risks

| Risiko | Dampak | Mitigasi |
|---|---|---|
| RAM spike 174 MB (di bawah target 200 MB, tapi belum diukur 1 jam) (WebView2 memakan sebagian besar) | Gagal metrik RAM | Hentikan render saat tidak berubah; kecilkan overlay ke area sekitar dino; ukur total semua proses; jika tetap > 200 MB, masih diterima sampai batas keras 300 MB |
| Hook mouse global dianggap mencurigakan oleh anti-cheat game atau antivirus | Game diblokir/ditandai | Catat di README; sediakan Jeda; hanya mouse, tanpa keyboard; kode terbuka |
| SmartScreen memperingatkan `.exe` tanpa tanda tangan | Pengguna ragu | Jelaskan di README |
| Overlay di monitor kedua / skala berbeda belum diuji | Posisi meleset | Uji sebelum rilis publik; jika tidak ada perangkat uji, tandai "belum diuji" di README |
| Hook callback lambat membuat kursor tersendat | Kursor seluruh sistem lag | Callback hanya mengirim ke channel (sudah begitu di spike) |
| Aset dino adalah karakter pribadi Arm | Dipakai ulang tanpa izin | Lisensi terpisah: kode MIT, aset khusus untuk app ini |
| Repo masih publik sampai Arm mengubahnya ke privat | Kode setengah jadi terlihat | Isi repo saat ini hanya kode spike dan ikon placeholder; jangan unggah aset mentah (klip Veo) sebelum Arm setuju |

## Timeline & Milestones

| Milestone | Isi |
|---|---|
| M1 | Ganti lingkaran placeholder dengan animasi dino (7 animasi, klik memicu) di overlay |
| M2 | Menu tray (animasi, pointer, ukuran, jeda, keluar) + simpan pengaturan + pindah sisi di tepi |
| M3 | Autostart, instance tunggal, monitor kedua |
| M4 | Validasi: 1 jam stabil, ukur CPU dan RAM total, tes 125% dan layar lain bila ada |
| M5 | Persiapan rilis publik: README, lisensi (kode MIT + aset terpisah), pemeriksaan rahasia, build installer di GitHub Release |

## Open Questions

Terjawab oleh Arm (2026-12-28):
1. RAM: batas keras 300 MB, target 200 MB. Di bawah itu dianggap layak.
2. Monitor kedua: tidak ada. Fitur monitor kedua tetap dikerjakan sebisanya dan diberi label "belum diuji" di README.
3. Repo: harus **privat** sampai validasi selesai (M4). Status saat ini masih publik karena perubahan visibilitas tidak bisa dilakukan dari sesi ini; Arm yang mengubahnya di pengaturan GitHub.

Masih terbuka:
4. Angka latensi hook→tampilan belum dilaporkan; ukur ulang di M4.

## Appendix

### Related Documents
- Hasil bedah Cat Cursor asli dan keputusan arah: dokumen proyek `cat-cursor-dino-spec`.
- Spike: repo `4rmnd/dinyo-cursor`, commit pertama (workflow `spike-windows`).

### Revision History

| Versi | Tanggal | Perubahan |
|---|---|---|
| 1.0 | 2026-12-28 | Draf awal setelah spike lulus 7 kriteria di Windows 11, 125% |
| 1.1 | 2026-12-28 | Disetujui; batas RAM 200/300 MB, tanpa monitor kedua, repo harus privat |
