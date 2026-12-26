// Avatar motion kit. Track coordinates, the two interlaced transitions and
// the four-point glint are tuned to the three supplied avatar frames.
import shades from "@/assets/avatar/shades.webp";
import slip from "@/assets/avatar/slip.webp";
import silly from "@/assets/avatar/silly.webp";

type Context = CanvasRenderingContext2D;
const N = 1254;
const clamp = (t: number) => Math.min(1, Math.max(0, t));
const mod = (v: number, n: number) => ((v % n) + n) % n;

function sheet(width: number, height = width) {
  const c = document.createElement("canvas");
  c.width = width;
  c.height = height;
  return c;
}

function thumbnail(source: HTMLCanvasElement) {
  const scaled = sheet(320);
  const context = scaled.getContext("2d")!;
  context.imageSmoothingQuality = "high";
  context.drawImage(source, 0, 0, scaled.width, scaled.height);
  return scaled;
}

// Coordinates on the supplied second illustration. Columns are left, top, right,
// bottom, velocity, edge slope, end of the left lane, start of the right lane,
// and optional sprite type. The middle of each split lane is never drawn over.
type Track = [
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  ("start" | "end" | "dark" | "ear")?,
];
const tracks: Track[] = [
  [209, 121, 427, 137, 282, 0, N, N],
  [317, 155, 508, 173, 414, -0.46, 543, 763],
  [774, 204, 1021, 225, 327, 0.18, 508, 728],
  [25, 257, 298, 270, 520, 0, 444, 846],
  [990, 260, 1167, 278, -218, 0, 364, 901, "dark"],
  [1053, 284, 1254, 297, 318, 0, 377, 911, "end"],
  [139, 286, 331, 310, -292, -0.8, 312, 950, "dark"],
  [267, 333, 399, 345, 188, -0.45, 434, 887],
  [0, 345, 122, 360, 387, 0, 388, 888, "start"],
  [199, 362, 338, 382, 302, -0.29, 412, 886],
  [1051, 389, 1254, 412, -194, 0, 310, 966, "dark"],
  [226, 475, 301, 498, 252, 0.15, 346, 932],
  [184, 520, 356, 533, 422, 0.2, 371, 903],
  [882, 568, 1179, 590, 390, -0.55, 368, 885],
  [262, 569, 354, 608, 243, 0.42, 354, 922],
  [7, 590, 157, 604, -212, 0, 334, 935],
  [0, 621, 224, 653, 454, 0, 341, 953],
  [939, 692, 1254, 705, 521, 0, 317, 943, "end"],
  [222, 721, 343, 740, 251, 0.5, 327, 952, "ear"],
  [0, 759, 226, 777, -255, 0, 351, 893, "dark"],
  [963, 759, 1220, 777, 271, 0, 361, 932],
  [29, 792, 353, 810, 330, 0, 408, 923],
  [145, 874, 398, 896, 365, -0.66, 468, 904],
  [915, 872, 1254, 896, 532, 0.6, 449, 877, "end"],
  [286, 916, 426, 938, 259, -0.5, 467, 832],
  [916, 999, 1254, 1021, 413, 0.91, 495, 825, "end"],
  [1016, 1051, 1254, 1066, -241, 0.43, 434, 945, "dark"],
  [119, 1083, 450, 1102, 327, -0.71, 501, 849],
  [783, 1137, 1012, 1162, 249, 0, 421, 783],
  [147, 1193, 404, 1207, 472, -0.41, 431, 837],
];

