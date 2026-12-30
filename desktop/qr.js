// Zero-dependency ISO/IEC 18004 QR Code generator (Byte mode, ECC Level M, Versions 1-10) + SVG renderer.
// Runs 100% locally without calling any external QR API.
'use strict';

// Version 1..10 tables for ECC Level M: [totalDataCodewords, ecPerBlock, [[numBlocks, dataPerBlock], ...]]
const VERSION_M = [
  null,
  { data: 16, ec: 10, blocks: [[1, 16]], align: [] },
  { data: 28, ec: 16, blocks: [[1, 28]], align: [6, 18] },
  { data: 44, ec: 26, blocks: [[1, 44]], align: [6, 22] },
  { data: 64, ec: 18, blocks: [[2, 32]], align: [6, 26] },
  { data: 86, ec: 24, blocks: [[2, 43]], align: [6, 30] },
  { data: 108, ec: 16, blocks: [[4, 27]], align: [6, 34] },
  { data: 124, ec: 18, blocks: [[4, 31]], align: [6, 22, 38] },
  { data: 154, ec: 22, blocks: [[2, 38], [2, 39]], align: [6, 24, 42] },
  { data: 182, ec: 22, blocks: [[3, 36], [2, 37]], align: [6, 26, 46] },
  { data: 216, ec: 26, blocks: [[4, 43], [1, 44]], align: [6, 28, 50] }
];

// GF(256) with primitive polynomial x^8 + x^4 + x^3 + x^2 + 1 (0x11d)
const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);
(function initGf() {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) GF_EXP[i] = GF_EXP[i - 255];
})();

function gfMul(a, b) {
  return a === 0 || b === 0 ? 0 : GF_EXP[GF_LOG[a] + GF_LOG[b]];
}

function rsGenerator(degree) {
  let poly = [1];
  for (let i = 0; i < degree; i++) {
    const next = new Array(poly.length + 1).fill(0);
    const factor = GF_EXP[i];
    for (let j = 0; j < poly.length; j++) {
      next[j] ^= poly[j];
      next[j + 1] ^= gfMul(poly[j], factor);
    }
    poly = next;
  }
  return poly;
}

function rsRemainder(data, ecCount) {
  const gen = rsGenerator(ecCount);
  const rem = new Uint8Array(ecCount);
  for (const byte of data) {
    const factor = byte ^ rem[0];
    for (let i = 0; i < ecCount - 1; i++) {
      rem[i] = rem[i + 1] ^ gfMul(gen[i + 1], factor);
    }
    rem[ecCount - 1] = gfMul(gen[ecCount], factor);
  }
  return Array.from(rem);
}

function chooseVersion(byteLen) {
  for (let v = 1; v <= 10; v++) {
    const countBits = v <= 9 ? 8 : 16;
    const totalBits = 4 + countBits + byteLen * 8;
    if (Math.ceil(totalBits / 8) <= VERSION_M[v].data) return v;
  }
  throw new Error('QR payload exceeds version 10 capacity (' + byteLen + ' bytes)');
}

function buildCodewords(bytes, version) {
  const spec = VERSION_M[version];
  const bits = [];
  const pushBits = (val, len) => {
    for (let i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1);
  };

  // Mode 0100 (Byte), length indicator, payload bytes
  pushBits(0b0100, 4);
  pushBits(bytes.length, version <= 9 ? 8 : 16);
  for (const b of bytes) pushBits(b, 8);

  const capBits = spec.data * 8;
  const term = Math.min(4, capBits - bits.length);
  pushBits(0, term);
  while (bits.length % 8 !== 0) bits.push(0);

  const data = [];
  for (let i = 0; i < bits.length; i += 8) {
    let byte = 0;
    for (let j = 0; j < 8; j++) byte = (byte << 1) | bits[i + j];
    data.push(byte);
  }
  const padBytes = [0xec, 0x11];
  let padIdx = 0;
  while (data.length < spec.data) data.push(padBytes[padIdx++ & 1]);

  // Split into RS blocks and interleave
  const dataBlocks = [];
  const ecBlocks = [];
  let pos = 0;
  for (const [count, size] of spec.blocks) {
    for (let i = 0; i < count; i++) {
      const slice = data.slice(pos, pos + size);
      pos += size;
      dataBlocks.push(slice);
      ecBlocks.push(rsRemainder(slice, spec.ec));
    }
  }

  const maxDataLen = Math.max(...dataBlocks.map(b => b.length));
  const out = [];
  for (let i = 0; i < maxDataLen; i++) {
    for (const blk of dataBlocks) if (i < blk.length) out.push(blk[i]);
  }
  for (let i = 0; i < spec.ec; i++) {
    for (const blk of ecBlocks) out.push(blk[i]);
  }
  return out;
}

