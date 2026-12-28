// Logika murni (tanpa DOM, tanpa Tauri) supaya bisa diuji dengan `node --test`.

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

/**
 * Posisi kiri-atas kotak dino relatif ke kursor.
 * Normal: kanan-bawah kursor. Dekat tepi kanan -> pindah ke kiri (flip=true);
 * dekat tepi bawah -> pindah ke atas. Hasil selalu di dalam `view`.
 */
export function placeDino(cursor, view, box, offset) {
  let x = cursor.x + offset.dx;
  let y = cursor.y + offset.dy;
  let flip = false;
  if (x + box.w > view.w) {
    x = cursor.x - offset.dx - box.w;
    flip = true;
  }
  if (y + box.h > view.h) {
    y = cursor.y - offset.dy - box.h;
  }
  return {
    x: clamp(x, 0, Math.max(0, view.w - box.w)),
    y: clamp(y, 0, Math.max(0, view.h - box.h)),
    flip,
  };
}

/** Pemutar frame. State = objek biasa; semua fungsi mengembalikan objek baru. */
export function createPlayer(def) {
  return {
    frames: def.frames,
    fps: def.fps,
    loop: !!def.loop,
    trigger: !!def.trigger,
    gapMs: def.gapMs || 0,
    t: 0, // ms sejak mulai putaran
    playing: !!def.loop && !def.trigger, // loop langsung jalan; trigger menunggu fire
  };
}

const durationMs = (p) => (p.frames / p.fps) * 1000;

export function tick(p, dtMs) {
  if (!p.playing) return p;
  const t = p.t + dtMs;
  if (p.loop) {
    const cycle = durationMs(p) + p.gapMs;
    return { ...p, t: t % cycle };
  }
  // sekali putar: setelah frame terakhir berhenti dan kembali ke frame 0
  if (t >= durationMs(p)) return { ...p, t: 0, playing: false };
  return { ...p, t };
}

/** Mulai dari frame 0, juga saat sedang main (klik cepat tidak menumpuk). */
export function fire(p) {
  return { ...p, t: 0, playing: true };
}

export function frameOf(p) {
  if (!p.playing) return 0;
  return Math.min(Math.floor((p.t * p.fps) / 1000), p.frames - 1);
}

/** Pengali transparansi dino menurut lama mouse diam: setelah 1,5 dtk turun ke `floor` agar teks di bawahnya terbaca. */
export function idleFade(idleMs, floor = 0.25) {
  return idleMs < 1500 ? 1 : floor;
}

/** Mendekatkan `cur` ke `target` secara halus, tak bergantung fps: tauMs = konstanta waktu (kecil = cepat). */
export function approach(cur, target, dtMs, tauMs) {
  return cur + (target - cur) * (1 - Math.exp(-dtMs / tauMs));
}
