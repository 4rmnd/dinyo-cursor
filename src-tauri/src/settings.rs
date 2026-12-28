// Pengaturan pengguna: dimuat/disimpan sebagai JSON. Sengaja tanpa Tauri supaya bisa diuji.
use serde::{Deserialize, Serialize};
use std::path::Path;

pub const ANIMATIONS: [&str; 7] = ["idle", "walk", "sleep", "roll", "shake", "click", "volume"];
pub const POINTERS: [&str; 7] = ["none", "dot", "arrow", "fin", "crest", "heart", "star"];
pub const SIZES: [&str; 3] = ["small", "medium", "large"];
pub const PLACES: [&str; 2] = ["below", "above"];
pub const OPACITIES: [&str; 3] = ["full", "medium", "low"];

#[derive(Serialize, Deserialize, Clone, PartialEq, Debug)]
pub struct Settings {
    pub animation: String,
    pub pointer: String,
    pub size: String,
    pub opacity: String,
    pub place: String,
    pub hide_cursor: bool,
    pub fade_idle: bool,
    pub paused: bool,
    pub autostart: bool,
}

impl Default for Settings {
    fn default() -> Self {
        Settings {
            animation: "idle".into(),
            pointer: "arrow".into(), // menggantikan kursor Windows asli (hide_cursor)
            size: "medium".into(),
            opacity: "full".into(),
            place: "below".into(),
            hide_cursor: true,
            fade_idle: true,
            paused: false,
            autostart: false,
        }
    }
}

// Ambil bidang teks dari JSON; kalau tidak ada atau ID-nya tidak dikenal, pakai nilai awal.
fn pick(v: &serde_json::Value, key: &str, allowed: &[&str], default: &str) -> String {
    match v.get(key).and_then(|x| x.as_str()) {
        Some(s) if allowed.contains(&s) => s.to_string(),
        _ => default.to_string(),
    }
}

impl Settings {
    /// Berkas hilang, rusak, atau ID tidak dikenal -> nilai awal (per bidang). Tidak pernah panik.
    pub fn load(path: &Path) -> Settings {
        let d = Settings::default();
        let Ok(text) = std::fs::read_to_string(path) else { return d };
        let Ok(v) = serde_json::from_str::<serde_json::Value>(&text) else { return d };
        Settings {
            animation: pick(&v, "animation", &ANIMATIONS, &d.animation),
            pointer: pick(&v, "pointer", &POINTERS, &d.pointer),
            size: pick(&v, "size", &SIZES, &d.size),
            opacity: pick(&v, "opacity", &OPACITIES, &d.opacity),
            place: pick(&v, "place", &PLACES, &d.place),
            hide_cursor: v.get("hide_cursor").and_then(|x| x.as_bool()).unwrap_or(d.hide_cursor),
            fade_idle: v.get("fade_idle").and_then(|x| x.as_bool()).unwrap_or(d.fade_idle),
            paused: v.get("paused").and_then(|x| x.as_bool()).unwrap_or(d.paused),
            autostart: v.get("autostart").and_then(|x| x.as_bool()).unwrap_or(d.autostart),
        }
    }

    pub fn save(&self, path: &Path) -> std::io::Result<()> {
        let text = serde_json::to_string_pretty(self).map_err(std::io::Error::other)?;
        std::fs::write(path, text)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn tmp(name: &str) -> std::path::PathBuf {
        std::env::temp_dir().join(format!("dinyo-test-{}-{}", std::process::id(), name))
    }

    #[test]
    fn berkas_tidak_ada_pakai_default() {
        assert_eq!(Settings::load(&tmp("tidak-ada.json")), Settings::default());
    }

    #[test]
    fn berkas_rusak_pakai_default() {
        let p = tmp("rusak.json");
        std::fs::write(&p, "{{{").unwrap();
        assert_eq!(Settings::load(&p), Settings::default());
        std::fs::write(&p, "").unwrap();
        assert_eq!(Settings::load(&p), Settings::default());
    }

    #[test]
    fn id_tak_dikenal_diganti_default_per_bidang() {
        let p = tmp("asing.json");
        std::fs::write(&p, r#"{"animation":"zzz","pointer":"star","size":"large","paused":true}"#).unwrap();
        let s = Settings::load(&p);
        assert_eq!(s.animation, "idle");
        assert_eq!(s.pointer, "star");
        assert_eq!(s.size, "large");
        assert!(s.paused);
        assert!(!s.autostart);
        assert!(s.hide_cursor && s.fade_idle); // bidang yang hilang -> nilai awal
        assert_eq!(s.place, "below");
    }

    #[test]
    fn simpan_lalu_muat_sama() {
        let p = tmp("roundtrip.json");
        let s = Settings { animation: "sleep".into(), pointer: "heart".into(), size: "small".into(), opacity: "low".into(), place: "above".into(), hide_cursor: false, fade_idle: false, paused: true, autostart: true };
        s.save(&p).unwrap();
        assert_eq!(Settings::load(&p), s);
    }

    #[test]
    fn simpan_ke_folder_tak_ada_gagal() {
        let p = std::env::temp_dir().join("dinyo-folder-tidak-ada-xyz").join("s.json");
        assert!(Settings::default().save(&p).is_err());
    }
}
