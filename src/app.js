// Loop gambar: menerima event "mouse" dari Rust, menggerakkan dino, menggambar ke kanvas.
import { placeDino, createPlayer, tick, fire, frameOf, idleFade } from './logic.js';
import { drawFrame, drawShadow, drawZzz, drawPointer, drawBubble } from './draw.js';

const SIZES = { small: 0.45, medium: 0.62, large: 0.85 };
const OPACITY = { full: 1, medium: 0.6, low: 0.35 };
// Nilai awal; diganti pengaturan tersimpan dari Rust (get_settings) dan event "settings".
const cfg = { animation: 'idle', pointer: 'none', size: 'medium', opacity: 'full', place: 'below', fade_idle: true, paused: false };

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

// Pengaturan berubah (dari tray): ganti animasi hanya bila berbeda, sisanya langsung dipakai.
tauri.event.listen('settings', async (e) => {
  const next = e.payload;
  const changed = next.animation !== cfg.animation;
  Object.assign(cfg, next);
  if (changed) await loadAnimation(cfg.animation);
});

// --- input dari hook mouse ---
let target = { x: innerWidth / 2, y: innerHeight / 2 };
let smooth = { ...target };
let lastMove = performance.now();
let fade = 1; // pengali transparansi saat ini (dihaluskan menuju idleFade)
const hud = new URLSearchParams(location.search).has('hud') ? document.getElementById('hud') : null;
if (hud) hud.hidden = false;
let latSum = 0, latN = 0, latMax = 0;

tauri.event.listen('mouse', (e) => {
  const p = e.payload;
  target = { x: p.x / dpr, y: p.y / dpr }; // piksel fisik -> piksel CSS
  if (p.kind === 'move') lastMove = performance.now();
  if (p.kind !== 'move' && def.trigger) player = fire(player);
  if (hud) {
    const l = Date.now() - p.t;
    latSum += l; latN++; latMax = Math.max(latMax, l);
  }
});

// --- loop gambar ---
let last = performance.now();
const t0 = last;
let fpsCount = 0, fpsT = last, fps = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const dt = now - last;
  last = now;
  player = tick(player, dt);
  smooth.x += (target.x - smooth.x) * 0.35;
  smooth.y += (target.y - smooth.y) * 0.35;

  ctx.clearRect(0, 0, innerWidth, innerHeight);
  if (cfg.paused) return;

  const sc = SIZES[cfg.size] * def.sc;
  const k = frameOf(player);
  const img = images[k];
  const box = { w: def.w * sc, h: def.h * sc };
  // "above": dino di atas kursor sehingga teks di bawah kursor bebas; "below": di kanan-bawah.
  const dy = cfg.place === 'above' ? -(box.h + 20) : 20;
  const pos = placeDino(smooth, { w: innerWidth, h: innerHeight }, box, { dx: 20, dy });
  const fadeTarget = cfg.fade_idle ? idleFade(now - lastMove) : 1;
  fade += (fadeTarget - fade) * Math.min(1, dt / 150);
  // Dino pindah sisi di tepi layar, tapi gambarnya TIDAK dicermin (keputusan Arm: mirror jelek).
  const footX = pos.x + def.pivx * sc;
  const footY = pos.y + def.pivy * sc;
  // Transparansi hanya untuk dino (supaya teks di bawahnya tetap terbaca); balon dan pointer tetap jelas.
  ctx.globalAlpha = (OPACITY[cfg.opacity] ?? 1) * fade;
  drawShadow(ctx, footX, footY);
  drawFrame(ctx, img, pos.x, pos.y, sc, false);
  if (def.zzz) drawZzz(ctx, footX, footY, (now - t0) / 1000);
  ctx.globalAlpha = 1;
  // Posisi balon dirancang untuk skala 0.62; ikut diskalakan agar tetap dekat di ukuran lain.
  const bs = SIZES[cfg.size] / 0.62;
  if (def.bubble && player.playing) drawBubble(ctx, footX + 28 * bs, footY - 140 * bs, k);
  drawPointer(ctx, cfg.pointer, target.x, target.y);

  if (hud) {
    fpsCount++;
    if (now - fpsT >= 1000) { fps = fpsCount; fpsCount = 0; fpsT = now; }
    hud.textContent = `fps: ${fps}\nlatensi: rata-rata ${(latN ? latSum / latN : 0).toFixed(1)} ms, maks ${latMax} ms`;
  }
}
requestAnimationFrame(frame);
