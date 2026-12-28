// Menu tray: satu-satunya "jendela pengaturan". Klik item -> ubah Settings, simpan, kabari tampilan.
use crate::settings::Settings;
use crate::AppSettings;
use tauri::menu::{CheckMenuItem, IsMenuItem, Menu, MenuItem, Submenu};
use tauri::tray::TrayIconBuilder;
use tauri::{AppHandle, Emitter, Manager};

const ANIM_LABELS: [(&str, &str); 7] = [
    ("idle", "Diam bernapas"),
    ("walk", "Jalan di tempat"),
    ("sleep", "Tidur"),
    ("roll", "Guling"),
    ("shake", "Panik goyang"),
    ("click", "Gepeng (klik)"),
    ("volume", "Senang + DINYO! (klik)"),
];
const POINTER_LABELS: [(&str, &str); 7] = [
    ("none", "Tanpa pointer"),
    ("dot", "Titik hitam"),
    ("arrow", "Panah stiker"),
    ("fin", "Sirip dino"),
    ("crest", "Jambul kuning"),
    ("heart", "Hati"),
    ("star", "Bintang"),
];
const OPACITY_LABELS: [(&str, &str); 3] = [("full", "Penuh"), ("medium", "Sedang (60%)"), ("low", "Tipis (35%)")];
const PLACE_LABELS: [(&str, &str); 2] = [("below", "Kanan-bawah kursor"), ("above", "Kanan-atas kursor")];
const SIZE_LABELS: [(&str, &str); 3] = [("small", "Kecil"), ("medium", "Sedang"), ("large", "Besar")];

/// Item bercentang yang disimpan agar centangnya bisa diperbarui setelah klik.
struct Checks {
    // (kelompok, id, item); kelompok: "anim" | "ptr" | "size" | "opa" | "place"
    radios: Vec<(&'static str, &'static str, CheckMenuItem<tauri::Wry>)>,
    paused: CheckMenuItem<tauri::Wry>,
    hide_cursor: CheckMenuItem<tauri::Wry>,
    fade_idle: CheckMenuItem<tauri::Wry>,
    autostart: CheckMenuItem<tauri::Wry>,
}

fn radio_group(
    app: &AppHandle,
    group: &'static str,
    labels: &[(&'static str, &'static str)],
    current: &str,
    out: &mut Vec<(&'static str, &'static str, CheckMenuItem<tauri::Wry>)>,
) -> tauri::Result<()> {
    for (id, label) in labels {
        let item = CheckMenuItem::with_id(app, format!("{group}:{id}"), *label, true, *id == current, None::<&str>)?;
        out.push((group, id, item));
    }
    Ok(())
}

fn submenu(app: &AppHandle, title: &str, group: &str, checks: &Checks) -> tauri::Result<Submenu<tauri::Wry>> {
    let items: Vec<&dyn IsMenuItem<tauri::Wry>> = checks
        .radios
        .iter()
        .filter(|(g, _, _)| *g == group)
        .map(|(_, _, i)| i as &dyn IsMenuItem<tauri::Wry>)
        .collect();
    Submenu::with_items(app, title, true, &items)
}