function formatBits(mask) {
  // ECC Level M = 00 (2 bits) + mask (3 bits)
  const data = (0b00 << 3) | (mask & 7);
  let rem = data << 10;
  for (let i = 14; i >= 10; i--) {
    if ((rem >>> i) & 1) rem ^= 0x537 << (i - 10);
  }
  return ((data << 10) | rem) ^ 0x5412;
}

function versionBits(version) {
  let rem = version << 12;
  for (let i = 17; i >= 12; i--) {
    if ((rem >>> i) & 1) rem ^= 0x1f25 << (i - 12);
  }
  return (version << 12) | rem;
}

function maskBit(mask, r, c) {
  switch (mask) {
    case 0: return (r + c) % 2 === 0;
    case 1: return r % 2 === 0;
    case 2: return c % 3 === 0;
    case 3: return (r + c) % 3 === 0;
    case 4: return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
    case 5: return ((r * c) % 2) + ((r * c) % 3) === 0;
    case 6: return (((r * c) % 2) + ((r * c) % 3)) % 2 === 0;
    case 7: return (((r + c) % 2) + ((r * c) % 3)) % 2 === 0;
    default: return false;
  }
}

function buildBaseMatrix(version) {
  const size = version * 4 + 17;
  const grid = Array.from({ length: size }, () => new Uint8Array(size));
  const func = Array.from({ length: size }, () => new Uint8Array(size));

  const setFunc = (r, c, dark) => {
    if (r < 0 || c < 0 || r >= size || c >= size) return;
    grid[r][c] = dark ? 1 : 0;
    func[r][c] = 1;
  };

  // Finder patterns + 1-module white separator
  const drawFinder = (r0, c0) => {
    for (let dr = -1; dr <= 7; dr++) {
      for (let dc = -1; dc <= 7; dc++) {
        const r = r0 + dr;
        const c = c0 + dc;
        if (r < 0 || c < 0 || r >= size || c >= size) continue;
        const inOuter = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
        const dark = inOuter && (
          dr === 0 || dr === 6 || dc === 0 || dc === 6 ||
          (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4)
        );
        setFunc(r, c, dark);
      }
    }
  };
  drawFinder(0, 0);
  drawFinder(0, size - 7);
  drawFinder(size - 7, 0);

  // Alignment patterns
  const centers = VERSION_M[version].align;
  for (const r of centers) {
    for (const c of centers) {
      if (func[r][c]) continue; // Skip finder overlaps
      for (let dr = -2; dr <= 2; dr++) {
        for (let dc = -2; dc <= 2; dc++) {
          const dark = Math.max(Math.abs(dr), Math.abs(dc)) !== 1;
          setFunc(r + dr, c + dc, dark);
        }
      }
    }
  }

  // Timing patterns
  for (let i = 8; i < size - 8; i++) {
    if (!func[6][i]) setFunc(6, i, i % 2 === 0);
    if (!func[i][6]) setFunc(i, 6, i % 2 === 0);
  }

  // Reserve format info areas + fixed dark module
  for (let i = 0; i <= 8; i++) {
    if (!func[8][i]) setFunc(8, i, false);
    if (!func[i][8]) setFunc(i, 8, false);
  }
  for (let i = size - 8; i < size; i++) {
    setFunc(8, i, false);
    setFunc(i, 8, false);
  }
  setFunc(size - 8, 8, true);

  // Version info areas (version >= 7)
  if (version >= 7) {
    const bits = versionBits(version);
    for (let i = 0; i < 18; i++) {
      const dark = ((bits >>> i) & 1) === 1;
      const a = Math.floor(i / 3);
      const b = size - 11 + (i % 3);
      setFunc(a, b, dark);
      setFunc(b, a, dark);
    }
  }

  return { size, grid, func };
}

function applyFormat(grid, size, mask) {
  const bits = formatBits(mask);
  const bit = i => ((bits >>> i) & 1);
  // Copy 1 (around top-left finder)
  for (let i = 0; i <= 5; i++) grid[8][i] = bit(14 - i);
  grid[8][7] = bit(8);
  grid[8][8] = bit(7);
  grid[7][8] = bit(6);
  for (let i = 0; i <= 5; i++) grid[5 - i][8] = bit(5 - i);
  // Copy 2 (top-right and bottom-left)
  for (let i = 0; i < 8; i++) grid[8][size - 1 - i] = bit(i);
  for (let i = 0; i < 7; i++) grid[size - 7 + i][8] = bit(14 - i);
}

function placeData(grid, func, size, codewords) {
  let bitIdx = 0;
  const totalBits = codewords.length * 8;
  let up = true;
  for (let col = size - 1; col >= 1; col -= 2) {
    if (col === 6) col--; // Skip vertical timing pattern
    for (let step = 0; step < size; step++) {
      const row = up ? size - 1 - step : step;
      for (let dc = 0; dc < 2; dc++) {
        const c = col - dc;
        if (func[row][c]) continue;
        let dark = 0;
        if (bitIdx < totalBits) {
          dark = (codewords[bitIdx >>> 3] >>> (7 - (bitIdx & 7))) & 1;
          bitIdx++;
        }
        grid[row][c] = dark;
      }
    }
    up = !up;
  }
}

