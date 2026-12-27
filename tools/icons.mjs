// Custom minimalist Ireland pension relief bar-ladder + shield frame icon
// (#f5f3ec cream & #c9963b gold on #1f543e Irish pine).
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function number(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}

function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([number(data.length), input, number(crc32(input))]);
}

function inRoundedRect(x, y, left, top, right, bottom, r) {
  if (x < left || x > right || y < top || y > bottom) return false;
  const cx = x < left + r ? left + r : x > right - r ? right - r : x;
  const cy = y < top + r ? top + r : y > bottom - r ? bottom - r : y;
  const dx = x - cx;
  const dy = y - cy;
  return dx * dx + dy * dy <= r * r;
}

mkdirSync('icons', { recursive: true });
for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  const framePad = n * 0.17;
  const innerPad = n * 0.22;
  const barW = n * 0.10;
  const gap = n * 0.055;
  const startX = n * 0.25;
  const baseBottom = n * 0.76;

  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const px = x + 0.5;
      const py = y + 0.5;
      let color = 0x1f543e; // Irish pine background

      const outer = inRoundedRect(px, py, framePad, framePad, n - framePad, n - framePad, n * 0.09);
      const inner = inRoundedRect(px, py, innerPad, innerPad, n - innerPad, n - innerPad, n * 0.06);
      if (outer && !inner) color = 0xf5f3ec;

      // 3 ascending pension-cap bars (15% -> 25% -> 40%)
      const b1 = inRoundedRect(px, py, startX, baseBottom - n * 0.18, startX + barW, baseBottom, n * 0.02);
      const b2 = inRoundedRect(px, py, startX + barW + gap, baseBottom - n * 0.30, startX + 2 * barW + gap, baseBottom, n * 0.02);
      const b3 = inRoundedRect(px, py, startX + 2 * (barW + gap), baseBottom - n * 0.44, startX + 3 * barW + 2 * gap, baseBottom, n * 0.02);

      // Gold cap bar across the top
      const capLine = px >= n * 0.24 && px <= n * 0.76 && py >= n * 0.26 && py <= n * 0.305;

      if (capLine || b3) color = 0xc9963b;
      else if (b1 || b2) color = 0xf5f3ec;

      data.writeUIntBE(color, y * (n * 3 + 1) + 1 + x * 3, 3);
    }
  }
  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([number(n), number(n), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(data)),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-' + n + '.png', png);
}
