import { CanvasTexture, DataTexture, LinearFilter, LinearMipmapLinearFilter, RepeatWrapping, RGBAFormat, SRGBColorSpace, type Texture } from "three";

/** Every surface in the scene is painted here, so the page downloads no pictures for it. */

/** The same numbers on every visit, so the river always looks the way it was designed. */
export function seeded(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function canvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return [c, c.getContext("2d", { willReadFrequently: true })!] as const;
}

function finish(c: HTMLCanvasElement, color = true): Texture {
  const t = new CanvasTexture(c);
  t.wrapS = t.wrapT = RepeatWrapping;
  t.anisotropy = 8;
  if (color) t.colorSpace = SRGBColorSpace;
  return t;
}

/** Speckle and long stains, the way old stone and wood collect them. */
function weather(ctx: CanvasRenderingContext2D, w: number, h: number, rnd: () => number, { grain = 18, stains = 60, down = true } = {}) {
  ctx.save();
  for (let i = 0; i < stains; i++) {
    const x = rnd() * w, y = rnd() * h, len = (0.05 + rnd() * 0.3) * h, wide = 2 + rnd() * 26;
    const g = ctx.createLinearGradient(x, y, down ? x : x + len, down ? y + len : y);
    const dark = rnd() > 0.3;
    g.addColorStop(0, dark ? `rgba(20,14,8,${0.1 + rnd() * 0.22})` : `rgba(255,235,200,${0.04 + rnd() * 0.08})`);
    g.addColorStop(1, "rgba(20,14,8,0)");
    ctx.fillStyle = g;
    if (down) ctx.fillRect(x, y, wide, len);
    else ctx.fillRect(x, y, len, wide * 0.3);
  }
  ctx.restore();
  const img = ctx.getImageData(0, 0, w, h);
  for (let i = 0; i < img.data.length; i += 4) {
    const n = (rnd() - 0.5) * grain;
    img.data[i] += n;
    img.data[i + 1] += n;
    img.data[i + 2] += n;
  }
  ctx.putImageData(img, 0, 0);
}

/** Palace walls along the ghats: 16 m by 16 m, four floors of arched windows. Some are lit. */
export function facade(seed: number, lit: number) {
  const rnd = seeded(seed), S = 1024, bay = S / 4;
  const [c, ctx] = canvas(S, S);
  const [e, glow] = canvas(S, S);
  const [b, bump] = canvas(S, S);
  ctx.fillStyle = "#a98662";
  ctx.fillRect(0, 0, S, S);
  glow.fillStyle = "#000";
  glow.fillRect(0, 0, S, S);
  bump.fillStyle = "#808080";
  bump.fillRect(0, 0, S, S);
  for (let y = 0; y < S; y += 32) {
    for (let x = (y / 32) % 2 ? -32 : 0; x < S; x += 64) {
      const v = 150 + rnd() * 46;
      ctx.fillStyle = `rgba(${v + 14},${v - 18},${v - 56},.42)`;
      ctx.fillRect(x + 1, y + 1, 62, 30);
      bump.strokeStyle = "#5c5c5c";
      bump.strokeRect(x, y, 64, 32);
    }
  }
  const arch = (k: CanvasRenderingContext2D, cx: number, top: number, w: number, h: number) => {
    k.beginPath();
    k.moveTo(cx - w / 2, top + h);
    k.lineTo(cx - w / 2, top + w * 0.55);
    k.quadraticCurveTo(cx - w / 2, top + w * 0.12, cx, top);
    k.quadraticCurveTo(cx + w / 2, top + w * 0.12, cx + w / 2, top + w * 0.55);
    k.lineTo(cx + w / 2, top + h);
    k.closePath();
  };
  for (let f = 0; f < 4; f++) {
    const y = f * bay;
    for (const [k, up] of [[ctx, "#cda67c"], [bump, "#d8d8d8"]] as const) {
      k.fillStyle = up;
      k.fillRect(0, y + bay - 26, S, 12);
      k.fillStyle = k === ctx ? "rgba(30,20,12,.55)" : "#404040";
      k.fillRect(0, y + bay - 14, S, 14);
    }
    for (let i = 0; i < 4; i++) {
      const pair = rnd() > 0.55;
      for (const dx of pair ? [-46, 46] : [0]) {
        const cx = i * bay + bay / 2 + dx, w = pair ? 58 : 92, top = y + 52, h = 142;
        arch(ctx, cx, top - 12, w + 26, h + 16);
        ctx.fillStyle = "#c99f73";
        ctx.fill();
        arch(bump, cx, top - 12, w + 26, h + 16);
        bump.fillStyle = "#cfcfcf";
        bump.fill();
        arch(ctx, cx, top, w, h);
        ctx.fillStyle = "#17100a";
        ctx.fill();
        arch(bump, cx, top, w, h);
        bump.fillStyle = "#1c1c1c";
        bump.fill();
        if (rnd() < lit) {
          arch(glow, cx, top, w, h);
          const g = glow.createRadialGradient(cx, top + h * 0.75, 4, cx, top + h * 0.6, h * 0.8);
          const warm = rnd();
          g.addColorStop(0, warm > 0.25 ? "#ffd28a" : "#fff0cf");
          g.addColorStop(0.5, "#d8832e");
          g.addColorStop(1, "#4a1f08");
          glow.fillStyle = g;
          glow.fill();
          glow.fillStyle = "#000";
          for (let m = 1; m < 3; m++) glow.fillRect(cx - w / 2 + (w * m) / 3 - 2, top, 4, h);
          glow.fillRect(cx - w / 2, top + h * 0.52, w, 5);
        }
      }
    }
  }
  weather(ctx, S, S, rnd, { stains: 150 });
  return { map: finish(c), emissiveMap: finish(e), bumpMap: finish(b, false) };
}