function penaltyScore(grid, size) {
  let score = 0;
  // Rule 1: runs of 5+ same color in rows and cols
  for (let r = 0; r < size; r++) {
    let runR = 1, runC = 1;
    for (let i = 1; i < size; i++) {
      if (grid[r][i] === grid[r][i - 1]) runR++;
      else { if (runR >= 5) score += 3 + (runR - 5); runR = 1; }
      if (grid[i][r] === grid[i - 1][r]) runC++;
      else { if (runC >= 5) score += 3 + (runC - 5); runC = 1; }
    }
    if (runR >= 5) score += 3 + (runR - 5);
    if (runC >= 5) score += 3 + (runC - 5);
  }
  // Rule 2: 2x2 blocks
  for (let r = 0; r < size - 1; r++) {
    for (let c = 0; c < size - 1; c++) {
      const v = grid[r][c];
      if (v === grid[r][c + 1] && v === grid[r + 1][c] && v === grid[r + 1][c + 1]) score += 3;
    }
  }
  // Rule 3: finder-like 1:1:3:1:1 patterns
  const matchFinder = (arr, i) => {
    const a = arr[i], b = arr[i + 1], c = arr[i + 2], d = arr[i + 3], e = arr[i + 4], f = arr[i + 5], g = arr[i + 6];
    if (!(a === 1 && b === 0 && c === 1 && d === 1 && e === 1 && f === 0 && g === 1)) return false;
    const leftWhite = i >= 4 && arr[i - 1] === 0 && arr[i - 2] === 0 && arr[i - 3] === 0 && arr[i - 4] === 0;
    const rightWhite = i + 10 < size && arr[i + 7] === 0 && arr[i + 8] === 0 && arr[i + 9] === 0 && arr[i + 10] === 0;
    return leftWhite || rightWhite;
  };
  for (let r = 0; r < size; r++) {
    const colArr = new Uint8Array(size);
    for (let k = 0; k < size; k++) colArr[k] = grid[k][r];
    for (let i = 0; i <= size - 7; i++) {
      if (matchFinder(grid[r], i)) score += 40;
      if (matchFinder(colArr, i)) score += 40;
    }
  }
  // Rule 4: dark ratio balance
  let dark = 0;
  for (let r = 0; r < size; r++) for (let c = 0; c < size; c++) dark += grid[r][c];
  const pct = (dark * 100) / (size * size);
  score += Math.floor(Math.abs(pct - 50) / 5) * 10;
  return score;
}

function encodeQrMatrix(text) {
  const bytes = Array.from(Buffer.from(String(text || ''), 'utf8'));
  const version = chooseVersion(bytes.length);
  const codewords = buildCodewords(bytes, version);
  const base = buildBaseMatrix(version);
  placeData(base.grid, base.func, base.size, codewords);

  let bestGrid = null;
  let bestScore = Infinity;
  let bestMask = 0;
  for (let mask = 0; mask < 8; mask++) {
    const candidate = base.grid.map(row => new Uint8Array(row));
    for (let r = 0; r < base.size; r++) {
      for (let c = 0; c < base.size; c++) {
        if (!base.func[r][c] && maskBit(mask, r, c)) candidate[r][c] ^= 1;
      }
    }
    applyFormat(candidate, base.size, mask);
    const s = penaltyScore(candidate, base.size);
    if (s < bestScore) {
      bestScore = s;
      bestGrid = candidate;
      bestMask = mask;
    }
  }
  return { version, size: base.size, mask: bestMask, modules: bestGrid };
}

function renderQrSvg(text, opts) {
  const options = opts || {};
  const quiet = options.quiet === undefined ? 4 : Number(options.quiet);
  const fg = options.fg || '#1B2559';
  const bg = options.bg || '#FFFFFF';
  const label = options.label || 'QR Code';
  const qr = encodeQrMatrix(text);
  const total = qr.size + quiet * 2;
  const parts = [];
  for (let r = 0; r < qr.size; r++) {
    for (let c = 0; c < qr.size; c++) {
      if (qr.modules[r][c]) {
        parts.push(`M${c + quiet},${r + quiet}h1v1h-1z`);
      }
    }
  }
  const safeLabel = String(label).replace(/[&<>"']/g, '');
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" shape-rendering="crispEdges" role="img" aria-label="${safeLabel}">` +
    `<rect width="${total}" height="${total}" fill="${bg}"/>` +
    `<path d="${parts.join('')}" fill="${fg}"/>` +
    `</svg>`
  );
}

module.exports = {
  encodeQrMatrix,
  renderQrSvg
};
