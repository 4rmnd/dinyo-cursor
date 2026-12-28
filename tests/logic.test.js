import test from 'node:test';
import assert from 'node:assert/strict';
import { placeDino, createPlayer, tick, fire, frameOf } from '../src/logic.js';

const view = { w: 1536, h: 864 };
const box = { w: 120, h: 100 };
const off = { dx: 20, dy: 20 };

test('placeDino di tengah layar: kanan-bawah kursor', () => {
  const r = placeDino({ x: 700, y: 400 }, view, box, off);
  assert.deepEqual(r, { x: 720, y: 420, flip: false });
});

test('placeDino dekat tepi kanan: pindah ke kiri dan flip', () => {
  const r = placeDino({ x: view.w - 5, y: 100 }, view, box, off);
  assert.equal(r.flip, true);
  assert.ok(r.x + box.w <= view.w && r.x >= 0);
});

test('placeDino dekat tepi bawah: pindah ke atas', () => {
  const r = placeDino({ x: 100, y: view.h - 5 }, view, box, off);
  assert.ok(r.y + box.h <= view.h && r.y >= 0);
});

test('placeDino di sudut kanan-bawah: kotak penuh di dalam view', () => {
  const r = placeDino({ x: view.w - 1, y: view.h - 1 }, view, box, off);
  assert.ok(r.x >= 0 && r.y >= 0 && r.x + box.w <= view.w && r.y + box.h <= view.h);
});

test('trigger tanpa fire tetap di frame 0', () => {
  let p = createPlayer({ frames: 27, fps: 24, loop: false, trigger: true });
  p = tick(p, 1000);
  assert.equal(frameOf(p), 0);
});

test('trigger: fire lalu tick selama frames/fps kembali ke 0 dan berhenti', () => {
  let p = createPlayer({ frames: 24, fps: 24, loop: false, trigger: true });
  p = fire(p);
  p = tick(p, 1000);
  assert.equal(frameOf(p), 0);
  assert.equal(p.playing, false);
});

test('trigger: fire saat main mengulang dari frame 0', () => {
  let p = createPlayer({ frames: 24, fps: 24, loop: false, trigger: true });
  p = fire(p);
  p = tick(p, 500);
  assert.ok(frameOf(p) > 0);
  p = fire(p);
  assert.equal(frameOf(p), 0);
  assert.equal(p.playing, true);
});

test('loop 24 frame @24fps kembali ke 0 setelah 1000 ms', () => {
  let p = createPlayer({ frames: 24, fps: 24, loop: true, trigger: false });
  p = tick(p, 500);
  assert.equal(frameOf(p), 12);
  p = tick(p, 500);
  assert.equal(frameOf(p), 0);
});

test('loop dengan gapMs menahan frame terakhir', () => {
  let p = createPlayer({ frames: 10, fps: 10, loop: true, trigger: false, gapMs: 500 });
  p = tick(p, 950); // frame 9 (terakhir), masih jeda
  assert.equal(frameOf(p), 9);
  p = tick(p, 100); // total 1050: baru lewat 1000 ms frame + sebagian jeda
  assert.equal(frameOf(p), 9);
  p = tick(p, 450); // total 1500 = siklus penuh -> 0
  assert.equal(frameOf(p), 0);
});

// --- Task 3: verifikasi aset dan manifest ---
import { readFileSync, readdirSync } from 'node:fs';
const manifest = JSON.parse(readFileSync(new URL('../src/assets/manifest.json', import.meta.url), 'utf8'));
const ids = ['idle', 'walk', 'sleep', 'roll', 'shake', 'click', 'volume'];

test('manifest memuat 7 animasi', () => {
  for (const id of ids) assert.ok(manifest[id], `hilang: ${id}`);
});

test('jumlah webp tiap folder = frames di manifest', () => {
  for (const id of ids) {
    const dir = new URL(`../src/assets/${manifest[id].dir}/`, import.meta.url);
    const n = readdirSync(dir).filter((f) => f.endsWith('.webp')).length;
    assert.equal(n, manifest[id].frames, id);
  }
});

test('flag trigger, bubble, zzz', () => {
  assert.equal(manifest.click.trigger, true);
  assert.equal(manifest.volume.trigger, true);
  assert.equal(manifest.volume.bubble, true);
  assert.equal(manifest.sleep.zzz, true);
});

// --- memudar saat mouse diam ---
import { idleFade } from '../src/logic.js';
test('idleFade: penuh saat baru bergerak, pudar setelah diam', () => {
  assert.equal(idleFade(0), 1);
  assert.equal(idleFade(1400), 1);
  assert.equal(idleFade(1600), 0.25);
  assert.equal(idleFade(1600, 0.1), 0.1);
  assert.equal(idleFade(1600, 1), 1); // "tidak memudar"
});

// --- gerak halus saat dino pindah sisi ---
import { approach } from '../src/logic.js';
test('approach: mendekat bertahap, tidak melompat, tidak melewati target', () => {
  const a = approach(0, 100, 16, 100);
  assert.ok(a > 0 && a < 100);
  assert.ok(approach(0, 100, 10000, 100) > 99.9);
  assert.equal(approach(50, 50, 16, 100), 50);
  // dua langkah 8 ms ~ satu langkah 16 ms (tak bergantung fps)
  const two = approach(approach(0, 100, 8, 100), 100, 8, 100);
  assert.ok(Math.abs(two - a) < 1e-9);
});