pub fn build(app: &AppHandle) -> tauri::Result<()> {
    let s = app.state::<AppSettings>().0.lock().unwrap().clone();

    let mut radios = Vec::new();
    radio_group(app, "anim", &ANIM_LABELS, &s.animation, &mut radios)?;
    radio_group(app, "ptr", &POINTER_LABELS, &s.pointer, &mut radios)?;
    radio_group(app, "size", &SIZE_LABELS, &s.size, &mut radios)?;
    radio_group(app, "opa", &OPACITY_LABELS, &s.opacity, &mut radios)?;
    radio_group(app, "place", &PLACE_LABELS, &s.place, &mut radios)?;
    let checks = Checks {
        radios,
        paused: CheckMenuItem::with_id(app, "paused", "Jeda", true, s.paused, None::<&str>)?,
        hide_cursor: CheckMenuItem::with_id(app, "hide_cursor", "Ganti kursor Windows", true, s.hide_cursor, None::<&str>)?,
        fade_idle: CheckMenuItem::with_id(app, "fade_idle", "Memudar saat mouse diam", true, s.fade_idle, None::<&str>)?,
        autostart: CheckMenuItem::with_id(app, "autostart", "Mulai bersama Windows", true, s.autostart, None::<&str>)?,
    };

    let quit = MenuItem::with_id(app, "quit", "Keluar", true, None::<&str>)?;
    let menu = Menu::with_items(
        app,
        &[
            &submenu(app, "Animasi", "anim", &checks)?,
            &submenu(app, "Pointer", "ptr", &checks)?,
            &submenu(app, "Ukuran", "size", &checks)?,
            &submenu(app, "Transparansi", "opa", &checks)?,
            &submenu(app, "Posisi dino", "place", &checks)?,
            &checks.hide_cursor,
            &checks.fade_idle,
            &checks.paused,
            &checks.autostart,
            &quit,
        ],
    )?;

    let path = app.path().app_config_dir()?.join("settings.json");
    TrayIconBuilder::new()
        .icon(app.default_window_icon().unwrap().clone())
        .tooltip("Dinyo Cursor")
        .menu(&menu)
        .on_menu_event(move |app, ev| {
            let id = ev.id.as_ref();
            if id == "quit" {
                app.exit(0);
                return;
            }
            let state = app.state::<AppSettings>();
            let mut s = state.0.lock().unwrap();
            apply(&mut s, id);
            let _ = s.save(&path); // gagal simpan tidak boleh membuat app crash
            // perbarui centang: radio sesuai pilihan, centang biasa sesuai nilai
            for (group, rid, item) in &checks.radios {
                let on = match *group {
                    "anim" => *rid == s.animation,
                    "ptr" => *rid == s.pointer,
                    "opa" => *rid == s.opacity,
                    "place" => *rid == s.place,
                    _ => *rid == s.size,
                };
                let _ = item.set_checked(on);
            }
            let _ = checks.paused.set_checked(s.paused);
            let _ = checks.hide_cursor.set_checked(s.hide_cursor);
            let _ = checks.fade_idle.set_checked(s.fade_idle);
            crate::cursor::sync(&s);
            let _ = checks.autostart.set_checked(s.autostart);
            let _ = app.emit("settings", s.clone());
        })
        .build(app)?;
    Ok(())
}

/// Terapkan klik menu ke Settings (id seperti "anim:sleep", "paused").
fn apply(s: &mut Settings, id: &str) {
    match id.split_once(':') {
        Some(("anim", v)) => s.animation = v.into(),
        Some(("ptr", v)) => s.pointer = v.into(),
        Some(("size", v)) => s.size = v.into(),
        Some(("opa", v)) => s.opacity = v.into(),
        Some(("place", v)) => s.place = v.into(),
        _ if id == "paused" => s.paused = !s.paused,
        _ if id == "hide_cursor" => s.hide_cursor = !s.hide_cursor,
        _ if id == "fade_idle" => s.fade_idle = !s.fade_idle,
        _ if id == "autostart" => s.autostart = !s.autostart,
        _ => {}
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn klik_menu_mengubah_setelan() {
        let mut s = Settings::default();
        apply(&mut s, "anim:sleep");
        apply(&mut s, "ptr:star");
        apply(&mut s, "size:large");
        apply(&mut s, "opa:low");
        assert_eq!(s.opacity, "low");
        apply(&mut s, "paused");
        apply(&mut s, "autostart");
        apply(&mut s, "tidak-dikenal");
        assert_eq!((s.animation.as_str(), s.pointer.as_str(), s.size.as_str()), ("sleep", "star", "large"));
        assert!(s.paused && s.autostart);
        apply(&mut s, "paused");
        assert!(!s.paused);
    }
}
