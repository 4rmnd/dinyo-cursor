// Mengganti kursor Windows dengan gambar pointer dino, di seluruh sistem (taskbar, menu Start, tray ikut berubah).
//
// Cara kerja: JS menggambar pointer jadi PNG, Rust membungkusnya sebagai berkas .cur lalu
// memasangnya lewat SetSystemCursor untuk kursor panah, I-beam, tangan, dll.
// SPI_SETCURSORS memuat ulang kursor asli dari pengaturan Windows = cara memulihkan.
// Kalau app mati paksa, kursor tetap bergambar pointer dino (tetap terlihat, bukan hilang) sampai
// app dibuka lagi lalu keluar normal, atau sampai logoff/restart. `restore()` juga dipanggil saat start.
use std::os::windows::ffi::OsStrExt;
use std::path::Path;
use windows_sys::Win32::UI::WindowsAndMessaging::{LoadCursorFromFileW, SetSystemCursor, SystemParametersInfoW};

// ID kursor sistem (OCR_*): panah, I-beam, tunggu, silang, tangan, sibuk-di-latar, dilarang, ubah ukuran.
const SYSTEM_CURSORS: [u32; 13] = [
    32512, 32513, 32514, 32515, 32516, 32642, 32643, 32644, 32645, 32646, 32648, 32649, 32650,
];
const SPI_SETCURSORS: u32 = 0x0057;

/// Bungkus PNG (persegi, sisi `size` px) menjadi isi berkas .cur dengan titik tunjuk (hot_x, hot_y).
fn build_cur(png: &[u8], size: u8, hot_x: u16, hot_y: u16) -> Vec<u8> {
    let mut b = Vec::with_capacity(22 + png.len());
    b.extend_from_slice(&[0, 0, 2, 0, 1, 0]); // ICONDIR: type=2 (kursor), 1 gambar
    b.extend_from_slice(&[size, size, 0, 0]); // lebar, tinggi, jumlah warna, cadangan
    b.extend_from_slice(&hot_x.to_le_bytes());
    b.extend_from_slice(&hot_y.to_le_bytes());
    b.extend_from_slice(&(png.len() as u32).to_le_bytes());
    b.extend_from_slice(&22u32.to_le_bytes()); // offset data gambar
    b.extend_from_slice(png);
    b
}

/// Pasang gambar PNG (64x64) sebagai semua kursor sistem. `file` = lokasi berkas .cur sementara.
pub fn apply(png: &[u8], hot_x: u16, hot_y: u16, file: &Path) -> std::io::Result<()> {
    std::fs::write(file, build_cur(png, 64, hot_x, hot_y))?;
    let wide: Vec<u16> = file.as_os_str().encode_wide().chain(Some(0)).collect();
    unsafe {
        for id in SYSTEM_CURSORS {
            // SetSystemCursor memakai (dan membuang) handle, jadi muat baru tiap id.
            let c = LoadCursorFromFileW(wide.as_ptr());
            if !c.is_null() {
                SetSystemCursor(c, id);
            }
        }
    }
    Ok(())
}

/// Muat ulang kursor asli dari pengaturan Windows.
pub fn restore() {
    unsafe {
        SystemParametersInfoW(SPI_SETCURSORS, 0, std::ptr::null_mut(), 0);
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn susunan_berkas_cur_benar() {
        let png = [1u8, 2, 3, 4, 5];
        let b = build_cur(&png, 64, 10, 20);
        assert_eq!(&b[0..6], &[0, 0, 2, 0, 1, 0]); // tipe kursor, 1 gambar
        assert_eq!((b[6], b[7]), (64, 64));
        assert_eq!(u16::from_le_bytes([b[10], b[11]]), 10); // hot x
        assert_eq!(u16::from_le_bytes([b[12], b[13]]), 20); // hot y
        assert_eq!(u32::from_le_bytes([b[14], b[15], b[16], b[17]]), 5); // ukuran PNG
        assert_eq!(u32::from_le_bytes([b[18], b[19], b[20], b[21]]), 22); // offset
        assert_eq!(&b[22..], &png);
    }
}
