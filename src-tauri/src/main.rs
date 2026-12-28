// Dinyo Cursor: perakitan saja (jendela, thread, tray). Logika ada di modul lain.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod hook;
mod settings;

use tauri::menu::{Menu, MenuItem};
use tauri::tray::TrayIconBuilder;
use settings::Settings;
use std::sync::Mutex;
use tauri::{Manager, PhysicalPosition, PhysicalSize, State};

/// Pengaturan aktif, dipegang sebagai state Tauri (dibagi ke perintah dan tray).
pub struct AppSettings(pub Mutex<Settings>);

/// Dipanggil JS saat mulai untuk mengambil pengaturan tersimpan.
#[tauri::command]
fn get_settings(state: State<AppSettings>) -> Settings {
    state.0.lock().unwrap().clone()
}

fn main() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![get_settings])
        .setup(|app| {
            // Muat pengaturan dari folder config aplikasi (rusak/hilang -> nilai awal).
            let dir = app.path().app_config_dir()?;
            let _ = std::fs::create_dir_all(&dir);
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

            // Tray: satu-satunya cara keluar.
            let quit = MenuItem::with_id(app, "quit", "Keluar", true, None::<&str>)?;
            let menu = Menu::with_items(app, &[&quit])?;
            TrayIconBuilder::new()
                .icon(app.default_window_icon().unwrap().clone())
                .tooltip("Dinyo Cursor")
                .menu(&menu)
                .on_menu_event(|app, ev| {
                    if ev.id.as_ref() == "quit" {
                        app.exit(0);
                    }
                })
                .build(app)?;
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("gagal menjalankan aplikasi");
}
