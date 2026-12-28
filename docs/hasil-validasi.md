# Hasil Validasi

## Task 0 (2026-12-28)

| Cek | Hasil |
|---|---|
| `rustc` / `cargo` | 1.101.0 / 1.101.0 |
| Visual Studio Build Tools (MSVC) | Terpasang (vswhere ada) |
| `npm install` | Berhasil, 0 vulnerabilities |
| `npx tauri build --no-bundle` | Berhasil (2m 14s), `src-tauri/target/release/dinyo-cursor-spike.exe` (10,5 MB) |
| Aset: frame vs manifest | idle 116, walk 55, sleep 139, roll 29, shake 24, click 27, volume 28: semuanya sama dengan jumlah berkas webp |
| Ukuran `src/assets` | 5,4 MB (batas 8 MB) |
| Latensi hook→tampilan (rata-rata / maks) | 0,6 ms / 3 ms (HUD spike, laporan Arm) — lulus (batas 50 ms) |
| RAM total setelah 5 menit idle | 165,6 MB (grup `dinyo-cursor-spike`, 7 proses, Task Manager) — lulus (target 200, batas 300) |
| CPU grup saat pengukuran | 1,4% |

Sinyal STOP (RAM total > 300 MB, atau latensi maksimum > 50 ms konsisten): tidak terpicu. Lanjut ke Task 1.

## Task 8: setelah hemat render (2026-12-28)

Animasi "Diam bernapas", idle 5 menit, Windows 11, skala 125%, satu monitor.

| Metrik | Hasil | Target |
|---|---|---|
| RAM total grup `dinyo-cursor-spike` (7 proses) | 199,2 MB | ≤ 200 MB (batas keras 300 MB): lulus tipis |
| CPU grup | 0,5% | < 3%: lulus (pengukuran 5 menit, belum 1 jam) |

Rincian: WebView2 GPU Process 134,7 MB, `tauri.localhost` 27,6 MB, WebView2 Manager 23,1 MB, Utility Network 5,9 MB, app 3,8 MB, Utility Storage 2,6 MB, Crashpad 1,5 MB.
Catatan: GPU Process naik dari 45,9 MB (spike, lingkaran CSS) menjadi 134,7 MB karena kanvas penuh layar dan frame animasi.

## Daftar validasi v1 (M4)

| Kriteria PRD | Target | Hasil | Sumber |
|---|---|---|---|
| Klik tembus ke aplikasi di bawah | Lulus | Lulus | Spike + uji Arm tiap tugas |
| Dino mengikuti kursor, termasuk gerak cepat | Lulus | Lulus (meluncur halus saat pindah sisi) | Uji Arm Task 4 dan perbaikan |
| Klik kiri/kanan terbaca, klik tengah diabaikan | Lulus | Lulus (animasi klik jalan; tengah diabaikan di kode `hook.rs`) | Uji Arm Task 6 |
| Tidak mencuri fokus saat mengetik | Lulus | Lulus di spike (Notepad); belum diulang pada versi akhir | Spike |
| CPU rata-rata < 3% setelah 1 jam | < 3% | 0,5% pada 5 menit; **1 jam belum diukur** | Task 8 |
| RAM total ≤ 200 MB (keras 300 MB) | ≤ 200 MB | 199,2 MB (lulus tipis) | Task 8 |
| Keluar lewat tray bersih | Lulus | Lulus; kursor asli dipulihkan saat keluar | Uji Arm |
| Stabil 1 jam tanpa crash/kebocoran | Lulus | **Belum diuji** | — |
| Skala 125% | Lulus | Lulus | Uji Arm |
| Skala 100% / 150% | — | Belum diuji | — |
| Layar kedua | — | **Belum diuji** (Arm hanya punya 1 monitor); overlay saat ini hanya monitor utama | — |
| Instance tunggal, autostart | Lulus | Lulus | Uji Arm Task 7 |
| Latensi hook→tampilan | maks ≤ 50 ms | 0,6 / 3 ms (rata-rata / maks), diukur pada spike; belum diukur ulang dengan renderer akhir (`?hud=1`) | Task 0 |

Sisa yang harus dilakukan Arm sebelum repo dipublikasikan: tes stabil 1 jam dengan ukur CPU/RAM, ukur ulang latensi dengan renderer akhir, dan cek fokus saat mengetik pada versi akhir.