// Extract the original streaks into a small alpha atlas once. Reconstruct only
// the narrow tracks underneath them using the neighbouring sloped scanlines.
function layers(image: HTMLImageElement) {
  const base = sheet(N),
    b = base.getContext("2d", { willReadFrequently: true })!;
  b.drawImage(image, 0, 0, N, N);
  const pixels = b.getImageData(0, 0, N, N),
    raw = pixels.data;
  const atlas = sheet(
    350,
    tracks.reduce((n, v) => n + v[3] - v[1] + 4, 0),
  );
  const a = atlas.getContext("2d")!,
    pixelsA = a.createImageData(atlas.width, atlas.height);
  const dst = pixelsA.data,
    rgb = raw.slice();
  let row = 2;
  const sprites = tracks.map(([x0, y0, x1, y1, speed, slope, L, R, kind], id) => {
    const w = x1 - x0,
      h = y1 - y0;
    for (let y = y0; y < y1; y++) {
      const t = (y - y0 + 1) / (h + 1);
      const d0 = Math.round((y0 - 1 - y) * slope),
        d1 = Math.round((y1 - y) * slope);
      for (let x = x0; x < x1; x++) {
        if (kind === "ear" && x >= 326 + 0.5 * (y - 721)) continue;
        const offset = 4 * (y * N + x),
          target = 4 * ((row + y - y0) * atlas.width + x - x0);
        const top = 4 * ((y0 - 1) * N + Math.max(0, Math.min(N - 1, x + d0)));
        const bottom = 4 * (y1 * N + Math.max(0, Math.min(N - 1, x + d1)));
        for (let k = 0; k < 3; k++) raw[offset + k] = rgb[top + k] * (1 - t) + rgb[bottom + k] * t;
        const r = rgb[offset],
          g = rgb[offset + 1],
          blue = rgb[offset + 2];
        const dark = kind === "dark";
        let m = dark
          ? clamp((raw[offset + 2] - blue - 5) / 151)
          : clamp(
              (Math.max(r - raw[offset], g - raw[offset + 1], (raw[offset + 2] - blue) * 0.83) - 8) / 160,
            );
        const edge = Math.min(x - x0, x1 - 1 - x);
        m *= clamp(edge / (kind === "end" || kind === "start" || kind === "ear" ? 20 : 7));
        if (!m) continue;
        for (let k = 0; k < 3; k++) {
          dst[target + k] = rgb[offset + k] + (1 - m) * (rgb[offset + k] - raw[offset + k]) * 0.65;
        }
        dst[target + 3] = Math.round(255 * m);
      }
    }
    const sprite = { x0, y0, w, h, speed, L, R, row, id };
    row += h + 4;
    return sprite;
  });
  b.putImageData(pixels, 0, 0);
  a.putImageData(pixelsA, 0, 0);
  // Feather the ends of the lanes over the hair and hoodie. Keep the
  // pixels inside the face identical throughout the hover.
  const cover = sheet(N),
    k = cover.getContext("2d")!;
  for (const { L, R, y0, h } of sprites) {
    if (L === N) continue;
    const fade = 65,
      left = L - fade,
      right = R + fade;
    const gradient = k.createLinearGradient(left, 0, right, 0);
    gradient.addColorStop(0, "transparent");
    gradient.addColorStop(fade / (right - left), "black");
    gradient.addColorStop(1 - fade / (right - left), "black");
    gradient.addColorStop(1, "transparent");
    k.fillStyle = gradient;
    k.fillRect(left, y0 - 4, right - left, h + 8);
  }
  k.globalCompositeOperation = "source-in";
  k.drawImage(base, 0, 0);
  // Only the source analysis needs all 1254 pixels. Keep the two full-frame
  // textures small for the 22–84 px slots and share them across instances.
  return { base: thumbnail(base), atlas, sprites, cover: thumbnail(cover) };
}

// The phase is measured in seconds. Each streak wraps at the frame edge
// and can disappear behind the portrait without covering the eyes or mouth.
function moving(ctx: Context, size: number, seconds: number, prepared: ReturnType<typeof layers>) {
  const { base, atlas, sprites } = prepared;
  const scale = size / N;
  ctx.drawImage(base, 0, 0, size, size);
  ctx.save();
  ctx.scale(scale, scale);
  for (const { x0, y0, w, h, speed, L, R, row, id } of sprites) {
    const phi = 2.71 * id;
    const drift = seconds * speed + 18 * (Math.sin(seconds * 3.5 + phi) - Math.sin(phi));
    const stretch = 1 + 0.095 * (Math.sin(3 * seconds + phi) - Math.sin(phi));
    const span = w * stretch;
    const x = mod(x0 + drift + (w - span) * 0.5, N);
    // Preserve the brightest fine details at favicon-sized resolutions.
    const height = Math.max(h, 1.2 / scale);
    const y = y0 + (h - height) * 0.5;
    function segment(start: number, end: number, at: number) {
      const v = Math.max(start, at),
        u = Math.min(end, at + span);
      if (u <= v) return;
      ctx.drawImage(atlas, (v - at) / stretch, row, (u - v) / stretch, h, v, y, u - v, height);
    }
    segment(0, L, x);
    if (R < N) segment(R, N, x);
    if (x + span > N) segment(0, L, x - N);
  }
  ctx.restore();
  ctx.drawImage(prepared.cover, 0, 0, size, size);
}

