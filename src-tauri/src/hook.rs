// Hook mouse global (WH_MOUSE_LL). HANYA mouse; keyboard tidak disentuh sama sekali.
//
// Alur: Windows memanggil `mouse_proc` tiap ada event mouse -> kita kirim ke channel
// -> thread lain meneruskan ke tampilan (HTML/JS) lewat event Tauri "mouse".
// Callback hook harus CEPAT, jadi di dalamnya tidak ada kerja berat.
use serde::Serialize;
use std::sync::atomic::{AtomicI32, AtomicU64, Ordering};
use std::sync::mpsc::{channel, Sender};
use std::sync::OnceLock;
use std::time::{SystemTime, UNIX_EPOCH};
use tauri::Emitter;
use windows_sys::Win32::Foundation::{LPARAM, LRESULT, WPARAM};
use windows_sys::Win32::System::LibraryLoader::GetModuleHandleW;
use windows_sys::Win32::UI::WindowsAndMessaging::*;

/// Payload event "mouse" yang diterima JS.
#[derive(Serialize, Clone)]
struct MouseEv {
    kind: &'static str, // "move" | "left" | "right"
    x: i32,             // piksel fisik, relatif ke pojok kiri-atas overlay
    y: i32,
    t: u64, // ms sejak epoch saat hook menerima event
}

static TX: OnceLock<Sender<MouseEv>> = OnceLock::new();
static ORIGIN_X: AtomicI32 = AtomicI32::new(0);
static ORIGIN_Y: AtomicI32 = AtomicI32::new(0);
static LAST_MOVE_MS: AtomicU64 = AtomicU64::new(0);

fn now_ms() -> u64 {
    SystemTime::now().duration_since(UNIX_EPOCH).unwrap().as_millis() as u64
}

// Callback hook: hanya hitung lalu kirim ke channel.
unsafe extern "system" fn mouse_proc(code: i32, wparam: WPARAM, lparam: LPARAM) -> LRESULT {
    if code >= 0 {
        let info = &*(lparam as *const MSLLHOOKSTRUCT);
        let kind = match wparam as u32 {
            WM_MOUSEMOVE => Some("move"),
            WM_LBUTTONDOWN => Some("left"),
            WM_RBUTTONDOWN => Some("right"),
            _ => None, // klik tengah & lainnya diabaikan
        };
        if let Some(kind) = kind {
            let t = now_ms();
            // batasi event gerak ~125/detik supaya mouse 1000 Hz tidak membanjiri
            let ok = kind != "move" || t >= LAST_MOVE_MS.load(Ordering::Relaxed) + 8;
            if ok {
                if kind == "move" {
                    LAST_MOVE_MS.store(t, Ordering::Relaxed);
                }
                if let Some(tx) = TX.get() {
                    let _ = tx.send(MouseEv {
                        kind,
                        x: info.pt.x - ORIGIN_X.load(Ordering::Relaxed),
                        y: info.pt.y - ORIGIN_Y.load(Ordering::Relaxed),
                        t,
                    });
                }
            }
        }
    }
    CallNextHookEx(std::ptr::null_mut(), code, wparam, lparam) // jangan menelan event
}

/// Pasang hook dan mulai mengirim event "mouse" ke tampilan.
/// `origin_x/y` = pojok kiri-atas overlay (piksel fisik), dipakai agar koordinat relatif ke overlay.
pub fn start(app: tauri::AppHandle, origin_x: i32, origin_y: i32) {
    ORIGIN_X.store(origin_x, Ordering::Relaxed);
    ORIGIN_Y.store(origin_y, Ordering::Relaxed);

    // Thread pengirim event ke tampilan (di luar callback hook).
    let (tx, rx) = channel::<MouseEv>();
    let _ = TX.set(tx);
    std::thread::spawn(move || {
        for ev in rx {
            let _ = app.emit("mouse", ev);
        }
    });

    // Thread hook: pasang WH_MOUSE_LL lalu pompa pesan.
    std::thread::spawn(|| unsafe {
        let h = SetWindowsHookExW(WH_MOUSE_LL, Some(mouse_proc), GetModuleHandleW(std::ptr::null()), 0);
        if h.is_null() {
            return;
        }
        let mut msg: MSG = std::mem::zeroed();
        while GetMessageW(&mut msg, std::ptr::null_mut(), 0, 0) > 0 {
            TranslateMessage(&msg);
            DispatchMessageW(&msg);
        }
        UnhookWindowsHookEx(h);
    });
}
