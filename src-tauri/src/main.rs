// Dinyo Cursor: perakitan saja (jendela, thread, tray). Logika ada di modul lain.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod hook;

use tauri::menu::{Menu, MenuItem};
use tauri::tray::TrayIconBuilder;
use tauri::{Manager, PhysicalPosition, PhysicalSize};

fn main() {
    tauri::Builder::default()
        .setup(|app| {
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
