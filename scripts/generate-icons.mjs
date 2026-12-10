// Generates the site's PNG icons (icon-192.png, icon-512.png, apple-touch-icon.png)
// as raw PNG bytes, using only Node's built-in `zlib` and `fs` modules. No image
// libraries, no rasterisers, no third-party services.
//
// Mark: a full-bleed square filled with a diagonal gradient from
// --color-primary (#3b82f6) to --color-accent (#06b6d4), with a white "M"
// monogram drawn as a thick rounded polyline on top. See
// public/favicon.svg for the same mark expressed as an SVG <path>.
//
// NOTE on corner treatment — the PNGs and the SVG intentionally differ:
// these PNG rasters are full-bleed opaque squares with NO rounded-rect mask.
// `apple-touch-icon.png` is composited by iOS onto its own background and
// renders transparent pixels as black, and `icon-192.png` / `icon-512.png`
// are declared `"purpose": "maskable any"` in manifest.json, meaning the OS
// applies its own mask shape (circle, squircle, rounded square, ...) — a
// pre-rounded, pre-masked raster would get double-rounded or show gaps.
// `public/favicon.svg`, by contrast, keeps a rounded `<rect>` because it is
// rendered as-is in a browser tab and is never used as a maskable manifest
// icon. Do not "fix" the PNGs to match the SVG's rounded corners, or vice
// versa — both are correct for their own consumer.
//
// Run with: node scripts/generate-icons.mjs

import { deflateSync } from "node:zlib";
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.resolve(__dirname, "..", "public");

// ---------------------------------------------------------------------------
// CRC-32 (PNG chunk checksums)
// ---------------------------------------------------------------------------

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

// ---------------------------------------------------------------------------
// Minimal PNG encoder (8-bit RGBA, colour type 6, no interlacing)
// ---------------------------------------------------------------------------

const PNG_SIGNATURE = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

function chunk(type, data) {
  const typeBuf = Buffer.from(type, "ascii");
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

/**
 * @param {number} width
 * @param {number} height
 * @param {Uint8ClampedArray} rgba - width*height*4 bytes, row-major, RGBA
 */
function encodePNG(width, height, rgba) {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // colour type: truecolour with alpha (RGBA)
  ihdr[10] = 0; // compression
  ihdr[11] = 0; // filter
  ihdr[12] = 0; // interlace

  // Raw scanlines, each prefixed with filter type byte 0 (None).
  const stride = width * 4;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y++) {
    const rowStart = y * (stride + 1);
    raw[rowStart] = 0; // filter type 0
    const srcStart = y * stride;
    raw.set(rgba.subarray(srcStart, srcStart + stride), rowStart + 1);
  }

  const idatData = deflateSync(raw);

  return Buffer.concat([
    PNG_SIGNATURE,
    chunk("IHDR", ihdr),
    chunk("IDAT", idatData),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

// ---------------------------------------------------------------------------
// Geometry: diagonal gradient fill, "M" monogram stroke
// ---------------------------------------------------------------------------

const COLOR_PRIMARY = [0x3b, 0x82, 0xf6]; // #3b82f6
const COLOR_ACCENT = [0x06, 0xb6, 0xd4]; // #06b6d4

// Corner radius, as a fraction of canvas size `n`. No longer used to mask the
// PNG rasters (see NOTE above — they are full-bleed opaque squares), but kept
// here as the single source of truth for the matching rounded-rect radius in
// public/favicon.svg (`rx="14.08"` = 0.22 * 64).
const CORNER_RADIUS_RATIO = 0.22;

// "M" stroke width, as a fraction of canvas size `n`.
const STROKE_WIDTH_RATIO = 0.1;

// Normalised points of the "M" polyline (see task brief geometry).
const MARK_POINTS = [
  [0.24, 0.7],
  [0.24, 0.3],
  [0.5, 0.56],
  [0.76, 0.3],
  [0.76, 0.7],
];

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function mixColor(t) {
  const clamped = Math.max(0, Math.min(1, t));
  return [
    lerp(COLOR_PRIMARY[0], COLOR_ACCENT[0], clamped),
    lerp(COLOR_PRIMARY[1], COLOR_ACCENT[1], clamped),
    lerp(COLOR_PRIMARY[2], COLOR_ACCENT[2], clamped),
  ];
}

// Squared distance from point (px, py) to the segment (ax,ay)-(bx,by).
function distToSegmentSquared(px, py, ax, ay, bx, by) {
  const dx = bx - ax;
  const dy = by - ay;
  const lenSq = dx * dx + dy * dy;
  let t = lenSq === 0 ? 0 : ((px - ax) * dx + (py - ay) * dy) / lenSq;
  t = Math.max(0, Math.min(1, t));
  const nx = ax + t * dx;
  const ny = ay + t * dy;
  const ddx = px - nx;
  const ddy = py - ny;
  return ddx * ddx + ddy * ddy;
}

function renderIcon(n) {
  const rgba = new Uint8ClampedArray(n * n * 4);
  const strokeHalf = (STROKE_WIDTH_RATIO * n) / 2;
  const strokeHalfSq = strokeHalf * strokeHalf;

  // Convert normalised mark points to pixel space for this canvas size.
  const segments = [];
  for (let i = 0; i < MARK_POINTS.length - 1; i++) {
    const [ax, ay] = MARK_POINTS[i];
    const [bx, by] = MARK_POINTS[i + 1];
    segments.push([ax * n, ay * n, bx * n, by * n]);
  }

  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const idx = (y * n + x) * 4;
      // Sample at pixel centre for a slightly cleaner edge.
      const px = x + 0.5;
      const py = y + 0.5;

      // Full-bleed square: every pixel is opaque, no rounded-rect mask (see
      // the NOTE at the top of this file for why).
      // Diagonal gradient: project onto the (1,1) direction, normalised to [0,1].
      const t = (px / n + py / n) / 2;
      let [r, g, b] = mixColor(t);

      // White "M" stroke: distance to nearest of the four segments.
      let minDistSq = Infinity;
      for (const [ax, ay, bx, by] of segments) {
        const d = distToSegmentSquared(px, py, ax, ay, bx, by);
        if (d < minDistSq) minDistSq = d;
      }
      if (minDistSq <= strokeHalfSq) {
        r = 255;
        g = 255;
        b = 255;
      }

      rgba[idx] = r;
      rgba[idx + 1] = g;
      rgba[idx + 2] = b;
      rgba[idx + 3] = 255; // fully opaque everywhere
    }
  }

  return rgba;
}

function generate(size, filename) {
  const rgba = renderIcon(size);
  const png = encodePNG(size, size, rgba);
  const outPath = path.join(PUBLIC_DIR, filename);
  writeFileSync(outPath, png);
  console.log(`Wrote ${filename} (${size}x${size}, ${png.length} bytes)`);
}

generate(192, "icon-192.png");
generate(512, "icon-512.png");
generate(180, "apple-touch-icon.png");
