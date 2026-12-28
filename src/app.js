// Loop gambar: menerima event "mouse" dari Rust, menggerakkan dino, menggambar ke kanvas.
import { placeDino, createPlayer, tick, fire, frameOf, idleFade, approach } from './logic.js';
import { drawFrame, drawShadow, drawZzz, drawPointer, drawBubble } from './draw.js';

const SIZES = { small: 0.45, medium: 0.62, large: 0.85 };
// Transparansi dino saat mouse diam (1 = tidak memudar), dipilih di tray.
const IDLE_FLOOR = { off: 1, light: 0.6, medium: 0.3, strong: 0.1 };
// Nilai awal; diganti pengaturan tersimpan dari Rust (get_settings) dan event "settings".
const cfg = { animation: 'idle', pointer: 'none', size: 'medium', place: 'below', idle_fade: 'medium', paused: false };

const dpr = window.devicePixelRatio || 1;
const canvas = document.getElementById('c');
const ctx = canvas.getContext('2d');
function resize() {
  canvas.width = Math.round(innerWidth * dpr);
  canvas.height = Math.round(innerHeight * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
resize();
addEventListener('resize', resize);

const manifest = await (await fetch('assets/manifest.json')).json();

// Hanya frame animasi terpilih yang dimuat (hemat RAM); animasi lain dimuat saat dipilih.
let images = [];
let def = manifest[cfg.animation];
let player = createPlayer(def);
async function loadAnimation(id) {
  const d = manifest[id];
  const imgs = await Promise.all(
    Array.from({ length: d.frames }, (_, i) => {
      const img = new Image();
      img.src = `assets/${d.dir}/${String(i + 1).padStart(3, '0')}.webp`;
      return img.decode().then(() => img);
    })
  );
  if (id !== cfg.animation) return; // pilihan berubah lagi saat memuat; abaikan hasil lama
  images = imgs;
  def = d;
  player = createPlayer(d);
}
const tauri = window.__TAURI__;
Object.assign(cfg, await tauri.core.invoke('get_settings'));
await loadAnimation(cfg.animation);

// --- kursor sistem: pointer digambar jadi PNG lalu dipasang Rust sebagai kursor Windows ---
// Titik tunjuk (px, ruang 32x32) tiap pointer: ujung panah di kiri-atas; hati/bintang/titik di tengah.
const HOTSPOT = { dot: [16, 16], arrow: [4, 3], fin: [12, 3], crest: [16, 3], heart: [16, 16], star: [16, 16] };
let cursorKey = null;
async function syncCursor() {
  const id = cfg.paused ? 'none' : cfg.pointer;
  if (id === cursorKey) return;
  cursorKey = id;
  if (id === 'none' || !HOTSPOT[id]) {
    await tauri.core.invoke('restore_cursor');
    return;
  }
  const c = document.createElement('canvas');
  c.width = c.height = 64; // digambar 2x supaya tajam
  const g = c.getContext('2d');
  g.scale(2, 2);
  const [hx, hy] = HOTSPOT[id];
  drawPointer(g, id, hx, hy);
  const blob = await new Promise((r) => c.toBlob(r, 'image/png'));
  const png = Array.from(new Uint8Array(await blob.arrayBuffer()));
  await tauri.core.invoke('set_cursor_image', { png, hotX: hx * 2, hotY: hy * 2 });
}
await syncCursor();

// Pengaturan berubah (dari tray): ganti animasi hanya bila berbeda, sisanya langsung dipakai.
tauri.event.listen('settings', async (e) => {
  const next = e.payload;
  const changed = next.animation !== cfg.animation;
  Object.assign(cfg, next);
  syncCursor();
  if (changed) await loadAnimation(cfg.animation);
  lastSig = '';
  wake();
});

// --- input dari hook mouse ---
let target = { x: innerWidth / 2, y: innerHeight / 2 };
let smooth = { ...target };
let lastMove = performance.now();
let ofs = null; // selisih posisi dino terhadap kursor (dihaluskan agar pindah sisi di tepi layar meluncur, tidak melompat)
let fade = 1; // pengali transparansi saat ini (dihaluskan menuju idleFade)
// HUD: jalankan exe dengan --hud (atau buka halaman dengan ?hud=1).
const hudOn = new URLSearchParams(location.search).has('hud') || (await tauri.core.invoke('hud_enabled'));
const hud = hudOn ? document.getElementById('hud') : null;
if (hud) hud.hidden = false;
let latSum = 0, latN = 0, latMax = 0;

tauri.event.listen('mouse', (e) => {
  const p = e.payload;
  target = { x: p.x / dpr, y: p.y / dpr }; // piksel fisik -> piksel CSS
  // Gerak ATAU klik dianggap aktivitas: klik saat mouse diam memunculkan dino lagi.
  lastMove = performance.now();
  if (p.kind !== 'move' && def.trigger) player = fire(player);
  wake();
  if (hud) {
    const l = Date.now() - p.t;
    latSum += l; latN++; latMax = Math.max(latMax, l);
  }
});

// --- loop gambar ---
// Hemat sumber daya: loop berhenti total saat Jeda atau saat tampilan sudah diam (dino tak bergerak,
// sudah memudar penuh, bukan animasi berulang); event mouse / pengaturan membangunkannya lagi.
// Selain itu, gambar ulang hanya bila ada yang berubah (tanda `sig`).
let last = performance.now();
const t0 = last;
let fpsCount = 0, fpsT = last, fps = 0;
let running = false;
let lastSig = '';
function wake() {
  if (running) return;
  running = true;
  last = performance.now(); // jangan hitung waktu saat loop berhenti
  requestAnimationFrame(frame);
}
function frame(now) {
  const dt = Math.min(now - last, 100);
  last = now;
  if (cfg.paused) {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    lastSig = '';
    running = false; // loop berhenti sepenuhnya
    return;
  }
  player = tick(player, dt);
  smooth.x += (target.x - smooth.x) * 0.35;
  smooth.y += (target.y - smooth.y) * 0.35;

  const sc = SIZES[cfg.size] * def.sc;
  const k = frameOf(player);
  const img = images[k];
  const box = { w: def.w * sc, h: def.h * sc };
  // "above": dino di atas kursor sehingga teks di bawah kursor bebas; "below": di kanan-bawah.
  const dy = cfg.place === 'above' ? -(box.h + 20) : 20;
  const goal = placeDino(smooth, { w: innerWidth, h: innerHeight }, box, { dx: 20, dy });
  const want = { x: goal.x - smooth.x, y: goal.y - smooth.y };
  if (!ofs) ofs = want;
  // Hanya selisihnya yang dihaluskan: saat mengikuti kursor tidak ada tambahan lag, saat pindah sisi meluncur ~150 ms.
  ofs.x = approach(ofs.x, want.x, dt, 70);
  ofs.y = approach(ofs.y, want.y, dt, 70);
  const pos = {
    x: Math.max(0, Math.min(innerWidth - box.w, smooth.x + ofs.x)),
    y: Math.max(0, Math.min(innerHeight - box.h, smooth.y + ofs.y)),
  };
  // Animasi klik yang sedang diputar tidak boleh memudar.
  const busy = def.trigger && player.playing;
  const fadeTarget = busy ? 1 : idleFade(now - lastMove, IDLE_FLOOR[cfg.idle_fade] ?? 1);
  fade += (fadeTarget - fade) * Math.min(1, dt / 150);
  // Sudah diam? (kursor, selisih posisi, dan transparansi sudah sampai tujuan; tak ada animasi berulang)
  const settled =
    Math.abs(target.x - smooth.x) < 0.1 && Math.abs(target.y - smooth.y) < 0.1 &&
    Math.abs(want.x - ofs.x) < 0.1 && Math.abs(want.y - ofs.y) < 0.1 &&
    Math.abs(fadeTarget - fade) < 0.005 && now - lastMove >= 1500 &&
    !def.loop && !player.playing;
  if (settled) running = false; else requestAnimationFrame(frame);

  // Dino pindah sisi di tepi layar, tapi gambarnya TIDAK dicermin (keputusan Arm: mirror jelek).
  const footX = pos.x + def.pivx * sc;
  const footY = pos.y + def.pivy * sc;
  const bubbleOn = def.bubble && player.playing;
  const sig = `${cfg.animation}|${k}|${Math.round(pos.x * 2)}|${Math.round(pos.y * 2)}|${fade.toFixed(2)}|${cfg.size}|${bubbleOn}|${def.zzz ? Math.floor(now / 50) : 0}`;
  if (sig === lastSig) return; // tidak ada yang berubah: lewati gambar ulang
  lastSig = sig;
  ctx.clearRect(0, 0, innerWidth, innerHeight);
  // Transparansi hanya untuk dino (balon tetap jelas).
  ctx.globalAlpha = fade;
  drawShadow(ctx, footX, footY);
  drawFrame(ctx, img, pos.x, pos.y, sc, false);
  if (def.zzz) drawZzz(ctx, footX, footY, (now - t0) / 1000);
  ctx.globalAlpha = 1;
  // Posisi balon dirancang untuk skala 0.62; ikut diskalakan agar tetap dekat di ukuran lain.
  const bs = SIZES[cfg.size] / 0.62;
  if (bubbleOn) drawBubble(ctx, footX + 28 * bs, footY - 140 * bs, k);

  if (hud) {
    fpsCount++;
    if (now - fpsT >= 1000) { fps = fpsCount; fpsCount = 0; fpsT = now; }
    hud.textContent = `fps: ${fps}\nlatensi: rata-rata ${(latN ? latSum / latN : 0).toFixed(1)} ms, maks ${latMax} ms`;
  }
}
wake();
