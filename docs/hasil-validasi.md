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
