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
