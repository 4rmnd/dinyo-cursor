<p align="center">
  <img src="docs/images/banner.en.png" alt="Dinyo Cursor: a cute dino that follows your Windows cursor" width="100%">
</p>

<p align="center">
  <b>English</b> · <a href="README.md">Bahasa Indonesia</a>
</p>

<p align="center">
  <a href="https://github.com/4rmnd/dinyo-cursor/releases/latest"><img alt="Latest release" src="https://img.shields.io/github/v/release/4rmnd/dinyo-cursor?label=release&color=8faa8c"></a>
  <a href="https://github.com/4rmnd/dinyo-cursor/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/4rmnd/dinyo-cursor/actions/workflows/ci.yml/badge.svg"></a>
  <img alt="Platform" src="https://img.shields.io/badge/platform-Windows%2010%20%7C%2011-5b4030">
  <img alt="Built with Tauri" src="https://img.shields.io/badge/Tauri-v2-f4c542">
  <a href="LICENSE"><img alt="Code license: MIT" src="https://img.shields.io/badge/code-MIT-8faa8c"></a>
</p>

<p align="center">
  <b>Dinyo Cursor</b> puts a tiny dino, based on Arm's own plush toy, right next to your Windows cursor.<br>
  Free, no telemetry, no network access, and open source.
</p>

<p align="center">
  <a href="https://github.com/4rmnd/dinyo-cursor/releases/latest"><b>⬇️ Download the installer</b></a>
  &nbsp;·&nbsp; <a href="#features">Features</a>
  &nbsp;·&nbsp; <a href="#usage">Usage</a>
  &nbsp;·&nbsp; <a href="#privacy-and-security">Privacy</a>
  &nbsp;·&nbsp; <a href="#build-from-source">Build from source</a>
</p>

---

<p align="center">
  <img src="docs/images/demo.gif" alt="Demo: the dino cheers DINYO! when you click" width="440">
</p>

## Features

