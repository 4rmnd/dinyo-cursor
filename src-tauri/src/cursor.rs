// Mengganti kursor Windows asli dengan kursor transparan (pointer-nya digambar overlay).
//
// Cara kerja: SetSystemCursor menimpa kursor sistem (panah, I-beam, tangan, dll.) dengan kursor
// kosong. SPI_SETCURSORS memuat ulang kursor asli dari pengaturan Windows = cara memulihkan.
// PENTING: bila app mati paksa, kursor tetap kosong sampai app dibuka lagi lalu keluar normal
// (atau sampai logoff/restart). Karena itu `restore()` juga dipanggil saat start.
use std::sync::atomic::{AtomicBool, Ordering};
use windows_sys::Win32::System::LibraryLoader::GetModuleHandleW;
use windows_sys::Win32::UI::WindowsAndMessaging::{CreateCursor, SetSystemCursor, SystemParametersInfoW};

static HIDDEN: AtomicBool = AtomicBool::new(false);

// ID kursor sistem (OCR_*): panah, I-beam, tunggu, silang, tangan, sibuk-di-latar, dilarang, ubah ukuran.
const SYSTEM_CURSORS: [u32; 13] = [
    32512, 32513, 32514, 32515, 32516, 32642, 32643, 32644, 32645, 32646, 32648, 32649, 32650,
];
const SPI_SETCURSORS: u32 = 0x0057;

/// Sembunyikan (true) atau pulihkan (false) kursor Windows asli. Aman dipanggil berulang.
pub fn set_hidden(hide: bool) {
    if hide == HIDDEN.swap(hide, Ordering::SeqCst) {
        return; // sudah dalam keadaan itu
    }
    if hide {
        blank_all();
    } else {
        restore();
    }
}

/// Muat ulang kursor asli dari pengaturan Windows.
pub fn restore() {
    unsafe {
        SystemParametersInfoW(SPI_SETCURSORS, 0, std::ptr::null_mut(), 0);
    }
    HIDDEN.store(false, Ordering::SeqCst);
}

fn blank_all() {
    // Kursor monokrom 32x32: AND=1 dan XOR=0 artinya transparan penuh.
    let and_plane = [0xFFu8; 128];
    let xor_plane = [0u8; 128];
    unsafe {
        let inst = GetModuleHandleW(std::ptr::null());
        for id in SYSTEM_CURSORS {
            // SetSystemCursor memakai (dan membuang) handle, jadi buat baru tiap id.
            let c = CreateCursor(inst, 0, 0, 32, 32, and_plane.as_ptr().cast(), xor_plane.as_ptr().cast());
            if !c.is_null() {
                SetSystemCursor(c, id);
            }
        }
    }
}

/// Kursor asli disembunyikan hanya bila pointer buatan benar-benar tampil
/// (tidak dijeda dan pointer bukan "none"); kalau tidak, kursor asli dipulihkan.
pub fn sync(s: &crate::settings::Settings) {
    set_hidden(s.hide_cursor && !s.paused && s.pointer != "none");
}
