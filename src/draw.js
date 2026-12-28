// Fungsi gambar kanvas (dipindah dari docs/reference/picker.js). Tidak menyimpan state.

/** Gambar satu frame sprite; (x,y) = pojok kiri-atas. flip = cermin kiri-kanan. */
export function drawFrame(ctx, img, x, y, scale, flip) {
  const w = img.naturalWidth * scale;
  const h = img.naturalHeight * scale;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,.16)';
  ctx.shadowBlur = 6;
  ctx.shadowOffsetY = 3;
  if (flip) {
    ctx.translate(x + w, y);
    ctx.scale(-1, 1);
    ctx.drawImage(img, 0, 0, w, h);
  } else {
    ctx.drawImage(img, x, y, w, h);
  }
  ctx.restore();
}

/** Bayangan lonjong di bawah kaki; (x,y) = titik kaki. */
export function drawShadow(ctx, x, y) {
  ctx.save();
  ctx.fillStyle = 'rgba(30,40,30,.15)';
  ctx.beginPath();
  ctx.ellipse(x, y + 2, 52, 9, 0, 0, 7);
  ctx.fill();
  ctx.restore();
}

/** Huruf Z melayang untuk animasi tidur; q = detik berjalan. */
export function drawZzz(ctx, x, y, q) {
  ctx.save();
  ctx.fillStyle = '#6b5a44';
  for (let i = 0; i < 3; i++) {
    const p = (q * 0.45 + i * 0.33) % 1;
    ctx.globalAlpha = Math.min(1, p * 5) * (1 - p);
    ctx.font = 'bold ' + (11 + i * 3) + 'px system-ui';
    ctx.fillText('Z', x + 34 + i * 9 + p * 8, y - 62 - p * 30);
  }
  ctx.restore();
}

const BR = '#5b4030';
const W = '#fff';

/** Pointer kecil di posisi kursor. id: dot|arrow|fin|crest|heart|star. */
export function drawPointer(ctx, id, X, Y) {
  const x = ctx;
  x.save();
  x.translate(X, Y);
  x.lineJoin = 'round';
  x.lineCap = 'round';
  const outline = (fill, lw) => {
    x.strokeStyle = W; x.lineWidth = (lw || 2) + 5; x.stroke();
    x.fillStyle = fill; x.fill();
    x.strokeStyle = BR; x.lineWidth = lw || 2; x.stroke();
  };
  if (id === 'dot') {
    x.beginPath(); x.arc(0, 0, 4, 0, 7); x.fillStyle = '#111'; x.fill();
    x.lineWidth = 2; x.strokeStyle = W; x.stroke();
  } else if (id === 'arrow') {
    x.beginPath(); x.moveTo(0, 0); x.lineTo(0, 21); x.lineTo(5.5, 16); x.lineTo(9.5, 25);
    x.lineTo(13, 23.5); x.lineTo(9, 14.5); x.lineTo(16, 14.5); x.closePath(); outline('#f4c542', 2);
  } else if (id === 'fin') {
    x.rotate(-0.55);
    x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(7, 6, 10, 16, 6, 24);
    x.bezierCurveTo(3, 28, -5, 28, -7, 23); x.bezierCurveTo(-10, 15, -6, 6, 0, 0);
    x.closePath(); outline('#a9ab94', 2);
    x.beginPath(); x.moveTo(-1, 9); x.bezierCurveTo(2, 13, 2, 18, 0, 22);
    x.strokeStyle = 'rgba(91,64,48,.35)'; x.lineWidth = 1.5; x.stroke();
  } else if (id === 'crest') {
    x.beginPath(); x.moveTo(0, 0); x.lineTo(7, 11); x.lineTo(13, 5); x.lineTo(14, 18);
    x.lineTo(7, 24); x.lineTo(-7, 24); x.lineTo(-14, 18); x.lineTo(-13, 5); x.lineTo(-7, 11);
    x.closePath(); outline('#f4c542', 2);
  } else if (id === 'heart') {
    x.translate(0, -2);
    x.beginPath(); x.moveTo(0, 9); x.bezierCurveTo(-14, -1, -8, -12, 0, -5);
    x.bezierCurveTo(8, -12, 14, -1, 0, 9); x.closePath(); outline('#f58fa8', 2);
  } else if (id === 'star') {
    x.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? 5.2 : 12, a = -Math.PI / 2 + i * Math.PI / 5;
      x.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    x.closePath(); outline('#f4c542', 2);
  }
  if (id === 'heart' || id === 'star') {
    x.beginPath(); x.arc(0, 0, 1.6, 0, 7); x.fillStyle = BR; x.fill();
  }
  x.restore();
}

/** Balon "DINYO!"; (x,y) = ujung runcing; k = indeks frame (pop-in 3..8, menyusut 23..27). */
export function drawBubble(ctx, tipx, tipy, k) {
  const x = ctx;
  let g = 1;
  if (k < 3) return;
  if (k < 8) { const u = (k - 3) / 5; g = u < 0.7 ? (u / 0.7) * 1.12 : 1.12 - 0.12 * ((u - 0.7) / 0.3); }
  else if (k >= 23) g = Math.max(0, 1 - (k - 22) / 5);
  if (g <= 0) return;
  x.save();
  x.font = '700 14px system-ui';
  const tx = 'DINYO!', tw = x.measureText(tx).width;
  const w = Math.round(tw + 22), h = 26, r = 9;
  const x0 = tipx - 5, y0 = tipy - 10 - h;
  x.translate(tipx, tipy); x.scale(g, g); x.translate(-tipx, -tipy);
  x.lineJoin = 'round'; x.lineCap = 'round'; x.lineWidth = 2; x.strokeStyle = BR; x.fillStyle = '#fffdf6';
  x.beginPath();
  x.moveTo(x0 + r, y0); x.lineTo(x0 + w - r, y0); x.arcTo(x0 + w, y0, x0 + w, y0 + r, r);
  x.lineTo(x0 + w, y0 + h - r); x.arcTo(x0 + w, y0 + h, x0 + w - r, y0 + h, r);
  x.lineTo(x0 + 22, y0 + h); x.lineTo(tipx, tipy); x.lineTo(x0 + 10, y0 + h); x.lineTo(x0 + r, y0 + h);
  x.arcTo(x0, y0 + h, x0, y0 + h - r, r); x.lineTo(x0, y0 + r); x.arcTo(x0, y0, x0 + r, y0, r);
  x.closePath(); x.fill(); x.stroke();
  x.fillStyle = BR; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillText(tx, x0 + w / 2, y0 + h / 2 + 1);
  x.restore();
}