- 🦖 **A dino that always follows your cursor.** Movement is smooth, and near a screen edge the dino glides to the other side so it never gets cut off.
- 🎬 **7 animations, pick one.** Breathing idle, walking, sleeping, rolling, panicked shake, plus two animations that play on every click.
- 🖱️ **The pointer changes too.** Your Windows cursor becomes a sticker arrow, a green dino arrow, a classic arrow, or a black dot. It applies system-wide, including the taskbar and Start menu, and you can switch back to the original cursor at any time.
- 🌫️ **Stays out of your way.** When the mouse is idle the dino fades (you choose how much), and a click wakes it up again. You can also place the dino above the cursor so the text underneath stays readable.
- ⚙️ **Everything lives in the tray icon.** Small/medium/large size, Pause, start with Windows. Your choices are saved automatically.
- 🪶 **Lightweight.** CPU under 1% and average latency below 1 ms (numbers in [Performance](#performance)).
- 🚫 **Click-through.** The dino never intercepts clicks or steals focus, so typing and working behave as usual.

## Animation gallery

<p align="center">
  <img src="docs/images/animations.en.png" alt="The seven dino animations" width="100%">
</p>

**Squish** and **Happy + DINYO!** are trigger animations: the dino stays still, then plays the animation once on every left or right click. Middle clicks are ignored.

## Install

1. Open the [**Releases**](https://github.com/4rmnd/dinyo-cursor/releases/latest) page and download `Dinyo.Cursor_…_x64-setup.exe`.
2. Run the installer.
3. Find the dino icon in the tray (bottom-right corner, possibly under *hidden icons*).

> [!NOTE]
> **SmartScreen warning.** The app is not code-signed (certificates cost money), so Windows may show *"Windows protected your PC"*. Click **More info → Run anyway** if you trust it. All the source code is in this repository for you to read.

**Requirements:** Windows 10 or 11. Windows 11 ships with WebView2; on Windows 10 you may need to install the [WebView2 runtime](https://developer.microsoft.com/microsoft-edge/webview2/).

## Usage

There is no main window. Right-click the dino icon in the tray to open the menu.

> The app's interface is currently in **Indonesian**. The table gives the English meaning of each menu item.

| Menu (as shown) | English | Options |
|---|---|---|
| **Animasi** | Animation | Diam bernapas (breathing idle) · Jalan di tempat (walking) · Tidur (sleeping) · Guling (rolling) · Panik goyang (panicked shake) · Gepeng (klik) (squish on click) · Senang + DINYO! (klik) (happy on click) |
| **Pointer** | Pointer | Kursor Windows asli (original Windows cursor) · Titik hitam (black dot) · Panah stiker (sticker arrow) · Panah hijau dino (green dino arrow) · Panah klasik hitam (classic black arrow) |
| **Ukuran** | Size | Kecil (small) · Sedang (medium) · Besar (large) |
| **Posisi dino** | Dino position | Kanan-bawah kursor (below-right) · Kanan-atas kursor (above-right) |
| **Memudar saat mouse diam** | Fade when mouse is idle | Tidak memudar (no fade) · Sedikit (60% visible) · Sedang (30%) · Hampir hilang (10%) |
| **Jeda** | Pause | Hides the dino and temporarily restores the original cursor |
| **Mulai bersama Windows** | Start with Windows | Launch at login (off by default) |
| **Keluar** | Quit | Closes the app and restores the original cursor |

Settings are stored in `%APPDATA%\com.dinyo.cursor\settings.json`. Delete that file to reset to defaults.

## Privacy and security

Dinyo Cursor installs a **global mouse hook** (`WH_MOUSE_LL`) so it knows where the cursor is and when you left- or right-click in any application. What it does and does not do:

| ✅ What it does | ❌ What it never does |
|---|---|
| Reads mouse position and left/right clicks | Read, store, or send the **keyboard** |
| Saves your settings on your own computer | Send any data over the network (there is no telemetry) |
| Passes every mouse event on to other applications | Swallow or alter your clicks |

**Online games and anti-cheat.** A global mouse hook can sometimes be flagged by anti-cheat software or antivirus. Use **Pause** while playing online games. The dino is also not guaranteed to appear above exclusive full-screen games or the lock screen.

**System cursor.** The app replaces the Windows cursor image. Quitting from the tray (**Keluar**) restores it. If the app is force-killed, the cursor stays as the dino pointer (still visible) until you start the app again and quit normally, or until you sign out or restart.

## Performance

Measured on Windows 11, 125% display scaling, a single monitor.

| Metric | Result | Target |
|---|---|---|
| Hook → display latency | average 0.8–0.9 ms, maximum 3–4 ms | ≤ 50 ms |
| CPU (after 1 hour) | 0.7% | < 3% |
| Total RAM (app + all WebView2 processes) | 64–199 MB | ≤ 200 MB (hard limit 300 MB) |
| Stable for 1 hour | yes, no crashes and no sign of leaks | yes |

RAM peaks while a looping animation is active; when the display is static the app stops drawing and memory drops. Details (in Indonesian) are in [docs/hasil-validasi.md](docs/hasil-validasi.md).

## Known limitations

- 🖥️ **Second monitor: untested.** The overlay currently covers the primary monitor only.
- 📐 Display scaling was tested at 125%. 100% and 150% are untested.
- 🧱 The dino does not draw above the taskbar and Start menu (the cursor itself is still visible there).
- 🎮 It is not guaranteed to appear over exclusive full-screen games.

Found a problem? Please open an [issue](https://github.com/4rmnd/dinyo-cursor/issues) and include your Windows version and display scaling.

## Build from source

You need [Node.js](https://nodejs.org), [Rust](https://rustup.rs), and Visual Studio Build Tools (the *Desktop development with C++* workload).

```powershell
npm install
npx tauri build --no-bundle        # output: src-tauri/target/release/dinyo-cursor.exe
npx tauri build                    # also builds the NSIS installer

node --test tests/*.test.js        # JS logic tests
cargo test --manifest-path src-tauri/Cargo.toml   # Rust tests
```

Running `dinyo-cursor.exe --hud` shows fps and latency in the top-left corner, handy for measuring performance.

### Project layout

| File | Purpose |
|---|---|
| `src-tauri/src/main.rs` | Wiring: overlay window, plugins, commands exposed to JS |
| `src-tauri/src/hook.rs` | Global mouse hook and event delivery |
| `src-tauri/src/cursor.rs` | Installing and restoring the system cursor |
| `src-tauri/src/settings.rs` | Settings (load/save JSON, tolerant of corrupt data) |
| `src-tauri/src/tray.rs` | Tray menu |
| `src/logic.js` | Pure logic: dino placement, frame player, smooth transitions |
| `src/app.js`, `src/draw.js` | Canvas draw loop and drawing helpers |
| `src/assets/` | Dino animation frames (WebP) and `manifest.json` |
| `tests/` | Logic and asset-manifest tests |

Rust owns the overlay, hook, tray, and settings; HTML/JS owns drawing and animation. Pure logic is kept separate from Tauri so it can be tested automatically. CI (GitHub Actions) runs all tests, builds the installer, and creates a Release automatically when a `v*` tag is pushed.

## License

- **Code:** [MIT](LICENSE).
- **Dino assets** (`src/assets/`, the app icon, and the images in `docs/images/`): for use with this application only, see [ASSETS-LICENSE.en.md](ASSETS-LICENSE.en.md). The character is Arm's own plush toy; do not reuse it in other products or commercially without written permission.

## Credits

Made by **Arm** ([@4rmnd](https://github.com/4rmnd)), with help from Claude Code. Built with [Tauri](https://tauri.app).