// A brief interlaced reveal. The glasses give way first, then the hoodie.
function tear(
  ctx: Context,
  n: number,
  from: HTMLImageElement,
  to: HTMLImageElement | HTMLCanvasElement,
  unit: number,
  step: number,
  buffer: HTMLCanvasElement,
  power: number,
) {
  const f = buffer.getContext("2d")!;
  let state = 3929 + step * 173;
  const rand = () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
  const wave = Math.sin(Math.PI * unit) * power;
  f.fillStyle = unit < 0.5 ? "#2238be" : "#1426bf";
  f.fillRect(0, 0, n, n);
  let y = 0;
  while (y < n) {
    const h = Math.min(n - y, Math.max(1, Math.round(n * (0.004 + rand() ** 2 * 0.071))));
    const distance = Math.abs((y + h * 0.5) / n - 0.465);
    const boundary = 0.07 + distance * 1.11 + rand() * 0.32;
    const source = unit >= boundary ? to : from;
    const offset = Math.round(n * wave * (rand() - 0.5) * (rand() < 0.24 ? 0.214 : 0.045));
    f.drawImage(source, 0, (y / n) * source.height, source.width, (h / n) * source.height, offset, y, n, h);
    y += h;
  }
  const d = Math.round(n * wave * 0.014);
  ctx.drawImage(buffer, d, 0);
  if (d > 0) {
    ctx.drawImage(buffer, 0, 0, d, n, 0, 0, d, n);
    ctx.globalCompositeOperation = "multiply";
    ctx.fillStyle = "#00ffff";
    ctx.fillRect(0, 0, n, n);
    f.globalCompositeOperation = "multiply";
    f.fillStyle = "#ff0000";
    f.fillRect(0, 0, n, n);
    f.globalCompositeOperation = "source-over";
    ctx.globalCompositeOperation = "lighter";
    ctx.drawImage(buffer, -d, 0);
    ctx.drawImage(buffer, n - d, 0, d, n, n - d, 0, d, n);
    ctx.globalCompositeOperation = "source-over";
  }
}
function gleam(ctx: Context, n: number, u: number) {
  const k = Math.sin(Math.PI * u);
  ctx.save();
  ctx.translate(0.651 * n, 0.561 * n);
  ctx.scale((n / N) * k, (n / N) * k);
  ctx.rotate(0.17 * u);
  ctx.fillStyle = "#fffde4";
  ctx.beginPath();
  ctx.moveTo(0, -41);
  for (let i = 0; i < 4; i++) {
    ctx.quadraticCurveTo(3, -4, 41, 0);
    ctx.rotate(Math.PI / 2);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}
async function loadFrames() {
  return Promise.all(
    [shades, slip, silly].map(async ({ src }) => {
      const image = new Image();
      image.src = src;
      await image.decode();
      return image;
    }),
  );
}

let sharedFrames: ReturnType<typeof loadFrames> | undefined;
let sharedLayers: ReturnType<typeof layers> | undefined;

export function attachAvatar(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  const buffer = sheet(1);
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let frames: HTMLImageElement[] | undefined;
  let departure: HTMLCanvasElement | null = null;
  let active = false,
    visible = false,
    disposed = false;
  let progress = 0,
    clock = 0,
    previous = 0,
    raf = 0;

  function paint(c: Context) {
    if (!frames) return;
    const n = canvas.width;
    const [cool, half, funny] = frames;
    const p = progress;
    if (p <= 0.72 || motion.matches) {
      departure = null;
      clock = 0;
    }
    if (motion.matches || p === 0) {
      c.drawImage(active && motion.matches ? funny : cool, 0, 0, n, n);
    } else if (p < 0.27) {
      tear(c, n, cool, half, p / 0.27, Math.floor(p * 29), buffer, 1);
    } else if (p < 0.72) {
      c.drawImage(half, 0, 0, n, n);
      gleam(c, n, (p - 0.27) / 0.45);
    } else if (p < 1) {
      tear(c, n, half, departure ?? funny, (p - 0.72) / 0.28, Math.floor(p * 28), buffer, 0.62);
    } else {
      sharedLayers ??= layers(funny);
      moving(c, n, clock, sharedLayers);
    }
  }

  const tick = (now: number) => {
    const dt = Math.max(0, Math.min(80, now - previous));
    previous = now;
    progress = clamp(progress + dt / (active ? 370 : -185));
    if (progress === 1) clock += dt / 1000;
    paint(ctx);
    raf = active || progress > 0 ? requestAnimationFrame(tick) : 0;
  };

  function update() {
    cancelAnimationFrame(raf);
    if (disposed || !frames || !visible || document.hidden) return;
    if (motion.matches) progress = Number(active);
    paint(ctx!);
    if (!motion.matches && (active || progress > 0)) {
      previous = performance.now();
      raf = requestAnimationFrame(tick);
    }
  }

  const resize = new ResizeObserver(() => {
    const size = Math.min(320, Math.max(96, Math.ceil(canvas.clientWidth * devicePixelRatio * 1.25)));
    if (canvas.width === size) return;
    canvas.width = canvas.height = buffer.width = buffer.height = size;
    ctx.imageSmoothingQuality = "high";
    update();
  });
  const viewport = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    update();
  });
  resize.observe(canvas);
  viewport.observe(canvas);
  motion.addEventListener("change", update);
  document.addEventListener("visibilitychange", update);
  sharedFrames ??= loadFrames();
  sharedFrames
    .then((images) => {
      if (disposed) return;
      frames = images;
      update();
    })
    .catch(() => {
      // The original images underneath remain usable without a transition.
      sharedFrames = undefined;
    });

  return {
    setActive(next: boolean) {
      if (active === next) return;
      if (!next && progress === 1 && !motion.matches) {
        departure = sheet(canvas.width);
        departure.getContext("2d")!.drawImage(canvas, 0, 0);
      }
      active = next;
      update();
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(raf);
      resize.disconnect();
      viewport.disconnect();
      motion.removeEventListener("change", update);
      document.removeEventListener("visibilitychange", update);
    },
  };
}