export function stone(seed = 4) {
  const rnd = seeded(seed), S = 512;
  const [c, ctx] = canvas(S, S);
  ctx.fillStyle = "#96806a";
  ctx.fillRect(0, 0, S, S);
  for (let y = 0; y < S; y += 64)
    for (let x = -((y / 64) % 2) * 64; x < S; x += 128) {
      const v = 118 + rnd() * 50;
      ctx.fillStyle = `rgb(${v + 14},${v},${v - 20})`;
      ctx.fillRect(x + 2, y + 2, 124, 60);
    }
  weather(ctx, S, S, rnd, { stains: 90, grain: 26 });
  return finish(c);
}

export function concrete(seed = 9) {
  const rnd = seeded(seed), S = 1024;
  const [c, ctx] = canvas(S, S);
  ctx.fillStyle = "#8d8f88";
  ctx.fillRect(0, 0, S, S);
  for (let y = 0; y < S; y += 128) {
    const v = 128 + rnd() * 22;
    ctx.fillStyle = `rgb(${v},${v + 1},${v - 5})`;
    ctx.fillRect(0, y, S, 126);
  }
  ctx.fillStyle = "rgba(30,30,28,.35)";
  for (let x = 0; x < S; x += 256) ctx.fillRect(x, 0, 3, S);
  weather(ctx, S, S, rnd, { stains: 260, grain: 20 });
  return finish(c);
}

/** Weathered planks for the boat, running along v. */
export function planks(seed = 2, base: [number, number, number] = [112, 74, 44]) {
  const rnd = seeded(seed), W = 512, H = 1024;
  const [c, ctx] = canvas(W, H);
  const [b, bump] = canvas(W, H);
  const n = 6, w = W / n;
  for (let i = 0; i < n; i++) {
    const d = (rnd() - 0.5) * 30;
    ctx.fillStyle = `rgb(${base[0] + d},${base[1] + d * 0.8},${base[2] + d * 0.6})`;
    ctx.fillRect(i * w, 0, w, H);
    bump.fillStyle = `rgb(${150 + d},${150 + d},${150 + d})`;
    bump.fillRect(i * w, 0, w, H);
    for (let g = 0; g < 46; g++) {
      const x = i * w + rnd() * w, a = rnd() * 0.32;
      const sway = 4 + rnd() * 10, phase = rnd() * 6;
      for (const [k, col] of [[ctx, `rgba(${rnd() > 0.4 ? "30,16,6" : "214,164,110"},${a})`], [bump, `rgba(40,40,40,${a})`]] as const) {
        k.strokeStyle = col;
        k.lineWidth = 0.6 + rnd() * 1.6;
        k.beginPath();
        for (let y = 0; y <= H; y += 32) k.lineTo(Math.max(i * w + 1, Math.min((i + 1) * w - 1, x + Math.sin(y / 170 + phase) * sway)), y);
        k.stroke();
      }
    }
    for (const k of [ctx, bump]) {
      k.fillStyle = k === ctx ? "rgba(12,7,3,.9)" : "#101010";
      k.fillRect(i * w - 2, 0, 4, H);
      for (let y = 90; y < H; y += 300) for (const dx of [14, w - 14]) {
        k.beginPath();
        k.arc(i * w + dx, y + (i % 2) * 120, 4, 0, 7);
        k.fill();
      }
    }
  }
  weather(ctx, W, H, rnd, { stains: 40, grain: 16 });
  return { map: finish(c), bumpMap: finish(b, false) };
}

