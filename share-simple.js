(function () {
  'use strict';

  var STYLE_ID = 'share-simple-styles';
  var MODAL_ID = 'share-simple-modal';
  var BANNER_ID = 'share-simple-after-create-banner';
  var REQUEST_TIMEOUT_MS = 10000;
  var shortLinkCache = new Map();
  var inFlightRequests = new Map();
  var lastFocusedBeforeModal = null;
  var modalRequestSeq = 0;

  // -------------------------------------------------------------------------
  // Offline ISO/IEC 18004 QR Code SVG Generator (Versions 1-9, EC Level M)
  // -------------------------------------------------------------------------
  var QR_SPEC_M = [
    null,
    [26, 10, 1, 16, 0, 0],
    [44, 16, 1, 28, 0, 0],
    [70, 26, 1, 44, 0, 0],
    [100, 18, 2, 32, 0, 0],
    [134, 24, 2, 43, 0, 0],
    [172, 16, 4, 27, 0, 0],
    [196, 18, 4, 31, 0, 0],
    [242, 22, 2, 38, 2, 39],
    [292, 22, 3, 36, 2, 37]
  ];
  var QR_ALIGN = [
    null,
    [],
    [6, 18],
    [6, 22],
    [6, 26],
    [6, 30],
    [6, 34],
    [6, 22, 38],
    [6, 24, 42],
    [6, 26, 46]
  ];
  var GF_EXP = new Uint8Array(512);
  var GF_LOG = new Uint8Array(256);
  (function initGaloisField() {
    var x = 1;
    for (var i = 0; i < 255; i++) {
      GF_EXP[i] = x;
      GF_EXP[i + 255] = x;
      GF_LOG[x] = i;
      x <<= 1;
      if (x & 0x100) x ^= 0x11d;
    }
  })();

  function gfMul(a, b) {
    if (a === 0 || b === 0) return 0;
    return GF_EXP[GF_LOG[a] + GF_LOG[b]];
  }

  function rsGeneratorPoly(ecLen) {
    var poly = [1];
    for (var i = 0; i < ecLen; i++) {
      var next = new Array(poly.length + 1).fill(0);
      var factor = GF_EXP[i];
      for (var j = 0; j < poly.length; j++) {
        next[j] ^= poly[j];
        next[j + 1] ^= gfMul(poly[j], factor);
      }
      poly = next;
    }
    return poly;
  }

  function rsRemainder(data, ecLen) {
    var gen = rsGeneratorPoly(ecLen);
    var buf = new Uint8Array(data.length + ecLen);
    buf.set(data, 0);
    for (var i = 0; i < data.length; i++) {
      var coef = buf[i];
      if (coef !== 0) {
        for (var j = 0; j < gen.length; j++) {
          buf[i + j] ^= gfMul(gen[j], coef);
        }
      }
    }
    return buf.slice(data.length);
  }

  function bchEncode(val, dataBits, poly, polyDegree) {
    var d = val << polyDegree;
    var rem = d;
    for (var i = dataBits + polyDegree - 1; i >= polyDegree; i--) {
      if ((rem >>> i) & 1) {
        rem ^= (poly << (i - polyDegree));
      }
    }
    return d | rem;
  }

  function encodeQrBytesUtf8(str) {
    if (typeof TextEncoder !== 'undefined') {
      return new TextEncoder().encode(str);
    }
    var utf8 = unescape(encodeURIComponent(str));
    var out = new Uint8Array(utf8.length);
    for (var i = 0; i < utf8.length; i++) out[i] = utf8.charCodeAt(i);
    return out;
  }

  function buildQrCodewords(bytes, spec) {
    var totalDataBytes = spec[2] * spec[3] + spec[4] * spec[5];
    var totalDataBits = totalDataBytes * 8;
    var bits = [];
    function pushBits(val, count) {
      for (var b = count - 1; b >= 0; b--) {
        bits.push((val >>> b) & 1);
      }
    }
    pushBits(4, 4); // Byte mode
    pushBits(bytes.length, 8); // 8-bit char count for Versions 1-9
    for (var i = 0; i < bytes.length; i++) pushBits(bytes[i], 8);
    var term = Math.min(4, totalDataBits - bits.length);
    for (var t = 0; t < term; t++) bits.push(0);
    while (bits.length % 8 !== 0) bits.push(0);
    var padToggle = 0;
    while (bits.length < totalDataBits) {
      pushBits(padToggle === 0 ? 0xec : 0x11, 8);
      padToggle ^= 1;
    }

    var dataBytes = new Uint8Array(totalDataBytes);
    for (var byteIdx = 0; byteIdx < totalDataBytes; byteIdx++) {
      var v = 0;
      for (var k = 0; k < 8; k++) v = (v << 1) | bits[byteIdx * 8 + k];
      dataBytes[byteIdx] = v;
    }

    var ecLen = spec[1];
    var dataBlocks = [];
    var ecBlocks = [];
    var offset = 0;
    for (var b1 = 0; b1 < spec[2]; b1++) {
      var blk1 = dataBytes.slice(offset, offset + spec[3]);
      offset += spec[3];
      dataBlocks.push(blk1);
      ecBlocks.push(rsRemainder(blk1, ecLen));
    }
    for (var b2 = 0; b2 < spec[4]; b2++) {
      var blk2 = dataBytes.slice(offset, offset + spec[5]);
      offset += spec[5];
      dataBlocks.push(blk2);
      ecBlocks.push(rsRemainder(blk2, ecLen));
    }

    var codeBits = [];
    var maxDataLen = Math.max(spec[3], spec[5]);
    for (var c = 0; c < maxDataLen; c++) {
      for (var d = 0; d < dataBlocks.length; d++) {
        if (c < dataBlocks[d].length) {
          for (var bit = 7; bit >= 0; bit--) codeBits.push((dataBlocks[d][c] >>> bit) & 1);
        }
      }
    }
    for (var e = 0; e < ecLen; e++) {
      for (var eb = 0; eb < ecBlocks.length; eb++) {
        for (var ebit = 7; ebit >= 0; ebit--) codeBits.push((ecBlocks[eb][e] >>> ebit) & 1);
      }
    }
    return codeBits;
  }

  function applyQrMaskFn(mask, r, c) {
    switch (mask) {
      case 0: return ((r + c) & 1) === 0;
      case 1: return (r & 1) === 0;
      case 2: return (c % 3) === 0;
      case 3: return ((r + c) % 3) === 0;
      case 4: return (((r >> 1) + Math.floor(c / 3)) & 1) === 0;
      case 5: return ((r * c) % 2) + ((r * c) % 3) === 0;
      case 6: return ((((r * c) % 2) + ((r * c) % 3)) & 1) === 0;
      default: return ((((r + c) & 1) + ((r * c) % 3)) & 1) === 0;
    }
  }

  function scoreQrPenalty(grid, n) {
    var penalty = 0;
    var r, c, runVal, runLen;
    // Rule 1: horizontal & vertical runs >= 5
    for (r = 0; r < n; r++) {
      runVal = grid[r][0];
      runLen = 1;
      for (c = 1; c < n; c++) {
        if (grid[r][c] === runVal) {
          runLen++;
        } else {
          if (runLen >= 5) penalty += 3 + (runLen - 5);
          runVal = grid[r][c];
          runLen = 1;
        }
      }
      if (runLen >= 5) penalty += 3 + (runLen - 5);
    }
    for (c = 0; c < n; c++) {
      runVal = grid[0][c];
      runLen = 1;
      for (r = 1; r < n; r++) {
        if (grid[r][c] === runVal) {
          runLen++;
        } else {
          if (runLen >= 5) penalty += 3 + (runLen - 5);
          runVal = grid[r][c];
          runLen = 1;
        }
      }
      if (runLen >= 5) penalty += 3 + (runLen - 5);
    }
    // Rule 2: 2x2 blocks
    for (r = 0; r < n - 1; r++) {
      for (c = 0; c < n - 1; c++) {
        var v = grid[r][c];
        if (v === grid[r][c + 1] && v === grid[r + 1][c] && v === grid[r + 1][c + 1]) {
          penalty += 3;
        }
      }
    }
    // Rule 3: 1:1:3:1:1 finder-like ratios
    function hasFinderPattern(line) {
      var count = 0;
      for (var i = 0; i <= line.length - 11; i++) {
        var a = (line[i] === 1 && line[i + 1] === 0 && line[i + 2] === 1 && line[i + 3] === 1 && line[i + 4] === 1 && line[i + 5] === 0 && line[i + 6] === 1 && line[i + 7] === 0 && line[i + 8] === 0 && line[i + 9] === 0 && line[i + 10] === 0);
        var b = (line[i] === 0 && line[i + 1] === 0 && line[i + 2] === 0 && line[i + 3] === 0 && line[i + 4] === 1 && line[i + 5] === 0 && line[i + 6] === 1 && line[i + 7] === 1 && line[i + 8] === 1 && line[i + 9] === 0 && line[i + 10] === 1);
        if (a || b) count += 40;
      }
      return count;
    }
    for (r = 0; r < n; r++) penalty += hasFinderPattern(grid[r]);
    for (c = 0; c < n; c++) {
      var colArr = new Uint8Array(n);
      for (r = 0; r < n; r++) colArr[r] = grid[r][c];
      penalty += hasFinderPattern(colArr);
    }
    // Rule 4: dark module ratio
    var dark = 0;
    for (r = 0; r < n; r++) {
      for (c = 0; c < n; c++) dark += grid[r][c];
    }
    var pct = (dark * 100) / (n * n);
    var k5 = Math.floor(Math.abs(pct - 50) / 5);
    penalty += k5 * 10;
    return penalty;
  }

  function buildQrMatrix(text) {
    var bytes = encodeQrBytesUtf8(String(text || ''));
    var version = 0;
    for (var v = 1; v < QR_SPEC_M.length; v++) {
      var maxPayload = QR_SPEC_M[v][2] * QR_SPEC_M[v][3] + QR_SPEC_M[v][4] * QR_SPEC_M[v][5] - 2;
      if (bytes.length <= maxPayload) {
        version = v;
        break;
      }
    }
    if (!version) return null;

    var spec = QR_SPEC_M[version];
    var codeBits = buildQrCodewords(bytes, spec);
    var n = 17 + 4 * version;
    var baseGrid = [];
    var reserved = [];
    for (var r = 0; r < n; r++) {
      baseGrid.push(new Uint8Array(n));
      reserved.push(new Uint8Array(n));
    }

    function setFn(rr, cc, val) {
      if (rr >= 0 && cc >= 0 && rr < n && cc < n) {
        baseGrid[rr][cc] = val ? 1 : 0;
        reserved[rr][cc] = 1;
      }
    }

    function placeFinder(top, left) {
      for (var dr = -1; dr <= 7; dr++) {
        for (var dc = -1; dc <= 7; dc++) {
          var isSep = dr === -1 || dr === 7 || dc === -1 || dc === 7;
          var isRing = !isSep && (dr === 0 || dr === 6 || dc === 0 || dc === 6);
          var isCore = !isSep && (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4);
          setFn(top + dr, left + dc, (isRing || isCore) ? 1 : 0);
        }
      }
    }

    placeFinder(0, 0);
    placeFinder(0, n - 7);
    placeFinder(n - 7, 0);

    var alignCenters = QR_ALIGN[version];
    for (var ai = 0; ai < alignCenters.length; ai++) {
      for (var aj = 0; aj < alignCenters.length; aj++) {
        var ar = alignCenters[ai];
        var ac = alignCenters[aj];
        if ((ar === 6 && ac === 6) || (ar === 6 && ac === n - 7) || (ar === n - 7 && ac === 6)) continue;
        for (var adr = -2; adr <= 2; adr++) {
          for (var adc = -2; adc <= 2; adc++) {
            var isEdge = Math.abs(adr) === 2 || Math.abs(adc) === 2;
            var isCenter = adr === 0 && adc === 0;
            setFn(ar + adr, ac + adc, (isEdge || isCenter) ? 1 : 0);
          }
        }
      }
    }

    for (var ti = 8; ti <= n - 9; ti++) {
      setFn(6, ti, (ti & 1) === 0 ? 1 : 0);
      setFn(ti, 6, (ti & 1) === 0 ? 1 : 0);
    }

    setFn(4 * version + 9, 8, 1); // Dark module

    // Reserve format info cells
    for (var fi = 0; fi <= 8; fi++) {
      if (fi !== 6) {
        setFn(8, fi, 0);
        setFn(fi, 8, 0);
      }
    }
    for (var fi2 = n - 8; fi2 < n; fi2++) setFn(8, fi2, 0);
    for (var fi3 = n - 7; fi3 < n; fi3++) setFn(fi3, 8, 0);

    // Version info for Version >= 7
    if (version >= 7) {
      var verBits = bchEncode(version, 6, 0x1f25, 12);
      for (var vi = 0; vi < 6; vi++) {
        for (var vj = 0; vj < 3; vj++) {
          var vbit = (verBits >>> (vi * 3 + vj)) & 1;
          setFn(vi, n - 11 + vj, vbit);
          setFn(n - 11 + vj, vi, vbit);
        }
      }
    }

    // Place data + EC bits in zig-zag order
    var bitIdx = 0;
    var dir = -1;
    for (var col = n - 1; col > 0; col -= 2) {
      if (col === 6) col--;
      for (var step = 0; step < n; step++) {
        var row = dir === -1 ? (n - 1 - step) : step;
        for (var dc = 0; dc < 2; dc++) {
          var cc = col - dc;
          if (!reserved[row][cc]) {
            baseGrid[row][cc] = bitIdx < codeBits.length ? codeBits[bitIdx++] : 0;
          }
        }
      }
      dir = -dir;
    }

    function applyFormat(grid, mask) {
      var fmt = bchEncode((0 << 3) | mask, 5, 0x537, 10) ^ 0x5412; // EC M = 00
      for (var k = 0; k <= 5; k++) {
        var bLow = (fmt >>> k) & 1;
        grid[k][8] = bLow;
        grid[8][n - 1 - k] = bLow;
      }
      grid[7][8] = (fmt >>> 6) & 1;
      grid[8][n - 7] = (fmt >>> 6) & 1;
      grid[8][8] = (fmt >>> 7) & 1;
      grid[8][n - 8] = (fmt >>> 7) & 1;
      grid[8][7] = (fmt >>> 8) & 1;
      grid[n - 7][8] = (fmt >>> 8) & 1;
      for (var k2 = 9; k2 <= 14; k2++) {
        var bHigh = (fmt >>> k2) & 1;
        grid[8][14 - k2] = bHigh;
        grid[n - 15 + k2][8] = bHigh;
      }
    }

    var bestMask = 0;
    var bestPenalty = Infinity;
    var bestGrid = null;
    for (var m = 0; m < 8; m++) {
      var cand = [];
      for (var cr = 0; cr < n; cr++) {
        var rowArr = new Uint8Array(n);
        for (var cc2 = 0; cc2 < n; cc2++) {
          var val = baseGrid[cr][cc2];
          if (!reserved[cr][cc2] && applyQrMaskFn(m, cr, cc2)) val ^= 1;
          rowArr[cc2] = val;
        }
        cand.push(rowArr);
      }
      applyFormat(cand, m);
      var pen = scoreQrPenalty(cand, n);
      if (pen < bestPenalty) {
        bestPenalty = pen;
        bestMask = m;
        bestGrid = cand;
      }
    }
    return { size: n, grid: bestGrid, version: version, mask: bestMask };
  }

  function createQrSvg(text) {
    var qr = buildQrMatrix(text);
    if (!qr) return '';
    var quiet = 4;
    var total = qr.size + quiet * 2;
    var parts = [];
    for (var r = 0; r < qr.size; r++) {
      for (var c = 0; c < qr.size; c++) {
        if (qr.grid[r][c]) {
          parts.push('M' + (c + quiet) + ',' + (r + quiet) + 'h1v1h-1z');
        }
      }
    }
    return [
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + total + ' ' + total + '" width="220" height="220" shape-rendering="crispEdges" role="img" aria-label="Mã QR chia sẻ đề thi">',
      '<rect width="100%" height="100%" fill="#ffffff"/>',
      '<path d="' + parts.join('') + '" fill="#0f172a"/>',
      '</svg>'
    ].join('');
  }

  function downloadQrSvg(svgMarkup, examId) {
    if (!svgMarkup) return;
    try {
      var blob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = 'QR-DeThi-' + String(examId || 'share').replace(/[^a-zA-Z0-9_-]/g, '') + '.svg';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    } catch (e) { }
  }

  // -------------------------------------------------------------------------
  // UI, Modals & Short Link API
  // -------------------------------------------------------------------------
  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    var style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = [
      '#' + MODAL_ID + '[hidden]{display:none !important;}',
      '#' + MODAL_ID + '{position:fixed;inset:0;z-index:98;background:rgba(15,23,42,0.72);display:flex;align-items:center;justify-content:center;padding:16px;}',
      '.ss-card{width:100%;max-width:480px;max-height:92vh;overflow-y:auto;background:#ffffff;color:#0f172a;border:2px solid #fbcfe8;border-radius:24px;box-shadow:0 25px 50px -12px rgba(15,23,42,0.42);font-family:inherit;}',
      'html[data-theme="dark"] .ss-card{background:#1e293b;color:#f8fafc;border-color:#334155;}',
      '.ss-head{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:16px 20px;border-bottom:1px solid #f1f5f9;}',
      'html[data-theme="dark"] .ss-head{border-bottom-color:#334155;}',
      '.ss-title{margin:0;font-size:16px;font-weight:800;line-height:1.35;}',
      '.ss-close{width:34px;height:34px;border-radius:9999px;border:1px solid #e2e8f0;background:#f8fafc;color:#475569;font-size:18px;font-weight:700;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;}',
      '.ss-close:hover{background:#ffe4e6;color:#be123c;border-color:#fecdd3;}',
      'html[data-theme="dark"] .ss-close{background:#0f172a;border-color:#334155;color:#cbd5e1;}',
      '.ss-body{padding:18px 20px;display:flex;flex-direction:column;gap:12px;}',
      '.ss-sub{margin:0;font-size:13px;font-weight:600;color:#475569;line-height:1.45;}',
      'html[data-theme="dark"] .ss-sub{color:#cbd5e1;}',
      '.ss-qr-wrap{display:flex;flex-direction:column;align-items:center;gap:8px;padding:6px 0;}',
      '.ss-qr-box{padding:12px;border-radius:18px;background:#ffffff;border:1.5px solid #e2e8f0;box-shadow:0 6px 18px rgba(15,23,42,0.08);display:inline-flex;align-items:center;justify-content:center;}',
      '.ss-qr-box svg{display:block;width:200px;height:200px;max-width:100%;height:auto;}',
      '.ss-qr-hint{margin:0;font-size:12px;font-weight:700;color:#64748b;text-align:center;}',
      'html[data-theme="dark"] .ss-qr-hint{color:#94a3b8;}',
      '.ss-url-row{display:flex;gap:8px;align-items:stretch;}',
      '.ss-input{flex:1;min-width:0;padding:10px 12px;border-radius:12px;border:1.5px solid #cbd5e1;background:#f8fafc;color:#0f172a;font-size:13px;font-weight:700;outline:none;}',
      '.ss-input:focus{border-color:#ec4899;box-shadow:0 0 0 3px rgba(236,72,153,0.16);}',
      'html[data-theme="dark"] .ss-input{background:#0f172a;border-color:#475569;color:#f8fafc;}',
      '.ss-btn-copy{padding:10px 16px;border-radius:12px;border:none;background:linear-gradient(135deg,#ec4899,#e11d48);color:#ffffff;font-size:13px;font-weight:800;cursor:pointer;white-space:nowrap;}',
      '.ss-btn-copy:hover{filter:brightness(1.06);}',
      '.ss-btn-secondary{padding:9px 14px;border-radius:12px;border:1.5px solid #bae6fd;background:#f0f9ff;color:#0369a1;font-size:12.5px;font-weight:800;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:6px;}',
      '.ss-btn-secondary:hover{background:#e0f2fe;}',
      'html[data-theme="dark"] .ss-btn-secondary{background:#0c4a6e;color:#bae6fd;border-color:#0369a1;}',
      '.ss-error{padding:12px 14px;border-radius:14px;background:#fff1f2;border:1.5px solid #fda4af;color:#be123c;font-size:13px;font-weight:700;line-height:1.45;word-break:break-word;}',
      'html[data-theme="dark"] .ss-error{background:#4c0519;border-color:#9f1239;color:#fecdd3;}',
      '.ss-foot{display:flex;justify-content:flex-end;gap:8px;padding:12px 20px 16px;border-top:1px solid #f1f5f9;}',
      'html[data-theme="dark"] .ss-foot{border-top-color:#334155;}',
      '.ss-btn-done{padding:9px 18px;border-radius:12px;border:1.5px solid #cbd5e1;background:#f8fafc;color:#334155;font-size:13px;font-weight:700;cursor:pointer;}',
      'html[data-theme="dark"] .ss-btn-done{background:#0f172a;border-color:#475569;color:#e2e8f0;}',
      '.btn-share-short-link{cursor:pointer;padding:10px 12px;border-radius:16px;background:#f0f9ff;color:#0369a1;border:1px solid #bae6fd;font-weight:700;font-size:12px;display:inline-flex;align-items:center;justify-content:center;gap:4px;transition:background .15s,border-color .15s;}',
      '.btn-share-short-link:hover{background:#e0f2fe;border-color:#7dd3fc;}',
      '.btn-share-short-link:disabled{opacity:0.6;cursor:wait;}',
      'html[data-theme="dark"] .btn-share-short-link{background:#0c4a6e;color:#bae6fd;border-color:#0369a1;}',
      'html[data-theme="dark"] .btn-share-short-link:hover{background:#075985;}',
      '#' + BANNER_ID + '{display:flex;flex-direction:column;gap:10px;padding:16px 18px;border-radius:20px;background:#f0f9ff;border:2px solid #7dd3fc;color:#0c4a6e;font-size:13px;font-weight:700;}',
      'html[data-theme="dark"] #' + BANNER_ID + '{background:#082f49;border-color:#0284c7;color:#e0f2fe;}',
      '.ss-banner-top{display:flex;align-items:center;justify-content:space-between;gap:10px;}',
      '.ss-banner-row{display:flex;flex-wrap:wrap;align-items:center;gap:8px;}'
    ].join('\n');
    document.head.appendChild(style);
  }

  function ensureModal() {
    injectStyles();
    var existing = document.getElementById(MODAL_ID);
    if (existing) return existing;

    var modal = document.createElement('div');
    modal.id = MODAL_ID;
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-labelledby', 'ss-modal-title');
    modal.setAttribute('hidden', '');
    modal.innerHTML = [
      '<div class="ss-card">',
      '  <div class="ss-head">',
      '    <h3 class="ss-title" id="ss-modal-title">Chia sẻ link ngắn &amp; Mã QR</h3>',
      '    <button type="button" class="ss-close" id="ss-btn-x" aria-label="Đóng">×</button>',
      '  </div>',
      '  <div class="ss-body" id="ss-modal-body"></div>',
      '  <div class="ss-foot">',
      '    <button type="button" class="ss-btn-done" id="ss-btn-close">Đóng</button>',
      '  </div>',
      '</div>'
    ].join('');

    modal.addEventListener('click', function (e) {
      if (e.target === modal) closeModal();
    });
    modal.querySelector('#ss-btn-x').addEventListener('click', closeModal);
    modal.querySelector('#ss-btn-close').addEventListener('click', closeModal);
    document.body.appendChild(modal);
    return modal;
  }

  function openModal(titleText, bodyHtml) {
    if (!lastFocusedBeforeModal) {
      lastFocusedBeforeModal = document.activeElement || null;
    }
    var modal = ensureModal();
    modal.querySelector('#ss-modal-title').textContent = titleText || 'Chia sẻ link ngắn & Mã QR';
    modal.querySelector('#ss-modal-body').innerHTML = bodyHtml || '';
    modal.removeAttribute('hidden');
  }

  function closeModal() {
    modalRequestSeq++;
    var modal = document.getElementById(MODAL_ID);
    if (!modal || modal.hasAttribute('hidden')) return;
    modal.setAttribute('hidden', '');
    if (lastFocusedBeforeModal && typeof lastFocusedBeforeModal.focus === 'function' && document.body.contains(lastFocusedBeforeModal)) {
      try { lastFocusedBeforeModal.focus(); } catch (e) { }
    }
    lastFocusedBeforeModal = null;
  }

  function isModalOpenFor(seq) {
    var modal = document.getElementById(MODAL_ID);
    return Boolean(modal && !modal.hasAttribute('hidden') && seq === modalRequestSeq);
  }

  function copyText(text) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      return navigator.clipboard.writeText(text).then(function () { return true; }).catch(function () {
        return fallbackCopyText(text);
      });
    }
    return Promise.resolve(fallbackCopyText(text));
  }

  function fallbackCopyText(text) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      var ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return Boolean(ok);
    } catch (e) {
      return false;
    }
  }

  function fetchJsonWithTimeout(url, options, timeoutMs) {
    var controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var timerId = null;
    var fetchOpts = Object.assign({}, options || {});
    if (controller) {
      fetchOpts.signal = controller.signal;
      timerId = setTimeout(function () {
        controller.abort();
      }, timeoutMs);
    }

    return fetch(url, fetchOpts)
      .then(function (res) {
        return res.text().then(function (rawText) {
          var parsed = null;
          try {
            parsed = rawText ? JSON.parse(rawText) : null;
          } catch (e) { }
          return { res: res, parsed: parsed, rawText: rawText };
        });
      })
      .finally(function () {
        if (timerId !== null) clearTimeout(timerId);
      });
  }

  function formatHttpError(res, parsed, rawText) {
    var detail = (parsed && parsed.message) ? String(parsed.message).trim() : '';
    if (!detail && rawText) {
      detail = String(rawText).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 180);
    }
    var statusLine = 'HTTP ' + res.status + (res.statusText ? ' ' + res.statusText : '');
    return detail ? (statusLine + ' — ' + detail) : statusLine;
  }

  function showErrorModal(titleText, errorLine, onRetry) {
    var retryHtml = typeof onRetry === 'function'
      ? '<div><button type="button" id="ss-btn-modal-retry" class="ss-btn-secondary">🔄 Thử tạo link lại</button></div>'
      : '';
    openModal(
      titleText || 'Không thể chia sẻ link ngắn',
      '<div class="ss-error">' + escapeHtml(errorLine) + '</div>' + retryHtml
    );
    if (typeof onRetry === 'function') {
      var retryBtn = document.getElementById('ss-btn-modal-retry');
      if (retryBtn) {
        retryBtn.addEventListener('click', function () {
          onRetry();
        });
      }
    }
  }

  function bindCopyControls(inputEl, copyBtn, shortUrl) {
    if (inputEl) {
      inputEl.addEventListener('click', function () { inputEl.select(); });
    }
    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        copyText(shortUrl).then(function (ok) {
          if (ok) {
            copyBtn.textContent = 'Đã sao chép!';
            if (typeof window.showCuteToast === 'function') {
              window.showCuteToast('📋 Đã sao chép link ngắn: ' + shortUrl, '🔗');
            }
          } else {
            if (inputEl) { inputEl.focus(); inputEl.select(); }
            copyBtn.textContent = 'Chọn & Ctrl+C';
          }
        });
      });
    }
  }

  function showShareSuccessModal(examTitle, examId, shortUrl) {
    var qrSvg = createQrSvg(shortUrl);
    var qrBlock = qrSvg
      ? [
        '<div class="ss-qr-wrap">',
        '  <div class="ss-qr-box" id="ss-qr-box">' + qrSvg + '</div>',
        '  <p class="ss-qr-hint">📱 Quét mã QR bằng camera điện thoại hoặc Zalo để vào làm bài ngay</p>',
        '</div>'
      ].join('')
      : '';

    var html = [
      '<p class="ss-sub">Đề: <strong>' + escapeHtml(examTitle) + '</strong> (mã <strong>' + escapeHtml(examId) + '</strong>, hiệu lực 7 ngày)</p>',
      qrBlock,
      '<div class="ss-url-row">',
      '  <input id="ss-short-url-input" class="ss-input" type="text" readonly value="' + escapeHtml(shortUrl) + '" />',
      '  <button type="button" id="ss-btn-copy" class="ss-btn-copy">Sao chép link</button>',
      '</div>',
      qrSvg ? '<div><button type="button" id="ss-btn-download-qr" class="ss-btn-secondary">📥 Tải mã QR (.svg)</button></div>' : ''
    ].join('');

    openModal('🔗 Link ngắn & Mã QR chia sẻ đề thi', html);

    var inputEl = document.getElementById('ss-short-url-input');
    var copyBtn = document.getElementById('ss-btn-copy');
    var dlQrBtn = document.getElementById('ss-btn-download-qr');
    bindCopyControls(inputEl, copyBtn, shortUrl);
    if (dlQrBtn) {
      dlQrBtn.addEventListener('click', function () {
        downloadQrSvg(qrSvg, examId);
      });
    }
    if (inputEl) {
      setTimeout(function () {
        try { inputEl.focus(); inputEl.select(); } catch (e) { }
      }, 20);
    }
  }

  function getExamCacheKey(exam) {
    if (!exam || typeof exam !== 'object') return '';
    return String(exam.id || '') + ':' + String(exam.updatedTimestamp || exam.createdTimestamp || 0);
  }

  function requestShortLink(exam) {
    if (!exam || typeof exam !== 'object') {
      return Promise.resolve({ ok: false, errorLine: 'Không tìm thấy dữ liệu đề thi để chia sẻ.' });
    }

    if ((!Array.isArray(exam.questions) || exam.questions.length === 0) && exam.rawAzota && typeof window.parseAzotaText === 'function') {
      exam.questions = window.parseAzotaText(exam.rawAzota);
    }
    if (!Array.isArray(exam.questions) || exam.questions.length === 0) {
      return Promise.resolve({ ok: false, errorLine: 'Đề thi chưa có câu hỏi hợp lệ nào để chia sẻ.' });
    }

    var cacheKey = getExamCacheKey(exam);
    if (cacheKey && shortLinkCache.has(cacheKey)) {
      return Promise.resolve(shortLinkCache.get(cacheKey));
    }
    if (cacheKey && inFlightRequests.has(cacheKey)) {
      return inFlightRequests.get(cacheKey);
    }

    var examTitle = String(exam.title || 'Đề thi').trim() || 'Đề thi';
    var bodyStr = JSON.stringify({
      examTitle: examTitle,
      examPayload: exam
    });

    var reqPromise = fetchJsonWithTimeout('/api/exam', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: bodyStr
    }, REQUEST_TIMEOUT_MS)
      .then(function (result) {
        if (!result.res.ok) {
          return { ok: false, errorLine: formatHttpError(result.res, result.parsed, result.rawText) };
        }
        if (!result.parsed || result.parsed.status !== 'success' || !result.parsed.examId) {
          return { ok: false, errorLine: 'Phản hồi từ máy chủ không hợp lệ.' };
        }
        var examId = String(result.parsed.examId);
        var shortUrl = window.location.origin + '/?id=' + encodeURIComponent(examId);
        var out = { ok: true, examId: examId, shortUrl: shortUrl, examTitle: examTitle };
        if (cacheKey) shortLinkCache.set(cacheKey, out);
        return out;
      })
      .catch(function (err) {
        if (err && err.name === 'AbortError') {
          return { ok: false, errorLine: 'HTTP Timeout (10s): Máy chủ không phản hồi kịp khi gọi POST /api/exam.' };
        }
        return { ok: false, errorLine: 'Lỗi kết nối HTTP: ' + (err && err.message ? err.message : String(err)) };
      })
      .finally(function () {
        if (cacheKey) inFlightRequests.delete(cacheKey);
      });

    if (cacheKey) inFlightRequests.set(cacheKey, reqPromise);
    return reqPromise;
  }

  function openShareModalForExam(exam, triggerBtn) {
    if (!exam || typeof exam !== 'object') {
      showErrorModal('Lỗi chia sẻ đề thi', 'Không tìm thấy dữ liệu đề thi để chia sẻ.');
      return Promise.resolve();
    }

    var seq = ++modalRequestSeq;
    var examTitle = String(exam.title || 'Đề thi').trim() || 'Đề thi';
    var origHtml = triggerBtn ? triggerBtn.innerHTML : '';
    if (triggerBtn) {
      triggerBtn.disabled = true;
      triggerBtn.textContent = 'Đang tạo link...';
    }

    var cacheKey = getExamCacheKey(exam);
    if (!cacheKey || !shortLinkCache.has(cacheKey)) {
      openModal(
        '🔗 Đang tạo link ngắn & Mã QR...',
        '<p class="ss-sub">⏳ Đang tạo link ngắn &amp; mã QR cho đề <strong>' + escapeHtml(examTitle) + '</strong>...</p>'
      );
    }

    return requestShortLink(exam)
      .then(function (res) {
        if (!isModalOpenFor(seq) && !(cacheKey && shortLinkCache.has(cacheKey) && seq === modalRequestSeq)) {
          return;
        }
        if (!res.ok) {
          showErrorModal(
            'Chưa tạo được link ngắn',
            res.errorLine,
            function () { openShareModalForExam(exam); }
          );
          return;
        }
        showShareSuccessModal(res.examTitle, res.examId, res.shortUrl);
      })
      .finally(function () {
        if (triggerBtn) {
          triggerBtn.disabled = false;
          triggerBtn.innerHTML = origHtml;
        }
      });
  }

  function shareExamObject(exam, triggerBtn) {
    return openShareModalForExam(exam, triggerBtn);
  }

  function shareExamById(examId, triggerBtn) {
    var exam = typeof window.findExamById === 'function' ? window.findExamById(examId) : null;
    return openShareModalForExam(exam, triggerBtn);
  }

  function injectShareButtonsIntoGrids() {
    ['home-exams-grid', 'archive-exams-grid'].forEach(function (gridId) {
      var grid = document.getElementById(gridId);
      if (!grid) return;
      var startBtns = grid.querySelectorAll('button[data-exam-id][onclick*="openStartExamModal"]');
      startBtns.forEach(function (startBtn) {
        var bar = startBtn.parentElement;
        if (!bar || bar.querySelector('.btn-share-short-link')) return;
        var examId = startBtn.getAttribute('data-exam-id');
        if (!examId) return;

        var shareBtn = document.createElement('button');
        shareBtn.type = 'button';
        shareBtn.className = 'btn-share-short-link';
        shareBtn.setAttribute('data-exam-id', examId);
        shareBtn.title = 'Tạo link ngắn & mã QR gửi bạn bè làm bài';
        shareBtn.textContent = '🔗 Chia sẻ link ngắn';
        shareBtn.addEventListener('click', function (e) {
          e.stopPropagation();
          shareExamById(examId, shareBtn);
        });

        var deleteBtn = bar.querySelector('.btn-delete-exam-card');
        if (deleteBtn) {
          bar.insertBefore(shareBtn, deleteBtn);
        } else {
          bar.appendChild(shareBtn);
        }
      });
    });
  }

  function handleCreatorShareClick(btn) {
    var ta = document.getElementById('azota-textarea');
    var hasText = Boolean(ta && ta.value.trim());
    if (hasText && typeof window.saveCreatedExam === 'function') {
      var origHtml = btn.innerHTML;
      btn.disabled = true;
      btn.textContent = '⏳ Đang lưu & tạo link...';
      Promise.resolve(window.saveCreatedExam(false)).finally(function () {
        btn.disabled = false;
        btn.innerHTML = origHtml;
      });
    } else if (window.lastCreatedExam) {
      openShareModalForExam(window.lastCreatedExam, btn);
    } else {
      showErrorModal('Chưa có đề để chia sẻ', 'Hãy nhập nội dung đề thi hoặc chọn đề trong kho trước khi tạo link ngắn.');
    }
  }

  function injectCreatorShareButton() {
    var tabCreate = document.getElementById('tab-create');
    if (!tabCreate) return;
    var saveBtns = tabCreate.querySelectorAll('button[onclick="saveCreatedExam(false)"]');
    saveBtns.forEach(function (saveBtn, idx) {
      var bar = saveBtn && saveBtn.parentElement;
      var btnId = idx === 0 ? 'btn-creator-share-short-link-top' : 'btn-creator-share-short-link';
      if (!bar || bar.querySelector('#' + btnId)) return;

      var btn = document.createElement('button');
      btn.type = 'button';
      btn.id = btnId;
      btn.className = 'btn-share-short-link';
      btn.style.padding = idx === 0 ? '10px 14px' : '12px 16px';
      btn.style.fontSize = '13px';
      btn.textContent = '🔗 Lưu & Lấy link + QR';
      btn.addEventListener('click', function () {
        handleCreatorShareClick(btn);
      });
      bar.appendChild(btn);
    });
  }

  function renderBannerContent(banner, exam, state) {
    var titleHtml = escapeHtml(exam.title || 'Đề thi');
    if (state.loading) {
      banner.innerHTML = [
        '<div class="ss-banner-top">',
        '  <span>⏳ Đang tự động tạo link ngắn &amp; mã QR cho đề <strong>' + titleHtml + '</strong>...</span>',
        '  <button type="button" id="ss-banner-dismiss-btn" class="ss-close" aria-label="Đóng thông báo">×</button>',
        '</div>'
      ].join('');
    } else if (state.ok) {
      banner.innerHTML = [
        '<div class="ss-banner-top">',
        '  <span>🔗 Link ngắn gửi bạn bè cho đề <strong>' + titleHtml + '</strong> (mã <strong>' + escapeHtml(state.examId) + '</strong>, hiệu lực 7 ngày):</span>',
        '  <button type="button" id="ss-banner-dismiss-btn" class="ss-close" aria-label="Đóng thông báo">×</button>',
        '</div>',
        '<div class="ss-banner-row">',
        '  <input id="ss-banner-url-input" class="ss-input" type="text" readonly value="' + escapeHtml(state.shortUrl) + '" />',
        '  <button type="button" id="ss-banner-copy-btn" class="ss-btn-copy">Sao chép link</button>',
        '  <button type="button" id="ss-banner-qr-btn" class="ss-btn-secondary">📱 Xem mã QR</button>',
        '</div>'
      ].join('');
      bindCopyControls(
        document.getElementById('ss-banner-url-input'),
        document.getElementById('ss-banner-copy-btn'),
        state.shortUrl
      );
      var qrBtn = document.getElementById('ss-banner-qr-btn');
      if (qrBtn) {
        qrBtn.addEventListener('click', function () {
          showShareSuccessModal(state.examTitle, state.examId, state.shortUrl);
        });
      }
    } else {
      banner.innerHTML = [
        '<div class="ss-banner-top">',
        '  <span>✨ Đã lưu đề <strong>' + titleHtml + '</strong> vào kho máy này. Chưa tạo được link ngắn tự động:</span>',
        '  <button type="button" id="ss-banner-dismiss-btn" class="ss-close" aria-label="Đóng thông báo">×</button>',
        '</div>',
        '<div class="ss-error">' + escapeHtml(state.errorLine || 'Không tạo được link ngắn.') + '</div>',
        '<div class="ss-banner-row">',
        '  <button type="button" id="ss-banner-retry-btn" class="btn-share-short-link">🔄 Thử tạo link lại</button>',
        '</div>'
      ].join('');
      var retryBtn = document.getElementById('ss-banner-retry-btn');
      if (retryBtn) {
        retryBtn.addEventListener('click', function () {
          showAfterCreateShareBanner(exam);
          openShareModalForExam(exam);
        });
      }
    }

    var dismissBtn = document.getElementById('ss-banner-dismiss-btn');
    if (dismissBtn) {
      dismissBtn.addEventListener('click', function () {
        if (banner.parentElement) banner.parentElement.removeChild(banner);
      });
    }
  }

  function showAfterCreateShareBanner(exam) {
    if (!exam || !exam.id) return;
    injectStyles();
    var grid = document.getElementById('archive-exams-grid');
    if (!grid || !grid.parentElement) return;

    var old = document.getElementById(BANNER_ID);
    if (old && old.parentElement) old.parentElement.removeChild(old);

    var banner = document.createElement('div');
    banner.id = BANNER_ID;
    grid.parentElement.insertBefore(banner, grid);

    renderBannerContent(banner, exam, { loading: true });

    requestShortLink(exam).then(function (res) {
      if (!document.body.contains(banner)) return;
      renderBannerContent(banner, exam, res);
    });
  }

  function normalizeSharedExam(rawPayload, examId, examTitle) {
    var payload = rawPayload;
    if (typeof payload === 'string') {
      payload = JSON.parse(payload);
    }
    if (!payload || typeof payload !== 'object') return null;

    var clean = typeof window.sanitizeIncomingExamWithDOMPurify === 'function'
      ? window.sanitizeIncomingExamWithDOMPurify(payload)
      : Object.assign({}, payload);

    if (!clean || !Array.isArray(clean.questions) || clean.questions.length === 0) {
      return null;
    }

    clean.id = 'shared_' + String(examId).toUpperCase();
    clean.title = String(examTitle || clean.title || 'Đề Thi Trực Tuyến').trim() || 'Đề Thi Trực Tuyến';
    if (payload.mode === 'practice' && Number(payload.duration) === 0) {
      clean.duration = 0;
    }
    if (payload.requireInfo !== undefined) {
      clean.requireInfo = payload.requireInfo !== false;
    }
    if (payload.shuffleQuestions !== undefined) clean.shuffleQuestions = Boolean(payload.shuffleQuestions);
    if (payload.shuffleOptions !== undefined) clean.shuffleOptions = Boolean(payload.shuffleOptions);
    if (payload.note !== undefined) clean.note = String(payload.note || '');
    return clean;
  }

  function loadSharedExamFromUrl() {
    var params;
    try {
      params = new URLSearchParams(window.location.search);
    } catch (e) {
      return Promise.resolve();
    }
    var rawId = String(params.get('id') || '').trim().toUpperCase();
    if (!rawId) return Promise.resolve();

    openModal('Đang tải đề thi...', '<p class="ss-sub">Đang nạp đề thi mã <strong>' + escapeHtml(rawId) + '</strong> từ máy chủ...</p>');

    return fetchJsonWithTimeout('/api/exam?id=' + encodeURIComponent(rawId), {
      method: 'GET',
      cache: 'no-store'
    }, REQUEST_TIMEOUT_MS)
      .then(function (result) {
        if (!result.res.ok) {
          showErrorModal('Không tải được đề thi', formatHttpError(result.res, result.parsed, result.rawText));
          return;
        }
        if (!result.parsed || result.parsed.status !== 'success' || !result.parsed.examPayload) {
          showErrorModal('Không tải được đề thi', 'Dữ liệu đề thi trả về từ máy chủ không hợp lệ.');
          return;
        }

        var cleanExam = normalizeSharedExam(result.parsed.examPayload, rawId, result.parsed.examTitle);
        if (!cleanExam) {
          showErrorModal('Không tải được đề thi', 'Đề thi không có câu hỏi hợp lệ để hiển thị.');
          return;
        }

        if (typeof window.registerExamInMemory === 'function') {
          window.registerExamInMemory(cleanExam, true);
        }
        if (typeof window.persistExamsToLocal === 'function') {
          window.persistExamsToLocal();
        }
        if (typeof window.renderHomeStatsAndExams === 'function') {
          window.renderHomeStatsAndExams();
        }
        if (typeof window.renderArchiveExams === 'function') {
          window.renderArchiveExams();
        }

        closeModal();
        if (typeof window.openStartExamModal === 'function') {
          window.openStartExamModal(cleanExam.id, false);
        } else if (typeof window.launchActiveExam === 'function') {
          window.launchActiveExam(cleanExam, 'Thí sinh', '', '101', false);
        }
      })
      .catch(function (err) {
        if (err && err.name === 'AbortError') {
          showErrorModal('Không tải được đề thi', 'HTTP Timeout (10s): Hết thời gian chờ khi tải đề thi.');
        } else {
          showErrorModal('Không tải được đề thi', 'Lỗi kết nối HTTP: ' + (err && err.message ? err.message : String(err)));
        }
      });
  }

  function installWrappers() {
    if (typeof window.restoreActiveExamDraftIfAny === 'function' && !window.restoreActiveExamDraftIfAny.__shareSimpleWrapped) {
      var origRestoreDraft = window.restoreActiveExamDraftIfAny;
      var wrappedRestoreDraft = function () {
        try {
          var p = new URLSearchParams(window.location.search);
          if ((p.get('id') || '').trim()) {
            return false;
          }
        } catch (e) { }
        return origRestoreDraft.apply(this, arguments);
      };
      wrappedRestoreDraft.__shareSimpleWrapped = true;
      window.restoreActiveExamDraftIfAny = wrappedRestoreDraft;
    }

    if (typeof window.renderHomeStatsAndExams === 'function' && !window.renderHomeStatsAndExams.__shareSimpleWrapped) {
      var origRenderHome = window.renderHomeStatsAndExams;
      var wrappedRenderHome = function () {
        var ret = origRenderHome.apply(this, arguments);
        injectShareButtonsIntoGrids();
        return ret;
      };
      wrappedRenderHome.__shareSimpleWrapped = true;
      window.renderHomeStatsAndExams = wrappedRenderHome;
    }

    if (typeof window.renderArchiveExams === 'function' && !window.renderArchiveExams.__shareSimpleWrapped) {
      var origRenderArchive = window.renderArchiveExams;
      var wrappedRenderArchive = function () {
        var ret = origRenderArchive.apply(this, arguments);
        injectShareButtonsIntoGrids();
        return ret;
      };
      wrappedRenderArchive.__shareSimpleWrapped = true;
      window.renderArchiveExams = wrappedRenderArchive;
    }

    if (typeof window.saveCreatedExam === 'function' && !window.saveCreatedExam.__shareSimpleWrapped) {
      var origSaveCreated = window.saveCreatedExam;
      var wrappedSaveCreated = function (startImmediately) {
        var prevRef = window.lastCreatedExam;
        return Promise.resolve(origSaveCreated.apply(this, arguments)).then(function (ret) {
          if (!startImmediately && window.lastCreatedExam && window.lastCreatedExam !== prevRef) {
            var createdExam = window.lastCreatedExam;
            showAfterCreateShareBanner(createdExam);
            openShareModalForExam(createdExam);
          }
          return ret;
        });
      };
      wrappedSaveCreated.__shareSimpleWrapped = true;
      window.saveCreatedExam = wrappedSaveCreated;
    }
  }

  function initShareSimple() {
    installWrappers();
    injectShareButtonsIntoGrids();
    injectCreatorShareButton();
    loadSharedExamFromUrl();
  }

  installWrappers();

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      closeModal();
    }
  });

  if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', initShareSimple);
  } else {
    initShareSimple();
  }

  window.ShareSimple = {
    shareExamById: shareExamById,
    openModal: openModal,
    closeModal: closeModal,
    loadSharedExamFromUrl: loadSharedExamFromUrl,
    createQrSvg: createQrSvg
  };
})();
