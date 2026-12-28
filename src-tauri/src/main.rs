// Dinyo Cursor: perakitan saja (jendela, thread, tray). Logika ada di modul lain.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod cursor;
mod hook;
mod settings;
mod tray;

use settings::Settings;
use std::sync::Mutex;
use tauri::{Manager, PhysicalPosition, PhysicalSize, State};

/// Pengaturan aktif, dipegang sebagai state Tauri (dibagi ke perintah dan tray).
pub struct AppSettings(pub Mutex<Settings>);

/// JS mengirim gambar pointer (PNG 64x64) + titik tunjuk; dipasang sebagai kursor sistem.
#[tauri::command]
fn set_cursor_image(app: tauri::AppHandle, png: Vec<u8>, hot_x: u16, hot_y: u16) -> Result<(), String> {
    let dir = app.path().app_config_dir().map_err(|e| e.to_string())?;
    cursor::apply(&png, hot_x, hot_y, &dir.join("cursor.cur")).map_err(|e| e.to_string())
}

/// JS meminta kursor Windows asli kembali (pointer "none" atau Jeda).
#[tauri::command]
fn restore_cursor() {
    cursor::restore();
}

/// Mode HUD (fps dan latensi): jalankan `dinyo-cursor.exe --hud`.
#[tauri::command]
fn hud_enabled() -> bool {
    std::env::args().any(|a| a == "--hud")
}

/// Dipanggil JS saat mulai untuk mengambil pengaturan tersimpan.
#[tauri::command]
fn get_settings(state: State<AppSettings>) -> Settings {
    state.0.lock().unwrap().clone()
}

fn main() {
    // Kalau app panik, kursor asli tetap dipulihkan.
    let default_hook = std::panic::take_hook();
    std::panic::set_hook(Box::new(move |info| {
        cursor::restore();
        default_hook(info);
    }));

    tauri::Builder::default()
        // Instance kedua langsung keluar (plugin ini harus didaftarkan PERTAMA).
        .plugin(tauri_plugin_single_instance::init(|_app, _args, _cwd| {}))
        // Mulai bersama Windows: entri Run milik pengguna (HKCU), diatur dari menu tray.
        .plugin(tauri_plugin_autostart::init(tauri_plugin_autostart::MacosLauncher::LaunchAgent, None))
        .invoke_handler(tauri::generate_handler![get_settings, set_cursor_image, restore_cursor, hud_enabled])
        .setup(|app| {
            // Muat pengaturan dari folder config aplikasi (rusak/hilang -> nilai awal).
            let dir = app.path().app_config_dir()?;
            let _ = std::fs::create_dir_all(&dir);
            // Pulihkan dulu kursor asli (kalau sesi sebelumnya mati paksa); JS memasang pointer lagi.
            cursor::restore();
            app.manage(AppSettings(Mutex::new(Settings::load(&dir.join("settings.json")))));

            let win = app.get_webview_window("main").unwrap();

            // Overlay menutupi monitor utama (monitor lain: Task berikutnya).
            let (mut ox, mut oy) = (0, 0);
            if let Some(m) = win.primary_monitor()? {
                let p = m.position();
                let s = m.size();
                ox = p.x;
                oy = p.y;
                win.set_position(PhysicalPosition::new(p.x, p.y))?;
                win.set_size(PhysicalSize::new(s.width, s.height))?;
            }
            win.set_always_on_top(true)?;
            win.set_ignore_cursor_events(true)?; // klik tembus ke aplikasi di bawah

            hook::start(app.handle().clone(), ox, oy);

            // Samakan entri autostart Windows dengan setelan tersimpan.
            {
                use tauri_plugin_autostart::ManagerExt;
                let al = app.autolaunch();
                let want = app.state::<AppSettings>().0.lock().unwrap().autostart;
                if want != al.is_enabled().unwrap_or(false) {
                    let _ = if want { al.enable() } else { al.disable() };
                }
            }

            // Tray: menu pengaturan + Keluar.
            tray::build(app.handle())?;
            Ok(())
        })
        .build(tauri::generate_context!())
        .expect("gagal membangun aplikasi")
        .run(|_app, event| {
            // Keluar normal: kembalikan kursor Windows asli.
            if let tauri::RunEvent::Exit = event {
                cursor::restore();
            }
        });
}