/** Lit windows for modern buildings: small cool and warm rectangles. */
export function offices(seed: number, lit: number, cols = 16, rows = 16) {
  const rnd = seeded(seed), S = 512;
  const [c, ctx] = canvas(S, S);
  const [e, glow] = canvas(S, S);
  ctx.fillStyle = "#3a3d3a";
  ctx.fillRect(0, 0, S, S);
  glow.fillStyle = "#000";
  glow.fillRect(0, 0, S, S);
  const w = S / cols, h = S / rows;
  for (let y = 0; y < rows; y++)
    for (let x = 0; x < cols; x++) {
      ctx.fillStyle = "#121513";
      ctx.fillRect(x * w + 5, y * h + 7, w - 10, h - 14);
      if (rnd() < lit) {
        const v = 0.45 + rnd() * 0.55;
        glow.fillStyle = rnd() > 0.2 ? `rgb(${255 * v},${190 * v},${104 * v})` : `rgb(${225 * v},${240 * v},${220 * v})`;
        glow.fillRect(x * w + 5, y * h + 7, w - 10, h - 14);
      }
    }
  weather(ctx, S, S, rnd, { stains: 60 });
  return { map: finish(c), emissiveMap: finish(e) };
}

/** Ribbed metal cladding with one strip of windows under the roof. 24 m wide, 12 m high. */
export function cladding(seed: number) {
  const rnd = seeded(seed), W = 1024, H = 512;
  const [c, ctx] = canvas(W, H);
  const [e, glow] = canvas(W, H);
  ctx.fillStyle = "#6d6a62";
  ctx.fillRect(0, 0, W, H);
  for (let x = 0; x < W; x += 8) { ctx.fillStyle = (x / 8) % 2 ? "rgba(0,0,0,.26)" : "rgba(255,255,255,.07)"; ctx.fillRect(x, 0, 5, H); }
  glow.fillStyle = "#000";
  glow.fillRect(0, 0, W, H);
  for (let x = 0; x < W; x += 256) { ctx.fillStyle = "rgba(0,0,0,.4)"; ctx.fillRect(x, 0, 5, H); }
  for (let i = 0; i < 32; i++) {
    const x = i * 32 + 4, on = rnd() > 0.3, v = 0.6 + rnd() * 0.4;
    ctx.fillStyle = "#151310";
    ctx.fillRect(x, 66, 24, 46);
    if (on) { glow.fillStyle = `rgb(${255 * v},${176 * v},${92 * v})`; glow.fillRect(x, 66, 24, 46); glow.fillStyle = "#000"; glow.fillRect(x, 88, 24, 3); glow.fillRect(x + 11, 66, 2, 46); }
  }
  weather(ctx, W, H, rnd, { stains: 200, grain: 16 });
  return { map: finish(c), emissiveMap: finish(e) };
}

/** Soft round light. `core` is how much of it is solid. */
export function glow(core = 0.08) {
  const S = 128;
  const [c, ctx] = canvas(S, S);
  const g = ctx.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(core, "rgba(255,255,255,.85)");
  g.addColorStop(core + 0.16, "rgba(255,255,255,.26)");
  g.addColorStop(0.55, "rgba(255,255,255,.06)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, S, S);
  return finish(c);
}

/** A puff of mist or smoke. */
export function puff(seed = 3) {
  const rnd = seeded(seed), S = 256;
  const [c, ctx] = canvas(S, S);
  for (let i = 0; i < 60; i++) {
    const a = rnd() * 6.28, d = rnd() * S * 0.24, r = S * (0.09 + rnd() * 0.17);
    const x = S / 2 + Math.cos(a) * d, y = S / 2 + Math.sin(a) * d * 0.7;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, "rgba(255,255,255,.12)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, S, S);
  }
  return finish(c);
}

/** Ripples for the river. Whole wave counts per side, so the tile repeats without a seam. */
export function ripples(size = 256) {
  const rnd = seeded(11);
  const waves = Array.from({ length: 46 }, () => {
    const k = 2 + Math.floor(Math.pow(rnd(), 1.7) * 26), a = rnd() * Math.PI * 2;
    return { x: Math.round(Math.cos(a) * k), y: Math.round(Math.sin(a) * k), phase: rnd() * 6.28, amp: 1 / Math.pow(k, 1.15) };
  });
  const data = new Uint8Array(size * size * 4);
  for (let j = 0; j < size; j++)
    for (let i = 0; i < size; i++) {
      let dx = 0, dy = 0;
      for (const w of waves) {
        const s = Math.cos(((w.x * i + w.y * j) / size) * Math.PI * 2 + w.phase) * w.amp;
        dx += s * w.x;
        dy += s * w.y;
      }
      dx *= 0.16;
      dy *= 0.16;
      const l = Math.hypot(dx, dy, 1), o = (j * size + i) * 4;
      data[o] = (-dx / l) * 127 + 128;
      data[o + 1] = (-dy / l) * 127 + 128;
      data[o + 2] = (1 / l) * 127 + 128;
      data[o + 3] = 255;
    }
  const t = new DataTexture(data, size, size, RGBAFormat);
  t.wrapS = t.wrapT = RepeatWrapping;
  t.magFilter = LinearFilter;
  t.minFilter = LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 8;
  t.needsUpdate = true;
  return t;
}
