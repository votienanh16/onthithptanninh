(function () {
  'use strict';

  const STYLE_ID = 'af-styles';
  const MODAL_ID = 'af-modal-backdrop';
  const W_NS = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
  const M_NS = 'http://schemas.openxmlformats.org/officeDocument/2006/math';

  let lastFormatterResult = null;

  // =========================================================================
  // 1. CSS & 1-STEP SOLID OPAQUE SUMMARY MODAL (.af- PREFIX ONLY)
  // =========================================================================
  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      .af-hidden {
        display: none !important;
        pointer-events: none !important;
        visibility: hidden !important;
      }
      .af-backdrop {
        position: fixed;
        inset: 0;
        z-index: 9990;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 16px;
        background: rgba(15, 23, 42, 0.72) !important;
        background-color: rgba(15, 23, 42, 0.72) !important;
        backdrop-filter: none !important;
        -webkit-backdrop-filter: none !important;
        opacity: 1 !important;
        overflow-y: auto;
      }
      .af-modal-card {
        width: 100%;
        max-width: min(560px, calc(100vw - 1.5rem));
        max-height: 88dvh;
        overflow-y: auto;
        border-radius: 24px;
        padding: 22px 24px;
        background: #ffffff !important;
        background-color: #ffffff !important;
        background-image: none !important;
        color: #1e293b !important;
        border: 2px solid #fbcfe8;
        box-shadow: 0 24px 50px rgba(15, 23, 42, 0.25);
        opacity: 1 !important;
        backdrop-filter: none !important;
        -webkit-backdrop-filter: none !important;
        box-sizing: border-box;
        font-family: 'Quicksand', sans-serif;
      }
      html[data-theme="dark"] .af-modal-card {
        background: #1e293b !important;
        background-color: #1e293b !important;
        background-image: none !important;
        color: #f8fafc !important;
        border-color: #334155;
        box-shadow: 0 24px 50px rgba(2, 6, 23, 0.75);
      }
      .af-header {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 12px;
        padding-bottom: 12px;
        border-bottom: 1.5px solid #f1f5f9;
      }
      html[data-theme="dark"] .af-header {
        border-bottom-color: #334155;
      }
      .af-title-wrap {
        min-width: 0;
        flex: 1;
      }
      .af-kicker {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        font-size: 11px;
        font-weight: 800;
        text-transform: uppercase;
        letter-spacing: 0.03em;
        color: #db2777;
        margin-bottom: 4px;
      }
      html[data-theme="dark"] .af-kicker {
        color: #f472b6;
      }
      .af-title {
        margin: 0;
        font-size: 18px;
        font-weight: 800;
        line-height: 1.3;
        color: #0f172a;
      }
      html[data-theme="dark"] .af-title {
        color: #f8fafc;
      }
      .af-subtitle {
        margin: 4px 0 0;
        font-size: 12px;
        font-weight: 700;
        color: #64748b;
        word-break: break-word;
      }
      html[data-theme="dark"] .af-subtitle {
        color: #94a3b8;
      }
      .af-close-btn {
        width: 34px;
        height: 34px;
        border-radius: 9999px;
        border: 1px solid #e2e8f0;
        background: #f8fafc;
        color: #475569;
        font-size: 18px;
        font-weight: 800;
        cursor: pointer;
        flex-shrink: 0;
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }
      .af-close-btn:hover {
        background: #ffe4e6;
        color: #e11d48;
      }
      html[data-theme="dark"] .af-close-btn {
        background: #334155;
        border-color: #475569;
        color: #f1f5f9;
      }
      .af-body {
        padding-top: 14px;
        display: flex;
        flex-direction: column;
        gap: 12px;
      }
      .af-parts-grid {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 8px;
      }
      .af-stat-box {
        border-radius: 14px;
        padding: 10px 10px;
        border: 1.5px solid #e2e8f0;
        background: #f8fafc;
        text-align: center;
      }
      .af-stat-box.af-pink {
        background: #fdf2f8;
        border-color: #fbcfe8;
      }
      .af-stat-box.af-emerald {
        background: #ecfdf5;
        border-color: #a7f3d0;
      }
      .af-stat-box.af-amber {
        background: #fffbeb;
        border-color: #fde68a;
      }
      html[data-theme="dark"] .af-stat-box {
        background: #0f172a;
        border-color: #334155;
      }
      html[data-theme="dark"] .af-stat-box.af-pink {
        background: #2b1a28;
        border-color: #831843;
      }
      html[data-theme="dark"] .af-stat-box.af-emerald {
        background: #132e26;
        border-color: #065f46;
      }
      html[data-theme="dark"] .af-stat-box.af-amber {
        background: #2e2415;
        border-color: #92400e;
      }
      .af-stat-label {
        font-size: 11px;
        font-weight: 800;
        color: #475569;
      }
      html[data-theme="dark"] .af-stat-label {
        color: #cbd5e1;
      }
      .af-stat-value {
        font-size: 18px;
        font-weight: 900;
        margin-top: 2px;
        color: #0f172a;
      }
      html[data-theme="dark"] .af-stat-value {
        color: #f8fafc;
      }
      .af-media-strip {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        align-items: center;
        padding: 10px 12px;
        border-radius: 14px;
        background: #f8fafc;
        border: 1.5px solid #e2e8f0;
        font-size: 12px;
        font-weight: 700;
        color: #334155;
      }
      html[data-theme="dark"] .af-media-strip {
        background: #0f172a;
        border-color: #334155;
        color: #e2e8f0;
      }
      .af-pill {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        padding: 3px 9px;
        border-radius: 9999px;
        font-size: 11px;
        font-weight: 800;
        background: #ffffff;
        border: 1px solid #cbd5e1;
        color: #1e293b;
      }
      html[data-theme="dark"] .af-pill {
        background: #1e293b;
        border-color: #475569;
        color: #f8fafc;
      }
      .af-source-box {
        padding: 12px 14px;
        border-radius: 16px;
        background: #ecfdf5;
        border: 1.5px solid #a7f3d0;
        color: #065f46;
        font-size: 12.5px;
        font-weight: 700;
        line-height: 1.5;
      }
      html[data-theme="dark"] .af-source-box {
        background: #132e26;
        border-color: #047857;
        color: #d1fae5;
      }
      .af-source-tags {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        margin-top: 8px;
      }
      .af-source-tag {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        padding: 3px 9px;
        border-radius: 9999px;
        font-size: 11px;
        font-weight: 800;
        background: #ffffff;
        border: 1px solid #6ee7b7;
        color: #047857;
      }
      html[data-theme="dark"] .af-source-tag {
        background: #0f172a;
        border-color: #059669;
        color: #6ee7b7;
      }
      .af-info-note {
        padding: 9px 12px;
        border-radius: 12px;
        background: #fffbeb;
        border: 1.5px solid #fde68a;
        color: #92400e;
        font-size: 12px;
        font-weight: 700;
        line-height: 1.45;
      }
      html[data-theme="dark"] .af-info-note {
        background: #2e2415;
        border-color: #92400e;
        color: #fde68a;
      }
      .af-actions {
        display: flex;
        flex-wrap: wrap;
        gap: 10px;
        justify-content: flex-end;
        padding-top: 8px;
        border-top: 1.5px solid #f1f5f9;
      }
      html[data-theme="dark"] .af-actions {
        border-top-color: #334155;
      }
      .af-btn {
        border: none;
        border-radius: 14px;
        padding: 11px 16px;
        font-size: 13px;
        font-weight: 800;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        font-family: inherit;
        transition: transform 0.14s ease, opacity 0.14s ease;
      }
      .af-btn:active {
        transform: translateY(1px);
      }
      .af-btn-primary {
        background: #ec4899;
        color: #ffffff;
        box-shadow: 0 4px 12px rgba(236, 72, 153, 0.28);
      }
      .af-btn-primary:hover {
        background: #db2777;
      }
      .af-btn-secondary {
        background: #f1f5f9;
        color: #1e293b;
        border: 1.5px solid #cbd5e1;
      }
      .af-btn-secondary:hover {
        background: #e2e8f0;
      }
      html[data-theme="dark"] .af-btn-secondary {
        background: #334155;
        color: #f8fafc;
        border-color: #475569;
      }
      @media (max-width: 520px) {
        .af-backdrop {
          padding: 10px;
        }
        .af-modal-card {
          padding: 14px 14px;
          border-radius: 18px;
          max-height: 92dvh;
        }
        .af-header {
          padding-bottom: 8px;
        }
        .af-title {
          font-size: 16px;
        }
        .af-body {
          padding-top: 10px;
          gap: 8px;
        }
        .af-parts-grid {
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 6px;
        }
        .af-stat-box {
          padding: 7px 6px;
          border-radius: 12px;
        }
        .af-stat-value {
          font-size: 15px;
        }
        .af-media-strip {
          padding: 7px 9px;
          gap: 5px;
        }
        .af-source-box {
          padding: 9px 10px;
        }
        .af-source-tags {
          margin-top: 5px;
          gap: 4px;
        }
        .af-info-note {
          padding: 7px 10px;
          font-size: 11.5px;
        }
        .af-actions {
          flex-direction: column-reverse;
          gap: 7px;
          padding-top: 6px;
        }
        .af-btn {
          width: 100%;
          padding: 9px 12px;
          font-size: 12.5px;
        }
      }
    `;
    document.head.appendChild(style);
  }

  function escapeText(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function ensureModal() {
    injectStyles();
    let backdrop = document.getElementById(MODAL_ID);
    if (backdrop) return backdrop;

    backdrop = document.createElement('div');
    backdrop.id = MODAL_ID;
    backdrop.className = 'af-backdrop af-hidden';
    backdrop.setAttribute('role', 'dialog');
    backdrop.setAttribute('aria-modal', 'true');
    backdrop.setAttribute('aria-labelledby', 'af-modal-title');
    backdrop.innerHTML = `
      <div class="af-modal-card" role="document">
        <div class="af-header">
          <div class="af-title-wrap">
            <div class="af-kicker">✨ Tự Động Chuẩn Hóa Đề Thi</div>
            <h3 id="af-modal-title" class="af-title">Đã chuẩn hóa đề thi thành công</h3>
            <p id="af-modal-subtitle" class="af-subtitle"></p>
          </div>
          <button id="af-modal-close" type="button" class="af-close-btn" aria-label="Đóng">&times;</button>
        </div>
        <div id="af-modal-body" class="af-body"></div>
      </div>
    `;

    backdrop.addEventListener('click', function (e) {
      if (e.target === backdrop) {
        closeSummaryModal();
      }
    });

    document.body.appendChild(backdrop);

    const closeBtn = document.getElementById('af-modal-close');
    if (closeBtn) {
      closeBtn.addEventListener('click', closeSummaryModal);
    }

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        const el = document.getElementById(MODAL_ID);
        if (el && !el.classList.contains('af-hidden')) {
          closeSummaryModal();
        }
      }
    });

    return backdrop;
  }

  function closeSummaryModal() {
    const backdrop = document.getElementById(MODAL_ID);
    if (backdrop) {
      backdrop.classList.add('af-hidden');
    }
  }

  function openSummaryModal(result) {
    if (!result || !result.stats) return;
    lastFormatterResult = result;
    const backdrop = ensureModal();
    const s = result.stats;

    const titleEl = document.getElementById('af-modal-title');
    const subEl = document.getElementById('af-modal-subtitle');
    const bodyEl = document.getElementById('af-modal-body');

    if (titleEl) {
      titleEl.textContent = s.totalQuestions > 0
        ? `Chuẩn hóa hoàn tất (${s.totalQuestions} câu)`
        : 'Đã xử lý nội dung đề thi';
    }
    if (subEl) {
      const filePart = result.fileName ? `Tệp: ${result.fileName}` : 'Nguồn: Văn bản soạn thảo';
      const msText = typeof s.elapsedMs === 'number' ? ` • ${Math.max(1, Math.round(s.elapsedMs))} ms` : '';
      subEl.textContent = filePart + msText;
    }

    const sourceLabels = {
      star: 'Dấu * có sẵn',
      underline: 'Gạch chân',
      color: 'Chữ đỏ / Màu nổi bật',
      highlight: 'Tô nền Highlight',
      bold: 'In đậm đặc biệt',
      tableKey: 'Bảng / Khối đáp án cuối đề'
    };

    const sourceEntries = Object.entries(s.sources || {}).filter(([, count]) => count > 0);
    const sourceTagsHtml = sourceEntries.length > 0
      ? `<div class="af-source-tags">${sourceEntries.map(([k, count]) =>
          `<span class="af-source-tag">✓ ${escapeText(sourceLabels[k] || k)}: ${count} câu</span>`
        ).join('')}</div>`
      : '';

    const missingHtml = s.missingAnswerCount > 0
      ? `<div class="af-info-note">ℹ️ Có ${s.missingAnswerCount} câu chưa có đáp án đánh dấu trong file gốc (hệ thống giữ mặc định để vào làm bài ngay).</div>`
      : '';

    const essayHtml = s.essayRemovedCount > 0
      ? `<span class="af-pill">✂️ Đã bỏ ${s.essayRemovedCount} mục Tự luận</span>`
      : '';

    if (bodyEl) {
      bodyEl.innerHTML = `
        <div class="af-parts-grid">
          <div class="af-stat-box af-pink">
            <div class="af-stat-label">Phần I (4 lựa chọn)</div>
            <div class="af-stat-value">${s.part1Count} câu</div>
          </div>
          <div class="af-stat-box af-emerald">
            <div class="af-stat-label">Phần II (Đúng/Sai)</div>
            <div class="af-stat-value">${s.part2Count} câu</div>
          </div>
          <div class="af-stat-box af-amber">
            <div class="af-stat-label">Phần III (Trả lời ngắn)</div>
            <div class="af-stat-value">${s.part3Count} câu</div>
          </div>
        </div>

        <div class="af-media-strip">
          <span class="af-pill">∑ Công thức giữ nguyên: ${s.formulaCount}</span>
          <span class="af-pill">🖼️ Hình ảnh / Đồ thị: ${s.imageCount}</span>
          ${essayHtml}
        </div>

        <div class="af-source-box">
          <div>🎯 Tự động nhận diện đáp án: <strong>${s.recognizedCount}/${s.totalQuestions} câu</strong></div>
          ${sourceTagsHtml}
        </div>

        ${missingHtml}

        <div class="af-actions">
          <button id="af-btn-download-txt" type="button" class="af-btn af-btn-secondary">
            📥 Tải bản đề đã chuẩn hóa (.txt)
          </button>
          <button id="af-btn-start-exam" type="button" class="af-btn af-btn-primary">
            🚀 Tạo bài thi &amp; Vào làm ngay
          </button>
        </div>
      `;

      const startBtn = document.getElementById('af-btn-start-exam');
      const dlBtn = document.getElementById('af-btn-download-txt');
      if (startBtn) {
        startBtn.addEventListener('click', function () {
          closeSummaryModal();
          if (typeof window.saveCreatedExam === 'function') {
            window.saveCreatedExam(true);
          }
        });
      }
      if (dlBtn) {
        dlBtn.addEventListener('click', function () {
          downloadNormalizedTxt();
        });
      }
    }

    backdrop.classList.remove('af-hidden');
  }

  // =========================================================================
  // 2. HTML SANITIZATION & KATEX RE-RENDER HELPERS
  // =========================================================================
  function sanitizeImageDataOrHttps(url) {
    if (!url || typeof url !== 'string') return '';
    const trimmed = url.trim();
    if (/^data:image\/(?:png|jpeg|jpg|gif|webp|bmp)(?:;charset=[^;]+)?;base64,[a-zA-Z0-9+/=\s]+$/i.test(trimmed)) {
      return trimmed.replace(/\s+/g, '');
    }
    if (/^https?:\/\/[^\s"'<>]+$/i.test(trimmed)) {
      return trimmed;
    }
    return '';
  }

  function sanitizeFormulaImgStyle(rawStyle) {
    if (!rawStyle || typeof rawStyle !== 'string') return '';
    const out = [];
    const decls = rawStyle.split(';');
    for (let i = 0; i < decls.length; i++) {
      const part = decls[i].trim();
      if (!part) continue;
      const colonIdx = part.indexOf(':');
      if (colonIdx === -1) continue;
      const prop = part.slice(0, colonIdx).trim().toLowerCase();
      const val = part.slice(colonIdx + 1).trim();
      if (prop === 'height') {
        if (/^\d+(?:\.\d+)?(?:px|em|rem|pt)$/i.test(val) || /^calc\(\s*\d+(?:\.\d+)?\s*\*\s*\d+(?:\.\d+)?px\s*\)$/i.test(val)) {
          out.push(`height:${val}`);
        }
      } else if (prop === 'vertical-align') {
        if (/^(?:middle|baseline|sub|super|text-bottom|text-top|-?\d+(?:\.\d+)?(?:px|em|rem|%))$/i.test(val)) {
          out.push(`vertical-align:${val}`);
        }
      }
    }
    return out.length > 0 ? out.join(';') + ';' : '';
  }

  function sanitizeExamHtml(rawHtml) {
    if (rawHtml === null || rawHtml === undefined) return '';
    const str = String(rawHtml);
    if (!str) return '';

    const protectedMath = str.replace(/<(?![a-zA-Z/!])/g, '&lt;');
    let clean = protectedMath;

    if (window.DOMPurify && typeof window.DOMPurify.sanitize === 'function') {
      clean = window.DOMPurify.sanitize(protectedMath, {
        ALLOWED_TAGS: [
          'img', 'sup', 'sub', 'br', 'p', 'div', 'span',
          'b', 'strong', 'i', 'em', 'u',
          'table', 'thead', 'tbody', 'tfoot', 'tr', 'th', 'td'
        ],
        ALLOWED_ATTR: ['src', 'class', 'style', 'alt', 'colspan', 'rowspan'],
        ALLOW_DATA_ATTR: false,
        FORBID_TAGS: ['script', 'iframe', 'object', 'embed', 'svg', 'math', 'style', 'link', 'form', 'input'],
        FORBID_ATTR: ['onerror', 'onload', 'onclick', 'onmouseover', 'onfocus'],
        ALLOWED_URI_REGEXP: /^(?:https?:|data:image\/(?:png|jpeg|jpg|gif|webp|bmp)(?:;charset=[^;]+)?;base64,)/i
      });
    } else {
      clean = protectedMath
        .replace(/<\s*(script|iframe|object|embed|svg|math|style|link|form|input)[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi, '')
        .replace(/\bon\w+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '');
    }

    // Strip inline style from all elements except <img> (which is further whitelisted below)
    clean = clean.replace(/<(?!img\b)([a-zA-Z0-9]+)\b([^>]*)>/gi, function (_m, tag, attrs) {
      const strippedAttrs = attrs.replace(/\s+\bstyle\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '');
      return `<${tag}${strippedAttrs}>`;
    });

    clean = clean.replace(/<img\b([^>]*)>/gi, function (_full, attrs) {
      const srcMatch = attrs.match(/\bsrc\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
      const safeSrc = sanitizeImageDataOrHttps((srcMatch && (srcMatch[1] || srcMatch[2])) || '');
      if (!safeSrc) return '';
      const isIllus = /\b(?:exam-illustration|exam-figure)\b/i.test(attrs);
      const altMatch = attrs.match(/\balt\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
      const altVal = altMatch ? (altMatch[1] || altMatch[2] || '') : '';
      const altAttr = altVal ? ` alt="${escapeText(altVal)}"` : '';
      if (isIllus) {
        return `<img src="${escapeText(safeSrc)}" class="exam-illustration exam-figure"${altAttr}>`;
      }
      const styleMatch = attrs.match(/\bstyle\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
      const safeStyle = sanitizeFormulaImgStyle((styleMatch && (styleMatch[1] || styleMatch[2])) || '');
      return `<img src="${escapeText(safeSrc)}" class="inline-formula"${safeStyle ? ` style="${escapeText(safeStyle)}"` : ''}${altAttr}>`;
    });

    return clean;
  }

  function triggerKatexOnElement(targetEl) {
    if (!targetEl) return;
    if (typeof window.renderMathInElement === 'function') {
      try {
        window.renderMathInElement(targetEl, {
          delimiters: [
            { left: '$$', right: '$$', display: true },
            { left: '$', right: '$', display: false },
            { left: '\\(', right: '\\)', display: false },
            { left: '\\[', right: '\\]', display: true }
          ],
          throwOnError: false
        });
      } catch (e) { }
    }
  }

  // =========================================================================
  // 3. WORD EQUATION (OMML) -> LATEX CONVERTER
  // =========================================================================
  const OMML_SYMBOL_MAP = {
    '×': '\\times ', '÷': '\\div ', '±': '\\pm ', '∓': '\\mp ',
    '≤': '\\le ', '≥': '\\ge ', '≠': '\\ne ', '≈': '\\approx ', '≡': '\\equiv ',
    '∞': '\\infty ', '→': '\\to ', '⇒': '\\Rightarrow ', '⇔': '\\Leftrightarrow ',
    '←': '\\leftarrow ', '∈': '\\in ', '∉': '\\notin ', '⊂': '\\subset ',
    '⊆': '\\subseteq ', '∪': '\\cup ', '∩': '\\cap ', '∅': '\\emptyset ',
    '∀': '\\forall ', '∃': '\\exists ', '∂': '\\partial ', '∇': '\\nabla ',
    '⋅': '\\cdot ', '·': '\\cdot ', '°': '^\\circ ', '′': "'", '″': "''",
    'α': '\\alpha ', 'β': '\\beta ', 'γ': '\\gamma ', 'δ': '\\delta ',
    'ε': '\\varepsilon ', 'ζ': '\\zeta ', 'η': '\\eta ', 'θ': '\\theta ',
    'λ': '\\lambda ', 'μ': '\\mu ', 'ν': '\\nu ', 'ξ': '\\xi ',
    'π': '\\pi ', 'ρ': '\\rho ', 'σ': '\\sigma ', 'τ': '\\tau ',
    'φ': '\\varphi ', 'ϕ': '\\phi ', 'χ': '\\chi ', 'ψ': '\\psi ', 'ω': '\\omega ',
    'Δ': '\\Delta ', 'Σ': '\\Sigma ', 'Π': '\\Pi ', 'Ω': '\\Omega ', 'Φ': '\\Phi ',
    'ℝ': '\\mathbb{R}', 'ℤ': '\\mathbb{Z}', 'ℕ': '\\mathbb{N}', 'ℚ': '\\mathbb{Q}', 'ℂ': '\\mathbb{C}',
    '∑': '\\sum ', '∏': '\\prod ', '∫': '\\int ', '∬': '\\iint ', '∮': '\\oint ',
    '⊥': '\\perp ', '∥': '\\parallel ', '∠': '\\angle ', '△': '\\triangle ', '√': '\\sqrt'
  };

  function localName(node) {
    return node ? (node.localName || (node.nodeName ? node.nodeName.replace(/^.*:/, '') : '')) : '';
  }

  function directChildByLocal(node, name) {
    if (!node || !node.childNodes) return null;
    for (let i = 0; i < node.childNodes.length; i++) {
      const ch = node.childNodes[i];
      if (ch.nodeType === 1 && localName(ch) === name) return ch;
    }
    return null;
  }

  function directChildrenByLocal(node, name) {
    const out = [];
    if (!node || !node.childNodes) return out;
    for (let i = 0; i < node.childNodes.length; i++) {
      const ch = node.childNodes[i];
      if (ch.nodeType === 1 && localName(ch) === name) out.push(ch);
    }
    return out;
  }

  function getAttrAny(el, attrName) {
    if (!el || !el.attributes) return '';
    for (let i = 0; i < el.attributes.length; i++) {
      const a = el.attributes[i];
      if (a.localName === attrName || a.name === attrName || a.name.endsWith(':' + attrName)) {
        return a.value || '';
      }
    }
    return '';
  }

  function mapMathChars(raw) {
    let out = '';
    for (let i = 0; i < raw.length; i++) {
      const ch = raw[i];
      out += OMML_SYMBOL_MAP[ch] !== undefined ? OMML_SYMBOL_MAP[ch] : ch;
    }
    return out;
  }

  function ommlNodeToLatex(node) {
    if (!node) return '';
    if (node.nodeType === 3) return mapMathChars(node.nodeValue || '');
    if (node.nodeType !== 1) return '';

    const ln = localName(node);

    if (ln === 'rPr' || ln === 'ctrlPr' || ln === 'fPr' || ln === 'radPr' || ln === 'dPr' ||
        ln === 'naryPr' || ln === 'sSupPr' || ln === 'sSubPr' || ln === 'sSubSupPr' ||
        ln === 'mPr' || ln === 'funcPr' || ln === 'accPr' || ln === 'barPr' || ln === 'limLowPr' ||
        ln === 'limUppPr' || ln === 'eqArrPr' || ln === 'boxPr' || ln === 'oMathParaPr') {
      return '';
    }

    if (ln === 't') {
      return mapMathChars(node.textContent || '');
    }

    if (ln === 'r') {
      let txt = '';
      for (let i = 0; i < node.childNodes.length; i++) {
        txt += ommlNodeToLatex(node.childNodes[i]);
      }
      return txt;
    }

    if (ln === 'f') {
      const num = ommlNodeToLatex(directChildByLocal(node, 'num')).trim();
      const den = ommlNodeToLatex(directChildByLocal(node, 'den')).trim();
      const fPr = directChildByLocal(node, 'fPr');
      const fTypeEl = fPr ? directChildByLocal(fPr, 'type') : null;
      const fType = getAttrAny(fTypeEl, 'val');
      if (fType === 'noBar') return `\\binom{${num}}{${den}}`;
      return `\\frac{${num}}{${den}}`;
    }

    if (ln === 'rad') {
      const deg = ommlNodeToLatex(directChildByLocal(node, 'deg')).trim();
      const base = ommlNodeToLatex(directChildByLocal(node, 'e')).trim();
      return deg ? `\\sqrt[${deg}]{${base}}` : `\\sqrt{${base}}`;
    }

    if (ln === 'sSup') {
      const base = ommlNodeToLatex(directChildByLocal(node, 'e')).trim();
      const sup = ommlNodeToLatex(directChildByLocal(node, 'sup')).trim();
      return `${base}^{${sup}}`;
    }

    if (ln === 'sSub') {
      const base = ommlNodeToLatex(directChildByLocal(node, 'e')).trim();
      const sub = ommlNodeToLatex(directChildByLocal(node, 'sub')).trim();
      return `${base}_{${sub}}`;
    }

    if (ln === 'sSubSup') {
      const base = ommlNodeToLatex(directChildByLocal(node, 'e')).trim();
      const sub = ommlNodeToLatex(directChildByLocal(node, 'sub')).trim();
      const sup = ommlNodeToLatex(directChildByLocal(node, 'sup')).trim();
      return `${base}_{${sub}}^{${sup}}`;
    }

    if (ln === 'sPre') {
      const base = ommlNodeToLatex(directChildByLocal(node, 'e')).trim();
      const sub = ommlNodeToLatex(directChildByLocal(node, 'sub')).trim();
      const sup = ommlNodeToLatex(directChildByLocal(node, 'sup')).trim();
      return `{}_{${sub}}^{${sup}}${base}`;
    }

    if (ln === 'nary') {
      const nPr = directChildByLocal(node, 'naryPr');
      const chrEl = nPr ? directChildByLocal(nPr, 'chr') : null;
      const chr = getAttrAny(chrEl, 'val') || '∫';
      let op = '\\int';
      if (chr === '∑') op = '\\sum';
      else if (chr === '∏') op = '\\prod';
      else if (chr === '∬') op = '\\iint';
      else if (chr === '∮') op = '\\oint';
      else if (chr === '⋃') op = '\\bigcup';
      else if (chr === '⋂') op = '\\bigcap';
      const sub = ommlNodeToLatex(directChildByLocal(node, 'sub')).trim();
      const sup = ommlNodeToLatex(directChildByLocal(node, 'sup')).trim();
      const e = ommlNodeToLatex(directChildByLocal(node, 'e')).trim();
      return `${op}${sub ? `_{${sub}}` : ''}${sup ? `^{${sup}}` : ''} ${e}`;
    }

    if (ln === 'd') {
      const dPr = directChildByLocal(node, 'dPr');
      const begEl = dPr ? directChildByLocal(dPr, 'begChr') : null;
      const endEl = dPr ? directChildByLocal(dPr, 'endChr') : null;
      const begAttr = begEl ? getAttrAny(begEl, 'val') : '(';
      const endAttr = endEl ? getAttrAny(endEl, 'val') : ')';
      const escDelim = (d, fallback) => {
        if (d === '') return '.';
        if (d === '{') return '\\{';
        if (d === '}') return '\\}';
        if (d === '|') return '|';
        return d || fallback;
      };
      const beg = begEl ? escDelim(begAttr, '(') : '(';
      const end = endEl ? escDelim(endAttr, ')') : ')';
      const es = directChildrenByLocal(node, 'e');
      if (es.length === 1 && directChildByLocal(es[0], 'eqArr')) {
        const eqArr = directChildByLocal(es[0], 'eqArr');
        const rows = directChildrenByLocal(eqArr, 'e').map(r => ommlNodeToLatex(r).trim());
        return `\\left${beg} \\begin{aligned} ${rows.join(' \\\\ ')} \\end{aligned} \\right${end}`;
      }
      const inner = es.map(e => ommlNodeToLatex(e).trim()).join(', ');
      return `\\left${beg}${inner}\\right${end}`;
    }

    if (ln === 'eqArr') {
      const rows = directChildrenByLocal(node, 'e').map(r => ommlNodeToLatex(r).trim());
      return `\\begin{aligned} ${rows.join(' \\\\ ')} \\end{aligned}`;
    }

    if (ln === 'm') {
      const rows = directChildrenByLocal(node, 'mr').map(mr =>
        directChildrenByLocal(mr, 'e').map(cell => ommlNodeToLatex(cell).trim()).join(' & ')
      );
      return `\\begin{matrix} ${rows.join(' \\\\ ')} \\end{matrix}`;
    }

    if (ln === 'limLow') {
      const base = ommlNodeToLatex(directChildByLocal(node, 'e')).trim();
      const lim = ommlNodeToLatex(directChildByLocal(node, 'lim')).trim();
      const baseCmd = /^(lim|min|max|sup|inf)$/i.test(base) ? `\\${base.toLowerCase()}` : base;
      return `${baseCmd}_{${lim}}`;
    }

    if (ln === 'limUpp') {
      const base = ommlNodeToLatex(directChildByLocal(node, 'e')).trim();
      const lim = ommlNodeToLatex(directChildByLocal(node, 'lim')).trim();
      return `\\overset{${lim}}{${base}}`;
    }

    if (ln === 'func') {
      const fName = ommlNodeToLatex(directChildByLocal(node, 'fName')).trim();
      const arg = ommlNodeToLatex(directChildByLocal(node, 'e')).trim();
      const known = /^(sin|cos|tan|cot|sec|csc|arcsin|arccos|arctan|sinh|cosh|tanh|ln|log|exp|lim|det|gcd|max|min)$/i;
      const cleanName = fName.replace(/\s+/g, '');
      const cmd = known.test(cleanName) ? `\\${cleanName.toLowerCase()} ` : `${fName} `;
      return `${cmd}${arg}`;
    }

    if (ln === 'acc') {
      const accPr = directChildByLocal(node, 'accPr');
      const chrEl = accPr ? directChildByLocal(accPr, 'chr') : null;
      const chr = getAttrAny(chrEl, 'val');
      const base = ommlNodeToLatex(directChildByLocal(node, 'e')).trim();
      if (chr === '⃗' || chr === '→' || chr === '\u20D7') return `\\vec{${base}}`;
      if (chr === '^' || chr === '̂') return `\\hat{${base}}`;
      return `\\overline{${base}}`;
    }

    if (ln === 'bar') {
      const base = ommlNodeToLatex(directChildByLocal(node, 'e')).trim();
      return `\\overline{${base}}`;
    }

    let combined = '';
    for (let i = 0; i < node.childNodes.length; i++) {
      combined += ommlNodeToLatex(node.childNodes[i]);
    }
    return combined;
  }

  function findFirstOmmlRPr(node) {
    if (!node || node.nodeType !== 1) return null;
    if (localName(node) === 'rPr' && node.namespaceURI === W_NS) return node;
    for (let i = 0; i < node.childNodes.length; i++) {
      const found = findFirstOmmlRPr(node.childNodes[i]);
      if (found) return found;
    }
    return null;
  }

  function convertOmmlInDocument(xmlDoc) {
    let formulaCount = 0;
    const paras = Array.from(xmlDoc.getElementsByTagNameNS(M_NS, 'oMathPara'));
    paras.forEach(para => {
      if (!para.parentNode) return;
      const innerMaths = directChildrenByLocal(para, 'oMath');
      const latex = (innerMaths.length ? innerMaths : [para]).map(m => ommlNodeToLatex(m).trim()).filter(Boolean).join(' \\\\ ');
      if (!latex) return;
      const rEl = xmlDoc.createElementNS(W_NS, 'w:r');
      const sampleRPr = findFirstOmmlRPr(para);
      if (sampleRPr) rEl.appendChild(sampleRPr.cloneNode(true));
      const tEl = xmlDoc.createElementNS(W_NS, 'w:t');
      tEl.setAttribute('xml:space', 'preserve');
      tEl.textContent = ` $${latex}$ `;
      rEl.appendChild(tEl);
      para.parentNode.replaceChild(rEl, para);
      formulaCount++;
    });

    const singles = Array.from(xmlDoc.getElementsByTagNameNS(M_NS, 'oMath'));
    singles.forEach(om => {
      if (!om.parentNode) return;
      const latex = ommlNodeToLatex(om).trim();
      if (!latex) return;
      const rEl = xmlDoc.createElementNS(W_NS, 'w:r');
      const sampleRPr = findFirstOmmlRPr(om);
      if (sampleRPr) rEl.appendChild(sampleRPr.cloneNode(true));
      const tEl = xmlDoc.createElementNS(W_NS, 'w:t');
      tEl.setAttribute('xml:space', 'preserve');
      tEl.textContent = ` $${latex}$ `;
      rEl.appendChild(tEl);
      om.parentNode.replaceChild(rEl, om);
      formulaCount++;
    });

    return formulaCount;
  }

  // =========================================================================
  // 4. WORD XML STYLES, NUMBERING & RUN FORMATTING RESOLUTION
  // =========================================================================
  function parseStylesMap(stylesXmlStr) {
    const map = {};
    if (!stylesXmlStr) return map;
    try {
      const doc = new DOMParser().parseFromString(stylesXmlStr, 'application/xml');
      const styles = Array.from(doc.getElementsByTagNameNS(W_NS, 'style'));
      styles.forEach(st => {
        const id = getAttrAny(st, 'styleId');
        if (!id) return;
        const rPr = directChildByLocal(st, 'rPr');
        const pPr = directChildByLocal(st, 'pPr');
        map[id] = {
          basedOn: getAttrAny(directChildByLocal(st, 'basedOn'), 'val'),
          rPr: rPr || null,
          pPr: pPr || null
        };
      });
    } catch (e) { }
    return map;
  }

  function parseNumberingMap(numXmlStr) {
    const numToAbstract = {};
    const abstractLevels = {};
    if (!numXmlStr) return { numToAbstract, abstractLevels };
    try {
      const doc = new DOMParser().parseFromString(numXmlStr, 'application/xml');
      Array.from(doc.getElementsByTagNameNS(W_NS, 'abstractNum')).forEach(ab => {
        const abId = getAttrAny(ab, 'abstractNumId');
        if (!abId) return;
        abstractLevels[abId] = {};
        Array.from(ab.getElementsByTagNameNS(W_NS, 'lvl')).forEach(lvl => {
          const ilvl = getAttrAny(lvl, 'ilvl') || '0';
          const numFmt = getAttrAny(directChildByLocal(lvl, 'numFmt'), 'val') || 'decimal';
          const lvlText = getAttrAny(directChildByLocal(lvl, 'lvlText'), 'val') || '%1.';
          const start = parseInt(getAttrAny(directChildByLocal(lvl, 'start'), 'val') || '1', 10) || 1;
          abstractLevels[abId][ilvl] = { numFmt, lvlText, start };
        });
      });
      Array.from(doc.getElementsByTagNameNS(W_NS, 'num')).forEach(n => {
        const nId = getAttrAny(n, 'numId');
        const abId = getAttrAny(directChildByLocal(n, 'abstractNumId'), 'val');
        if (nId && abId) numToAbstract[nId] = abId;
      });
    } catch (e) { }
    return { numToAbstract, abstractLevels };
  }

  function formatNumberingLabel(lvlInfo, count) {
    const idx = Math.max(1, count);
    const fmt = (lvlInfo && lvlInfo.numFmt) || 'decimal';
    let token = String(idx);
    if (fmt === 'upperLetter') {
      token = String.fromCharCode(64 + (((idx - 1) % 26) + 1));
    } else if (fmt === 'lowerLetter') {
      token = String.fromCharCode(96 + (((idx - 1) % 26) + 1));
    }
    const tpl = (lvlInfo && lvlInfo.lvlText) || (fmt === 'lowerLetter' ? '%1)' : '%1.');
    return tpl.replace(/%\d+/g, token) + ' ';
  }

  function materializeWordNumbering(xmlDoc, numXmlStr) {
    if (!numXmlStr) return;
    const { numToAbstract, abstractLevels } = parseNumberingMap(numXmlStr);
    const counters = {};
    const paragraphs = Array.from(xmlDoc.getElementsByTagNameNS(W_NS, 'p'));
    paragraphs.forEach(p => {
      const pPr = directChildByLocal(p, 'pPr');
      if (!pPr) return;
      const numPr = directChildByLocal(pPr, 'numPr');
      if (!numPr) return;
      const numId = getAttrAny(directChildByLocal(numPr, 'numId'), 'val');
      const ilvl = getAttrAny(directChildByLocal(numPr, 'ilvl'), 'val') || '0';
      const abId = numToAbstract[numId];
      const lvlInfo = abId && abstractLevels[abId] ? abstractLevels[abId][ilvl] : null;
      if (!lvlInfo || lvlInfo.numFmt === 'bullet' || lvlInfo.numFmt === 'none') return;

      const cKey = `${numId}_${ilvl}`;
      counters[cKey] = counters[cKey] === undefined ? lvlInfo.start : counters[cKey] + 1;
      const labelText = formatNumberingLabel(lvlInfo, counters[cKey]);

      const rEl = xmlDoc.createElementNS(W_NS, 'w:r');
      const pRPr = directChildByLocal(pPr, 'rPr');
      if (pRPr) rEl.appendChild(pRPr.cloneNode(true));
      const tEl = xmlDoc.createElementNS(W_NS, 'w:t');
      tEl.setAttribute('xml:space', 'preserve');
      tEl.textContent = labelText;
      rEl.appendChild(tEl);

      if (pPr.nextSibling) p.insertBefore(rEl, pPr.nextSibling);
      else p.appendChild(rEl);
      pPr.removeChild(numPr);
    });
  }

  function extractRPrFeatures(rPrNode, out) {
    if (!rPrNode) return;
    const uEl = directChildByLocal(rPrNode, 'u');
    if (uEl) {
      const val = (getAttrAny(uEl, 'val') || 'single').toLowerCase();
      if (val && val !== 'none' && val !== '0' && val !== 'false') out.underline = true;
      else out.underline = false;
    }

    const bEl = directChildByLocal(rPrNode, 'b');
    if (bEl) {
      const val = (getAttrAny(bEl, 'val') || 'true').toLowerCase();
      out.bold = !(val === '0' || val === 'false' || val === 'off');
    }

    const colEl = directChildByLocal(rPrNode, 'color');
    if (colEl) {
      const val = (getAttrAny(colEl, 'val') || '').toUpperCase().replace(/^#/, '');
      if (val && val !== 'AUTO') out.color = val;
    }

    const hlEl = directChildByLocal(rPrNode, 'highlight');
    if (hlEl) {
      const val = (getAttrAny(hlEl, 'val') || '').toLowerCase();
      out.highlight = Boolean(val && val !== 'none' && val !== 'white');
    }

    const shdEl = directChildByLocal(rPrNode, 'shd');
    if (shdEl) {
      const fill = (getAttrAny(shdEl, 'fill') || '').toUpperCase();
      if (fill && fill !== 'AUTO' && fill !== 'FFFFFF' && fill !== 'NONE' && fill !== 'CLEAR') {
        out.shading = fill;
      }
    }
  }

  function resolveStyleChain(styleId, stylesMap, seen) {
    const res = { underline: false, bold: false, color: '', highlight: false, shading: '' };
    if (!styleId || !stylesMap[styleId]) return res;
    seen = seen || new Set();
    if (seen.has(styleId)) return res;
    seen.add(styleId);
    const st = stylesMap[styleId];
    if (st.basedOn) Object.assign(res, resolveStyleChain(st.basedOn, stylesMap, seen));
    if (st.rPr) extractRPrFeatures(st.rPr, res);
    if (st.pPr) {
      const shdEl = directChildByLocal(st.pPr, 'shd');
      if (shdEl) {
        const fill = (getAttrAny(shdEl, 'fill') || '').toUpperCase();
        if (fill && fill !== 'AUTO' && fill !== 'FFFFFF' && fill !== 'NONE' && fill !== 'CLEAR') {
          res.shading = fill;
        }
      }
    }
    return res;
  }

  function getRunEffectiveFormatting(runEl, pPrEl, stylesMap) {
    const fmt = { underline: false, bold: false, color: '', highlight: false, shading: '' };
    if (pPrEl) {
      const pStyleId = getAttrAny(directChildByLocal(pPrEl, 'pStyle'), 'val');
      if (pStyleId) Object.assign(fmt, resolveStyleChain(pStyleId, stylesMap));
      const pShd = directChildByLocal(pPrEl, 'shd');
      if (pShd) {
        const fill = (getAttrAny(pShd, 'fill') || '').toUpperCase();
        if (fill && fill !== 'AUTO' && fill !== 'FFFFFF' && fill !== 'NONE' && fill !== 'CLEAR') {
          fmt.shading = fill;
        }
      }
    }
    const rPr = directChildByLocal(runEl, 'rPr');
    if (rPr) {
      const rStyleId = getAttrAny(directChildByLocal(rPr, 'rStyle'), 'val');
      if (rStyleId) Object.assign(fmt, resolveStyleChain(rStyleId, stylesMap));
      extractRPrFeatures(rPr, fmt);
    }
    return fmt;
  }

  function isRedHex(hex) {
    if (!hex || !/^[0-9A-F]{6}$/i.test(hex)) return false;
    const r = parseInt(hex.slice(0, 2), 16);
    const g = parseInt(hex.slice(2, 4), 16);
    const b = parseInt(hex.slice(4, 6), 16);
    return r >= 150 && r > g * 1.7 && r > b * 1.7;
  }

  function isNeutralColor(hex) {
    if (!hex) return true;
    const u = hex.toUpperCase();
    return u === 'AUTO' || u === '000000' || u === 'FFFFFF' || u === '111111' || u === '222222' || u === '333333';
  }

  // =========================================================================
  // 5. SHARED PASSAGE HELPERS & XML TABLE PRE-PROCESSING
  // =========================================================================
  const SHARED_PASSAGE_START_RE = /^(?:(?:[IVX]+|\d+)\s*[\.\)]\s+)?(?:Read\s+the\s+following\s+(?:piece\s+of\s+news|(?:[\w-]+\s+){0,2}(?:advertisement|leaflet|passage|announcement|notice|text|email|letter|article|dialogue|extract|blog|report|brochure|poster|story|conversation|interview))\b|Mark\s+the\s+letter\s+A,\s*B,\s*C\s*,?\s*(?:or|and)\s+D\b|Put\s+the\s+verbs?\b|Give\s+the\s+correct\s+forms?\b|Complete\s+the\s+following\b|Rewrite\s+the\s+following\b|Đọc\s+(?:kỹ\s+)?(?:đoạn\s+văn|đoạn\s+trích|bài\s+đọc|ngữ\s+liệu|thông\s+tin)\b|Dựa\s+vào\s+(?:các\s+)?(?:thông\s+tin|đoạn)\b|Sử\s+dụng\s+(?:các\s+)?thông\s+tin\s+sau\b)/i;
  const QUESTION_RANGE_HEADER_RE = /^(?:C[aâ]u|B[aà]i|Questions?|Q)\s*\d+\s*(?:[-–—]|to|đến|tới)\s*(?:c[aâ]u\s*)?\d+/i;

  function isNumberedBlankLine(trimmed) {
    const s = String(trimmed || '').trim();
    if (!s) return false;
    return /^\(\s*\d{1,3}\s*\)/.test(s) || /^\d{1,3}\s*[\.\):]\s*(?:_{2,}|\.{3,})/.test(s);
  }

  function isSectionHeaderLine(trimmed) {
    const s = String(trimmed || '').trim();
    if (!s || /^(?:C[aâ]u|B[aà]i|Questions?|Q)\s*\d+\b/i.test(s)) return null;
    const m = s.match(/^(?:PHẦN|Phần|PHAN|Phan|PART|Part)\s+(III|3|II|2|I|1)\b[\.\:\-\s]*(.*)$/i);
    if (!m) return null;
    const tok = m[1].toUpperCase();
    const part = (tok === 'III' || tok === '3') ? 3 : ((tok === 'II' || tok === '2') ? 2 : 1);
    return { part, rest: (m[2] || '').trim() };
  }

  function extractPassageQuestionRange(leadLine) {
    const s = String(leadLine || '').trim();
    if (!s) return null;
    const patterns = [
      /\bfrom\s+(?:(?:questions?|blanks?|items?|c[aâ]u)\s+)?(\d{1,3})\s+to\s+(?:(?:questions?|blanks?|items?|c[aâ]u)\s+)?(\d{1,3})\b/i,
      /\btừ\s+(?:c[aâ]u\s+)?(\d{1,3})\s+(?:đến|tới)\s+(?:c[aâ]u\s+)?(\d{1,3})\b/i,
      /\b(?:questions?|blanks?|c[aâ]u)\s+(\d{1,3})\s*(?:[-–—]|to|đến|tới)\s*(?:c[aâ]u\s+)?(\d{1,3})\b/i
    ];
    for (let i = 0; i < patterns.length; i++) {
      const m = s.match(patterns[i]);
      if (m) {
        const start = parseInt(m[1], 10);
        const end = parseInt(m[2], 10);
        if (start >= 1 && end >= start && (end - start) <= 100) {
          return { start, end };
        }
      }
    }
    return null;
  }

  function isSharedPassageStart(trimmed) {
    const s = String(trimmed || '').trim();
    if (!s) return false;
    if (/^(?:C[aâ]u|B[aà]i|Question|Q)\s*\d+\s*[\.\:\)\-]?(?:\s|$)/i.test(s) && !QUESTION_RANGE_HEADER_RE.test(s)) {
      return false;
    }
    return SHARED_PASSAGE_START_RE.test(s);
  }

  function getElementPlainText(el) {
    if (!el) return '';
    let out = '';
    const walk = (node) => {
      if (node.nodeType === 3) {
        out += node.nodeValue || '';
        return;
      }
      if (node.nodeType !== 1) return;
      const ln = localName(node);
      if (ln === 'tab') {
        out += '\t';
        return;
      }
      if (ln === 'br' || ln === 'cr') {
        out += '\n';
        return;
      }
      if (ln === 't') {
        out += node.textContent || '';
        return;
      }
      for (let i = 0; i < node.childNodes.length; i++) {
        walk(node.childNodes[i]);
      }
      if (ln === 'p') out += '\n';
    };
    walk(el);
    return out.replace(/\n+/g, ' ').replace(/[ \t]+/g, ' ').trim();
  }

  function elementHasImage(el) {
    if (!el || el.nodeType !== 1) return false;
    return (
      el.getElementsByTagNameNS(W_NS, 'drawing').length > 0 ||
      el.getElementsByTagNameNS(W_NS, 'pict').length > 0 ||
      el.getElementsByTagName('v:imagedata').length > 0 ||
      el.getElementsByTagName('a:blip').length > 0
    );
  }

  function isBorderlessXmlTable(tblEl) {
    const tblPr = directChildByLocal(tblEl, 'tblPr');
    if (!tblPr) return true;
    const borders = directChildByLocal(tblPr, 'tblBorders');
    if (!borders) return true;
    const sides = ['top', 'bottom', 'left', 'right', 'insideH', 'insideV'];
    let hasVisibleBorder = false;
    sides.forEach(s => {
      const sideEl = directChildByLocal(borders, s);
      if (sideEl) {
        const val = (getAttrAny(sideEl, 'val') || '').toLowerCase();
        if (val && val !== 'none' && val !== 'nil') {
          hasVisibleBorder = true;
        }
      }
    });
    return !hasVisibleBorder;
  }

  function parseAnswerKeyTableRows(rows) {
    const keys = { part1: {}, part2: {}, part3: {}, flat: {} };
    if (!rows || rows.length === 0) return keys;

    const cleanCells = rows.map(tr =>
      directChildrenByLocal(tr, 'tc').map(tc => getElementPlainText(tc))
    );

    const assignKeyPair = (qNum, valStr) => {
      const v = String(valStr || '').trim();
      if (!qNum || !v) return;
      keys.flat[qNum] = v;
      if (/^[A-D]$/i.test(v)) {
        keys.part1[qNum] = v.toUpperCase();
      } else if (/^(?:[ĐDSFTđdsft][\s,\-\/|;]*){4}$/i.test(v)) {
        const arr = v.replace(/[^ĐDSFTđdsft]/g, '').toUpperCase().split('').map(c => c === 'Đ' || c === 'D' || c === 'T');
        keys.part2[qNum] = { a: arr[0], b: arr[1], c: arr[2], d: arr[3] };
      } else {
        const tfPairs = [...v.matchAll(/([a-d])\s*[\)\.\:\-]?\s*(Đúng|Sai|Đ|S|True|False|T|F)/gi)];
        if (tfPairs.length >= 2) {
          const tfObj = {};
          tfPairs.forEach(m => {
            const lbl = m[1].toLowerCase();
            const flag = m[2].toUpperCase();
            tfObj[lbl] = (flag === 'Đ' || flag === 'ĐÚNG' || flag === 'T' || flag === 'TRUE');
          });
          keys.part2[qNum] = tfObj;
        } else {
          keys.part3[qNum] = v;
        }
      }
    };

    // Case A: Horizontal grid e.g. Row 0 = [Câu, 1, 2, 3...], Row 1 = [Đáp án, A, C, D...]
    for (let r = 0; r + 1 < cleanCells.length; r++) {
      const r0 = cleanCells[r];
      const r1 = cleanCells[r + 1];
      if (r0.length >= 2 && r1.length === r0.length) {
        const numHits = r0.filter(c => /^(?:C[aâ]u\s*)?\d{1,3}$/i.test(c.trim())).length;
        const explicitHeaderGrid = numHits >= 1 && /^(?:C[aâ]u|STT|Question)/i.test((r0[0] || '').trim()) && /^(?:Đ[aá]p\s*[aá]n|Key)/i.test((r1[0] || '').trim());
        if (numHits >= 2 || explicitHeaderGrid) {
          for (let c = 0; c < r0.length; c++) {
            const nm = r0[c].match(/^(?:C[aâ]u\s*)?(\d{1,3})$/i);
            if (nm && r1[c]) {
              assignKeyPair(parseInt(nm[1], 10), r1[c]);
            }
          }
        }
      }
    }

    // Case B: Vertical pairs [Câu 1 | A | Câu 2 | C] or [1 | A | 2 | B]
    cleanCells.forEach(cells => {
      for (let c = 0; c + 1 < cells.length; c += 2) {
        const left = cells[c];
        const right = cells[c + 1];
        const nm = left.match(/^(?:C[aâ]u\s*)?(\d{1,3})[\.\:\)]?$/i);
        if (nm && right && !/^(?:C[aâ]u|Đ[aá]p\s*[aá]n|STT)$/i.test(right)) {
          assignKeyPair(parseInt(nm[1], 10), right);
        }
      }
      // Case C: Packed cells like "1.A" or "2-C" or "3: 1,33"
      cells.forEach(cell => {
        const m = cell.match(/^(?:C[aâ]u\s*)?(\d{1,3})\s*[\.\:\-\)]\s*(.+)$/i);
        if (m) {
          assignKeyPair(parseInt(m[1], 10), m[2]);
        }
      });
    });

    // Case D: Part 2 matrix with columns [Ý/Lệnh hỏi | Câu 1 | Câu 2] and rows a, b, c, d
    if (cleanCells.length >= 5) {
      const header = cleanCells[0];
      const qCols = [];
      header.forEach((h, cIdx) => {
        const hm = h.match(/(?:C[aâ]u\s*)?(\d{1,3})/i);
        if (hm) qCols.push({ cIdx, qNum: parseInt(hm[1], 10) });
      });
      if (qCols.length >= 1) {
        const tfRows = {};
        for (let r = 1; r < cleanCells.length; r++) {
          const first = (cleanCells[r][0] || '').trim().toLowerCase().replace(/[\)\.\:]/g, '');
          if (['a', 'b', 'c', 'd'].includes(first)) {
            qCols.forEach(({ cIdx, qNum }) => {
              const val = (cleanCells[r][cIdx] || '').trim().toUpperCase();
              if (/^(Đ|ĐÚNG|D|T|TRUE|S|SAI|F|FALSE)$/.test(val)) {
                tfRows[qNum] = tfRows[qNum] || {};
                tfRows[qNum][first] = (val === 'Đ' || val === 'ĐÚNG' || val === 'D' || val === 'T' || val === 'TRUE');
              }
            });
          }
        }
        Object.keys(tfRows).forEach(qNum => {
          keys.part2[Number(qNum)] = tfRows[qNum];
        });
      }
    }

    return keys;
  }

  function mergeExtractedKeyMaps(target, incoming) {
    Object.assign(target.part1, incoming.part1 || {});
    Object.assign(target.part2, incoming.part2 || {});
    Object.assign(target.part3, incoming.part3 || {});
    Object.assign(target.flat, incoming.flat || {});
  }

  function copyCellShadingToRuns(tcEl, xmlDoc) {
    const tcPr = directChildByLocal(tcEl, 'tcPr');
    const tcShd = tcPr ? directChildByLocal(tcPr, 'shd') : null;
    if (!tcShd) return;
    const fill = (getAttrAny(tcShd, 'fill') || '').toUpperCase();
    if (!fill || fill === 'AUTO' || fill === 'FFFFFF' || fill === 'NONE' || fill === 'CLEAR') return;

    Array.from(tcEl.getElementsByTagNameNS(W_NS, 'r')).forEach(r => {
      let rPr = directChildByLocal(r, 'rPr');
      if (!rPr) {
        rPr = xmlDoc.createElementNS(W_NS, 'w:rPr');
        r.insertBefore(rPr, r.firstChild);
      }
      if (!directChildByLocal(rPr, 'shd')) {
        rPr.appendChild(tcShd.cloneNode(true));
      }
    });
  }

  function unwrapParagraphsFromCell(tcEl, xmlDoc) {
    copyCellShadingToRuns(tcEl, xmlDoc);
    return directChildrenByLocal(tcEl, 'p');
  }

  function preprocessXmlTables(xmlDoc) {
    const body = xmlDoc.getElementsByTagNameNS(W_NS, 'body')[0];
    if (!body) return { part1: {}, part2: {}, part3: {}, flat: {} };

    const extractedTableKeys = { part1: {}, part2: {}, part3: {}, flat: {} };
    let inBottomAnswerSection = false;
    const children = Array.from(body.childNodes);

    children.forEach(node => {
      if (node.nodeType !== 1) return;
      const ln = localName(node);

      if (ln === 'p') {
        const txt = getElementPlainText(node);
        if (/^(?:BẢNG\s+ĐÁP\s*ÁN|ĐÁP\s*ÁN(?:\s+(?:CHI\s+TIẾT|THAM\s+KHẢO|PHẦN))?|HƯỚNG\s+DẪN\s+CHẤM|ANSWER\s+KEYS?)\b/i.test(txt)) {
          inBottomAnswerSection = true;
        }
        return;
      }

      if (ln !== 'tbl') return;

      const rows = directChildrenByLocal(node, 'tr');
      const tableText = getElementPlainText(node);

      // 1. Bottom Answer Key Table or Explicit Answer Grid Table
      const looksLikeAnswerGrid =
        inBottomAnswerSection ||
        (/^(?:C[aâ]u|STT)\b/i.test(tableText) && /\bĐ[aá]p\s*[aá]n\b/i.test(tableText) && tableText.length < 1800) ||
        (/^\s*(?:BẢNG\s+)?ĐÁP\s*ÁN\b/i.test(tableText) && !/Câu\s+\d+[\.\:]\s+\S{15,}/.test(tableText));

      if (looksLikeAnswerGrid) {
        const parsedKeys = parseAnswerKeyTableRows(rows);
        if (Object.keys(parsedKeys.flat).length > 0 || Object.keys(parsedKeys.part2).length > 0) {
          mergeExtractedKeyMaps(extractedTableKeys, parsedKeys);
          body.removeChild(node);
          return;
        }
      }

      // 2. 2-Column Layout Table with Image on one side & Question Stem/Options on the other
      const isTwoColLayout = rows.length >= 1 && rows.length <= 3 && rows.every(r => directChildrenByLocal(r, 'tc').length === 2);
      const borderless = isBorderlessXmlTable(node);
      if (isTwoColLayout && (borderless || rows.length === 1)) {
        const leftCells = [];
        const rightCells = [];
        rows.forEach(r => {
          const tcs = directChildrenByLocal(r, 'tc');
          if (tcs[0]) leftCells.push(tcs[0]);
          if (tcs[1]) rightCells.push(tcs[1]);
        });
        const leftHasImg = leftCells.some(elementHasImage);
        const rightHasImg = rightCells.some(elementHasImage);
        const leftTextLen = leftCells.map(getElementPlainText).join(' ').trim().length;
        const rightTextLen = rightCells.map(getElementPlainText).join(' ').trim().length;

        if ((rightHasImg && rightTextLen <= 60 && leftTextLen > 10) || (leftHasImg && leftTextLen <= 60 && rightTextLen > 10)) {
          const textCells = rightHasImg && rightTextLen <= 60 ? leftCells : rightCells;
          const imgCells = rightHasImg && rightTextLen <= 60 ? rightCells : leftCells;
          const textParas = [];
          textCells.forEach(tc => textParas.push(...unwrapParagraphsFromCell(tc, xmlDoc)));
          const imgParas = [];
          imgCells.forEach(tc => imgParas.push(...unwrapParagraphsFromCell(tc, xmlDoc)));

          // Place stem paragraphs first, then illustration paragraphs, then option paragraphs
          const stemParas = [];
          const optionParas = [];
          let hitOptions = false;
          textParas.forEach(p => {
            const pTxt = getElementPlainText(p);
            if (/^\*?\s*(?:[A-D]\s*[\.\)]|[a-d]\s*\))/.test(pTxt)) {
              hitOptions = true;
            }
            if (hitOptions) optionParas.push(p);
            else stemParas.push(p);
          });

          const ordered = [...stemParas, ...imgParas, ...optionParas];
          ordered.forEach(p => body.insertBefore(p.cloneNode(true), node));
          body.removeChild(node);
          return;
        }
      }

      // 3. Single-column framed box tables (advertisements, leaflets, notices, reading passages)
      const isSingleColBox = rows.length >= 1 && rows.every(r => directChildrenByLocal(r, 'tc').length === 1);
      if (isSingleColBox) {
        const hasMultipleParas = rows.some(r => directChildrenByLocal(directChildrenByLocal(r, 'tc')[0], 'p').length > 1) || rows.length > 1;
        const hasPassageCue = isSharedPassageStart(tableText) || /\(\s*\d{1,3}\s*\)\s*(?:_{2,}|\.{3,}|…)/.test(tableText);
        if (hasMultipleParas || hasPassageCue || rows.length === 1) {
          rows.forEach(r => {
            const tc = directChildrenByLocal(r, 'tc')[0];
            if (!tc) return;
            unwrapParagraphsFromCell(tc, xmlDoc).forEach(p => {
              body.insertBefore(p.cloneNode(true), node);
            });
          });
          body.removeChild(node);
          return;
        }
      }

      // 4. Borderless Option Grid Table (cells containing A., B., C., D. or a), b), c), d))
      if (borderless) {
        const allCellTexts = [];
        rows.forEach(r => directChildrenByLocal(r, 'tc').forEach(tc => allCellTexts.push(getElementPlainText(tc))));
        const optCellsCount = allCellTexts.filter(t => /^\*?\s*(?:[A-D]\s*[\.\)]|[a-d]\s*\))/.test(t)).length;
        if (optCellsCount >= 2) {
          rows.forEach(r => {
            directChildrenByLocal(r, 'tc').forEach(tc => {
              unwrapParagraphsFromCell(tc, xmlDoc).forEach(p => {
                body.insertBefore(p.cloneNode(true), node);
              });
            });
          });
          body.removeChild(node);
          return;
        }
      }
    });

    return extractedTableKeys;
  }

  // =========================================================================
  // 6. XML RUN FORMATTING ANSWER DETECTION & STAR (*) INJECTION
  // =========================================================================
  function collectParagraphRuns(pEl, stylesMap) {
    const pPr = directChildByLocal(pEl, 'pPr');
    const items = [];
    let offset = 0;

    const walk = (node) => {
      if (node.nodeType !== 1) return;
      const ln = localName(node);
      if (ln === 'pPr' || ln === 'bookmarkStart' || ln === 'bookmarkEnd') return;
      if (ln === 'r') {
        const fmt = getRunEffectiveFormatting(node, pPr, stylesMap);
        for (let i = 0; i < node.childNodes.length; i++) {
          const ch = node.childNodes[i];
          if (ch.nodeType !== 1) continue;
          const cln = localName(ch);
          if (cln === 't') {
            const txt = ch.textContent || '';
            if (txt.length > 0) {
              items.push({
                tNode: ch,
                text: txt,
                start: offset,
                end: offset + txt.length,
                fmt
              });
              offset += txt.length;
            }
          } else if (cln === 'tab') {
            items.push({ tNode: null, text: '\t', start: offset, end: offset + 1, fmt });
            offset += 1;
          } else if (cln === 'br' || cln === 'cr') {
            items.push({ tNode: null, text: '\n', start: offset, end: offset + 1, fmt });
            offset += 1;
          }
        }
        return;
      }
      for (let i = 0; i < node.childNodes.length; i++) {
        walk(node.childNodes[i]);
      }
    };

    walk(pEl);
    return {
      pEl,
      items,
      fullText: items.map(it => it.text).join('')
    };
  }

  function injectStarAtGlobalOffset(items, targetOffset) {
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      if (!it.tNode) continue;
      if (targetOffset >= it.start && targetOffset < it.end) {
        const localIdx = targetOffset - it.start;
        const val = it.tNode.textContent || '';
        if (val.slice(Math.max(0, localIdx - 2), localIdx).includes('*')) {
          return false;
        }
        it.tNode.textContent = val.slice(0, localIdx) + '*' + val.slice(localIdx);
        return true;
      }
    }
    return false;
  }

  function summarizeOptionSliceFormatting(items, startPos, endPos) {
    const markerEnd = Math.min(endPos, startPos + 3);
    let markerUnderline = false;
    let markerBold = false;
    let markerColor = '';
    let markerHighlight = false;
    let markerShading = '';

    let totalChars = 0;
    let underlineChars = 0;
    let boldChars = 0;
    let highlightChars = 0;
    let redChars = 0;
    const colorCounts = {};

    items.forEach(it => {
      const ovStart = Math.max(startPos, it.start);
      const ovEnd = Math.min(endPos, it.end);
      if (ovEnd <= ovStart) return;
      const sliceStr = it.text.slice(ovStart - it.start, ovEnd - it.start);
      const nonWsLen = sliceStr.replace(/\s+/g, '').length;
      if (nonWsLen === 0) return;

      const overlapsMarker = ovStart < markerEnd;
      if (overlapsMarker) {
        if (it.fmt.underline) markerUnderline = true;
        if (it.fmt.bold) markerBold = true;
        if (it.fmt.color && !isNeutralColor(it.fmt.color)) markerColor = it.fmt.color;
        if (it.fmt.highlight) markerHighlight = true;
        if (it.fmt.shading) markerShading = it.fmt.shading;
      }

      totalChars += nonWsLen;
      if (it.fmt.underline) underlineChars += nonWsLen;
      if (it.fmt.bold) boldChars += nonWsLen;
      if (it.fmt.highlight || it.fmt.shading) highlightChars += nonWsLen;
      if (it.fmt.color && !isNeutralColor(it.fmt.color)) {
        const c = it.fmt.color.toUpperCase();
        colorCounts[c] = (colorCounts[c] || 0) + nonWsLen;
        if (isRedHex(c)) redChars += nonWsLen;
      }
    });

    let dominantColor = '';
    let maxColorCnt = 0;
    Object.keys(colorCounts).forEach(c => {
      if (colorCounts[c] > maxColorCnt) {
        maxColorCnt = colorCounts[c];
        dominantColor = c;
      }
    });

    return {
      markerUnderline,
      markerBold,
      markerColor,
      markerHighlight: markerHighlight || Boolean(markerShading),
      totalChars,
      underlineRatio: totalChars > 0 ? underlineChars / totalChars : 0,
      boldRatio: totalChars > 0 ? boldChars / totalChars : 0,
      highlightRatio: totalChars > 0 ? highlightChars / totalChars : 0,
      redRatio: totalChars > 0 ? redChars / totalChars : 0,
      dominantColor: dominantColor || markerColor || ''
    };
  }

  const MCQ_PROSE_GUARD_RE = /(?:vị\s+trí|điểm|tại|góc|đỉnh|mặt(?:\s+phẳng)?|cạnh|đoạn|tia|đường(?:\s+thẳng|\s+tròn)?|tam\s+giác|tứ\s+giác|đa\s+giác|chất|hình|vật|nguồn|điện\s+tích|dung\s+dịch|nhóm|hợp\s+chất|nguyên\s+tố|ion|ống(?:\s+nghiệm)?|bình|phễu|cốc|đèn|khóa|cổng|mạch|cực|pha|xe|ô\s+tô|mô\s+tô|thuyền|tàu|người|trạm|nhà|nơi|khu\s+vực|miền|tập(?:\s+hợp)?|hàm(?:\s+số)?|đồ\s+thị|phương(?:\s+trình|\s+án)?|câu|đáp\s+án|ý|mục|phần|loại|dạng|trường\s+hợp|kí\s+hiệu|ký\s+hiệu|biển\s+báo|bước|lần|nhánh|vòng|hạt|vectơ|vector|lực|quả\s+cầu|viên\s+bi|con\s+lắc|lò\s+xo|dây|thanh|tấm|khối|hộp|tới|từ|qua|đến|về|với|và|hoặc|là|của|cho|ở|theo|giữa)\s+$/i;

  function countNetOpenParens(str, initialDepth) {
    let depth = Math.max(0, Number(initialDepth) || 0);
    const clean = String(str || '').replace(/@@(?:AF_TOK|AZOTA_IMG|AFIMG)_\d+@@/g, '');
    for (let i = 0; i < clean.length; i++) {
      if (clean[i] === '(') depth++;
      else if (clean[i] === ')') depth = Math.max(0, depth - 1);
    }
    return depth;
  }

  function extractValidLineMcqMarkers(lineStr, lineStartOpenParenDepth, allowQuestionPrefix) {
    const text = String(lineStr || '');
    const trimmedStartIdx = text.search(/\S/);
    if (trimmedStartIdx === -1) return [];

    const rawMatches = [...text.matchAll(/(?:^|(\s+))(\*?\s*[A-D]\*?\s*[\.\)\:])(?=\s|$|@@(?:AF_TOK|AZOTA_IMG|AFIMG)_|<img|<sup|<sub|\[IMG:|\$|\\\()/g)];
    if (rawMatches.length === 0) return [];

    const candidates = [];
    let prevAccepted = false;

    rawMatches.forEach(m => {
      const ws = m[1] || '';
      const marker = m[2] || '';
      const pos = m.index + ws.length;
      const mOpt = marker.match(/^(?:(\*)\s*([A-D])|([A-D])\s*(\*)|([A-D]))\s*([\.\)\:])$/);
      if (!mOpt) return;

      const label = (mOpt[2] || mOpt[3] || mOpt[5] || '').toUpperCase();
      const isStar = Boolean(mOpt[1] || mOpt[4]);
      const delim = mOpt[6];
      const before = text.slice(0, pos);

      if (delim === ')' && countNetOpenParens(before, lineStartOpenParenDepth) > 0) {
        return;
      }

      if (delim === ':' && pos > trimmedStartIdx) {
        return;
      }

      const isAtLineStart = pos === trimmedStartIdx;
      const prefixTrim = text.slice(trimmedStartIdx, pos).trim();
      const isAfterQPrefix = Boolean(allowQuestionPrefix) && (
        /^(?:C[aâ]u|B[aà]i|Question|Q)\s*\d+\s*[\.\:\)\-]?$/i.test(prefixTrim) ||
        /^\d{1,3}\s*[\.\)\:]$/.test(prefixTrim)
      );

      if (isAtLineStart || isAfterQPrefix) {
        if (MCQ_PROSE_GUARD_RE.test(before)) return;
        candidates.push({ pos, marker, label, isStar, delim, isLineStart: true });
        prevAccepted = true;
        return;
      }

      if (MCQ_PROSE_GUARD_RE.test(before)) return;

      const hasWideSpaceOrTab = ws.includes('\t') || ws.length >= 2;
      const hasPrevOptionSentenceEnd = prevAccepted && /[\.\;\?\!]\s*$|@@(?:AF_TOK|AZOTA_IMG|AFIMG)_\d+@@\s*$/i.test(before);
      if (isStar || hasWideSpaceOrTab || hasPrevOptionSentenceEnd) {
        candidates.push({ pos, marker, label, isStar, delim, isLineStart: false });
        prevAccepted = true;
      }
    });

    if (candidates.length === 0) return [];

    if (candidates.length >= 2) {
      if (!candidates[0].isLineStart) {
        if (candidates[0].label !== 'A') return [];
        for (let k = 1; k < candidates.length; k++) {
          if (candidates[k].label.charCodeAt(0) !== candidates[k - 1].label.charCodeAt(0) + 1) {
            return [];
          }
        }
      } else {
        const seq = [candidates[0]];
        for (let k = 1; k < candidates.length; k++) {
          if (candidates[k].label.charCodeAt(0) === seq[seq.length - 1].label.charCodeAt(0) + 1) {
            seq.push(candidates[k]);
          } else {
            break;
          }
        }
        return seq;
      }
    }

    return candidates;
  }

  function selectCanonicalMcqSequence(lineEntries) {
    let bestMatch = null;
    for (let startLine = 0; startLine < lineEntries.length; startLine++) {
      const startOpts = lineEntries[startLine].lineOptions;
      if (!startOpts || startOpts.length === 0) continue;
      for (let startOptIdx = 0; startOptIdx < startOpts.length; startOptIdx++) {
        if (startOpts[startOptIdx].label !== 'A') continue;

        let expectedCode = 65; // 'A'
        const matched = [];
        let validRun = true;

        for (let li = startLine; li < lineEntries.length && expectedCode <= 68; li++) {
          const opts = lineEntries[li].lineOptions;
          if (!opts || opts.length === 0) continue;

          const beginIdx = li === startLine ? startOptIdx : 0;
          if (opts[beginIdx].label.charCodeAt(0) !== expectedCode) {
            validRun = false;
            break;
          }
          for (let oi = beginIdx; oi < opts.length && expectedCode <= 68; oi++) {
            if (opts[oi].label.charCodeAt(0) === expectedCode) {
              matched.push({ lineIdx: li, optIdx: oi, opt: opts[oi] });
              expectedCode++;
            } else {
              validRun = false;
              break;
            }
          }
          if (!validRun) break;
        }

        if (matched.length >= 2 && matched[0].opt.label === 'A') {
          if (
            !bestMatch ||
            matched.length > bestMatch.matched.length ||
            (matched.length === bestMatch.matched.length && startLine > bestMatch.startLine)
          ) {
            bestMatch = { startLine, startOptIdx, matched };
          }
        }
      }
    }
    return bestMatch;
  }

  function detectAndMarkXmlAnswers(xmlDoc, stylesMap) {
    const body = xmlDoc.getElementsByTagNameNS(W_NS, 'body')[0];
    if (!body) return { sourcesByQuestion: {} };

    const paragraphs = directChildrenByLocal(body, 'p').map(p => collectParagraphRuns(p, stylesMap));
    const questionGroups = [];
    let currentGroup = null;
    let currentPart = 1;
    let inPassage = false;
    let stopped = false;

    paragraphs.forEach(pObj => {
      if (stopped) return;
      const trimmed = pObj.fullText.trim();
      if (!trimmed) return;

      if (/^(?:BẢNG\s+ĐÁP\s*ÁN|ANSWER\s+KEYS?|ĐÁP\s*ÁN\s+PHẦN\s*(?:III|3)|HƯỚNG\s+DẪN\s+CHẤM)\b/i.test(trimmed)) {
        currentGroup = null;
        inPassage = false;
        stopped = true;
        return;
      }
      if (/^(?:PHẦN|Phần)\s+(?:IV|4|TỰ\s*LUẬN)\b/i.test(trimmed)) {
        currentGroup = null;
        inPassage = false;
        stopped = true;
        return;
      }
      const sec = isSectionHeaderLine(trimmed);
      if (sec) {
        currentPart = sec.part;
        currentGroup = null;
        inPassage = Boolean(sec.rest && isSharedPassageStart(sec.rest));
        return;
      }
      if (isSharedPassageStart(trimmed)) {
        currentGroup = null;
        inPassage = true;
        return;
      }
      if (isNumberedBlankLine(trimmed) || QUESTION_RANGE_HEADER_RE.test(trimmed)) {
        return;
      }

      let qMatch = trimmed.match(/^(?:C[aâ]u|B[aà]i|Question|Q)\s*(\d+)\s*[\.\:\)\-]?(?:\s|$)/i);
      if (!qMatch) {
        const nm = trimmed.match(/^(\d{1,3})\s*(?:\.(?!\d)|[\)\:])\s+(\S.*)$/);
        if (nm && !/^(?:_{2,}|\.{3,})/.test(nm[2])) {
          const hasInlineOptA = /^\*?\s*A\s*[\.\)]/.test(nm[2]);
          if (!inPassage || hasInlineOptA) {
            qMatch = nm;
          }
        }
      }

      if (qMatch) {
        inPassage = false;
        currentGroup = {
          part: currentPart,
          origNum: parseInt(qMatch[1], 10),
          paragraphs: [pObj]
        };
        questionGroups.push(currentGroup);
      } else if (currentGroup) {
        currentGroup.paragraphs.push(pObj);
      }
    });

    const sourcesByQuestion = {};

    questionGroups.forEach((grp, gIdx) => {
      const optionCandidates = [];
      const tfCandidates = [];

      let openParenDepth = 0;
      grp.paragraphs.forEach((pObj, pIdx) => {
        const text = pObj.fullText;
        const trimmedStartIdx = text.search(/\S/);
        if (trimmedStartIdx === -1) return;

        // Find MCQ options A. B. C. D. with paren/prose guards
        const validMcq = extractValidLineMcqMarkers(text, openParenDepth, pIdx === 0);
        const endsWithSentencePunct = /[\.\:\?\!]\s*$/.test(text.trim());
        openParenDepth = endsWithSentencePunct ? 0 : countNetOpenParens(text, openParenDepth);

        const prefixBetween = validMcq.length > 0 ? text.slice(trimmedStartIdx, validMcq[0].pos).trim() : '';
        const isOnlyQPrefix = /^(?:C[aâ]u|B[aà]i|Question|Q)\s*\d+\s*[\.\:\)\-]?$/i.test(prefixBetween) || /^\d{1,3}\s*[\.\)\:]$/.test(prefixBetween);
        if (validMcq.length >= 2 || (validMcq.length === 1 && (validMcq[0].pos === trimmedStartIdx || isOnlyQPrefix))) {
          for (let k = 0; k < validMcq.length; k++) {
            const startPos = validMcq[k].pos;
            const endPos = k + 1 < validMcq.length ? validMcq[k + 1].pos : text.length;
            const slice = text.slice(startPos, endPos);
            const mLetter = slice.match(/^(\*?\s*)([A-D])(\*?\s*[\.\)\:])/);
            if (mLetter) {
              const letterOffset = startPos + mLetter[1].length;
              const hasStar = slice.slice(0, 4).includes('*');
              const fmtSummary = summarizeOptionSliceFormatting(pObj.items, startPos, endPos);
              optionCandidates.push({
                kind: 'mcq',
                label: mLetter[2].toUpperCase(),
                pIdx,
                pObj,
                letterOffset,
                hasStar,
                fmtSummary
              });
            }
          }
          return;
        }

        // Find TF statements a) b) c) d) or a. b. c. d.
        const tfMatches = [...text.matchAll(/(?:^|(\s+))(\*?\s*[a-d]\*?\s*[\)\.])(?!\d)/g)];
        const validTf = [];
        tfMatches.forEach(m => {
          const ws = m[1] || '';
          const marker = m[2] || '';
          const pos = m.index + ws.length;
          const hasStar = marker.includes('*');
          const cleanBoundary = pos === trimmedStartIdx || ws.length >= 2 || ws.includes('\t');
          if (hasStar || cleanBoundary) {
            validTf.push({ pos, marker });
          }
        });

        if (validTf.length >= 2 || (validTf.length === 1 && validTf[0].pos === trimmedStartIdx)) {
          for (let k = 0; k < validTf.length; k++) {
            const startPos = validTf[k].pos;
            const endPos = k + 1 < validTf.length ? validTf[k + 1].pos : text.length;
            const slice = text.slice(startPos, endPos);
            const mLetter = slice.match(/^(\*?\s*)([a-d])(\*?\s*[\)\.])(?:\s|$)/);
            if (mLetter) {
              const letterOffset = startPos + mLetter[1].length;
              const hasStar = slice.slice(0, 4).includes('*');
              const fmtSummary = summarizeOptionSliceFormatting(pObj.items, startPos, endPos);
              tfCandidates.push({
                kind: 'tf',
                label: mLetter[2].toLowerCase(),
                pObj,
                letterOffset,
                hasStar,
                fmtSummary
              });
            }
          }
        }
      });

      const classifyCandidateList = (candidates, isMcq) => {
        if (candidates.length < 2) return null;

        // Already has *
        const starred = candidates.filter(c => c.hasStar);
        if (starred.length > 0) {
          return 'star';
        }

        // Determine baseline formatting across all candidates in this question
        const colorFreq = {};
        candidates.forEach(c => {
          const col = c.fmtSummary.dominantColor || c.fmtSummary.markerColor || '';
          if (col && !isNeutralColor(col)) {
            colorFreq[col] = (colorFreq[col] || 0) + 1;
          }
        });
        let majorityColor = '';
        Object.keys(colorFreq).forEach(col => {
          if (colorFreq[col] >= Math.max(2, candidates.length - 1)) {
            majorityColor = col;
          }
        });

        const boldMarkerCount = candidates.filter(c => c.fmtSummary.markerBold).length;
        const boldBodyCount = candidates.filter(c => c.fmtSummary.boldRatio >= 0.6).length;
        const underlineCount = candidates.filter(c => c.fmtSummary.markerUnderline || c.fmtSummary.underlineRatio >= 0.5).length;

        const detectReason = (c) => {
          const f = c.fmtSummary;
          if (f.markerHighlight || f.highlightRatio >= 0.35) return 'highlight';
          if ((f.markerUnderline || f.underlineRatio >= 0.5) && (!isMcq || underlineCount < candidates.length)) {
            return 'underline';
          }
          const cCol = f.dominantColor || f.markerColor || '';
          if (isRedHex(f.markerColor) || isRedHex(f.dominantColor) || f.redRatio >= 0.2) {
            if (!isMcq || !isRedHex(majorityColor)) return 'color';
          }
          if (cCol && !isNeutralColor(cCol) && cCol !== majorityColor && (!isMcq || (colorFreq[cCol] || 0) === 1)) {
            return 'color';
          }
          if (f.markerBold && boldMarkerCount > 0 && boldMarkerCount < candidates.length) {
            return 'bold';
          }
          if (f.boldRatio >= 0.6 && boldBodyCount > 0 && boldBodyCount < candidates.length) {
            return 'bold';
          }
          return '';
        };

        let detectedSource = '';
        if (isMcq) {
          let chosen = null;
          let chosenReason = '';
          for (let i = 0; i < candidates.length; i++) {
            const reason = detectReason(candidates[i]);
            if (reason) {
              chosen = candidates[i];
              chosenReason = reason;
              break;
            }
          }
          if (chosen) {
            injectStarAtGlobalOffset(chosen.pObj.items, chosen.letterOffset);
            detectedSource = chosenReason;
          }
        } else {
          // Part 2 TF: multiple statements can be True
          candidates.forEach(c => {
            const reason = detectReason(c);
            if (reason) {
              injectStarAtGlobalOffset(c.pObj.items, c.letterOffset);
              if (!detectedSource) detectedSource = reason;
            }
          });
        }
        return detectedSource || null;
      };

      // Filter XML MCQ option candidates through the canonical A->B->C->D sequence validator
      let canonicalMcqCandidates = [];
      if (optionCandidates.length >= 2) {
        const groupedByPIdx = new Map();
        optionCandidates.forEach(c => {
          if (!groupedByPIdx.has(c.pIdx)) groupedByPIdx.set(c.pIdx, []);
          groupedByPIdx.get(c.pIdx).push(c);
        });
        const entries = Array.from(groupedByPIdx.keys()).sort((a, b) => a - b).map(k => ({ lineOptions: groupedByPIdx.get(k) }));
        const seq = selectCanonicalMcqSequence(entries);
        if (seq) {
          canonicalMcqCandidates = seq.matched.map(m => m.opt);
        }
      }

      const mcqSrc = canonicalMcqCandidates.length >= 2 ? classifyCandidateList(canonicalMcqCandidates, true) : null;
      const tfSrc = tfCandidates.length >= 2 ? classifyCandidateList(tfCandidates, false) : null;
      const key = `${grp.part}:${grp.origNum}:${gIdx}`;
      if (mcqSrc) sourcesByQuestion[key] = mcqSrc;
      else if (tfSrc) sourcesByQuestion[key] = tfSrc;
    });

    return { sourcesByQuestion };
  }

  // =========================================================================
  // 7. DOM SERIALIZATION AFTER MAMMOTH & NORMALIZATION ENGINE (3 PARTS)
  // =========================================================================
  function getImageDimensions(dataUrl) {
    return new Promise(resolve => {
      if (!dataUrl || typeof dataUrl !== 'string') {
        resolve({ width: 0, height: 0 });
        return;
      }
      try {
        const img = new Image();
        img.onload = () => resolve({
          width: Number(img.naturalWidth || img.width || 0),
          height: Number(img.naturalHeight || img.height || 0)
        });
        img.onerror = () => resolve({ width: 0, height: 0 });
        img.src = dataUrl;
      } catch (e) {
        resolve({ width: 0, height: 0 });
      }
    });
  }

  function serializeMammothNode(node, insideCell) {
    if (!node) return '';
    if (node.nodeType === 3) return node.nodeValue || '';
    if (node.nodeType !== 1) return '';

    const tag = node.tagName.toUpperCase();
    if (tag === 'IMG') {
      const src = sanitizeImageDataOrHttps(node.getAttribute('src') || '');
      if (!src) return '';
      const rawCls = node.getAttribute('class') || '';
      const isIllus = /\b(?:exam-illustration|exam-figure)\b/i.test(rawCls);
      if (isIllus) {
        return `<img src="${src}" class="exam-illustration exam-figure">`;
      }
      const safeStyle = sanitizeFormulaImgStyle(node.getAttribute('style') || '');
      return `<img src="${src}" class="inline-formula"${safeStyle ? ` style="${escapeText(safeStyle)}"` : ''}>`;
    }
    if (tag === 'BR') return '\n';

    if (tag === 'TABLE') {
      // Preserve real data tables as compact single-line <table>...</table> markup
      const clone = node.cloneNode(true);
      clone.querySelectorAll('script,style,iframe,svg').forEach(el => el.remove());
      const rowsHtml = Array.from(clone.querySelectorAll('tr')).map(tr => {
        const cellsHtml = Array.from(tr.children)
          .filter(c => c.tagName === 'TD' || c.tagName === 'TH')
          .map(cell => {
            const cTag = cell.tagName.toLowerCase();
            const cs = cell.getAttribute('colspan');
            const rs = cell.getAttribute('rowspan');
            const attrs = (cs ? ` colspan="${escapeText(cs)}"` : '') + (rs ? ` rowspan="${escapeText(rs)}"` : '');
            const innerCell = Array.from(cell.childNodes).map(ch => serializeMammothNode(ch, true)).join('').replace(/\n+/g, ' ').trim();
            return `<${cTag}${attrs}>${innerCell}</${cTag}>`;
          }).join('');
        return `<tr>${cellsHtml}</tr>`;
      }).join('');
      return `\n<table class="exam-table-safe"><tbody>${rowsHtml}</tbody></table>\n`;
    }

    let inner = '';
    const nextInside = insideCell || tag === 'TD' || tag === 'TH';
    node.childNodes.forEach(ch => {
      inner += serializeMammothNode(ch, nextInside);
    });

    if (tag === 'SUP') return inner.trim() ? `<sup>${inner}</sup>` : inner;
    if (tag === 'SUB') return inner.trim() ? `<sub>${inner}</sub>` : inner;
    if (tag === 'U') return `[[U_START]]${inner}[[U_END]]`;
    if (tag === 'TD' || tag === 'TH') return inner.replace(/\n+/g, ' ').trim() + '\t';
    if (tag === 'P' || tag === 'LI' || tag === 'DIV' || tag === 'TR' || /^H[1-6]$/.test(tag)) {
      return insideCell ? (inner + ' ') : (inner + '\n');
    }
    return inner;
  }

  function normalizeUnicodeText(str) {
    if (!str) return '';
    let s = String(str);
    if (typeof s.normalize === 'function') s = s.normalize('NFC');
    s = s.replace(/\r\n|\r|\u2028|\u2029|\u0085/g, '\n');
    s = s.replace(/[\u200B-\u200D\uFEFF\u2060]/g, '');
    s = s.replace(/[\u00A0\u1680\u2000-\u200A\u202F\u205F\u3000]/g, ' ');
    s = s
      .replace(/[\u201C\u201D\u201E\u201F\u00AB\u00BB\uFF02]/g, '"')
      .replace(/[\u2018\u2019\u201A\u201B\uFF07]/g, "'")
      .replace(/[\uFF0A\u2217\u2731]/g, '*')
      .replace(/\uFF0E/g, '.')
      .replace(/\uFF1A/g, ':')
      .replace(/\uFF08/g, '(')
      .replace(/\uFF09/g, ')')
      .replace(/\uFF0C/g, ',')
      .replace(/[\u2044\u2215\uFF0F]/g, '/')
      .replace(/[\u2212\u2013\u2014\uFE63\uFF0D]/g, '-');
    return s;
  }

  function stripEssayBlocks(rawText) {
    let removedCount = 0;
    const essayRegex = /(?:^|\n)[ \t]*(?:(?:PHẦN|Phần|PHAN|Phan)\s+(?:(?:IV|4|[IVX]+)?[\.\):\-\s]+)?TỰ\s*LUẬN\b|(?:IV|4)[\.\):\-\s]+TỰ\s*LUẬN\b|(?:B|II)[\.\):\-]\s*TỰ\s*LUẬN(?=\s*(?:$|[\n\(\[\-:\.]))|TỰ\s*LUẬN(?=\s*(?:$|[\n\(\[\-:\.])))[\s\S]*?(?=(?:\n[ \t]*(?:ANSWER\s+KEYS?|BẢNG\s+ĐÁP\s*ÁN|ĐÁP\s*ÁN\s+PHẦN\s*(?:III|3|TRẢ\s*LỜI\s*NGẮN)|PHẦN\s*(?:I|II|III|1|2|3)\b))|$)/gi;
    const cleaned = rawText.replace(essayRegex, (full) => {
      const firstLine = full.trim().split('\n')[0].trim();
      if (!/^(?:PHẦN|Phần|PHAN|Phan|IV|4|B|II)\b/i.test(firstLine) && firstLine.length > 60) {
        return full;
      }
      removedCount++;
      return '\n';
    });
    return { text: cleaned, essayRemovedCount: removedCount };
  }

  function parseBottomAnswerTextBlock(keyText) {
    const out = { part1: {}, part2: {}, part3: {}, flat: {}, sequential: [] };
    if (!keyText) return out;
    let activePart = 0;
    const lines = keyText.split(/[\n|;\t]+/);
    lines.forEach(seg => {
      let cleanSeg = seg.trim();
      if (!cleanSeg) return;

      const secMatch = cleanSeg.match(/^(?:PHẦN|Phần|PHAN|Phan)\s+(III|3|II|2|I|1)\s*[\.\:\-]?\s*(.*)$/i);
      if (secMatch) {
        const pTok = secMatch[1].toUpperCase();
        activePart = (pTok === 'III' || pTok === '3') ? 3 : ((pTok === 'II' || pTok === '2') ? 2 : 1);
        cleanSeg = (secMatch[2] || '').trim();
        if (!cleanSeg) return;
      }

      const expanded = cleanSeg
        .replace(/(\S+)\s+(?=(?:C[aâ]u\s*)?\d+\s*(?:[\.\:\)]|\-\s*)\s*\S)/gi, (m, prev) => {
          if (/^(?:C[aâ]u|\d+[\.\:\)\-]?|[+\-\/])$/i.test(prev)) return m;
          return `${prev}\n`;
        })
        .split('\n');

      expanded.forEach(rawLine => {
        const line = rawLine.trim();
        if (!line) return;
        const m = line.match(/^(?:C[aâ]u\s*)?(\d{1,3})\s*(?:[\.\:\)\-]\s*|\s+(?=[A-Da-dĐSđs+\-\d]))(.+)$/i);
        if (!m) return;
        const qNum = parseInt(m[1], 10);
        const val = m[2].trim();
        out.flat[qNum] = val;
        out.sequential.push({ keyNum: qNum, val });

        if (activePart === 3) {
          out.part3[qNum] = val;
        } else if ((activePart === 1 || activePart === 0) && /^[A-D]$/i.test(val)) {
          out.part1[qNum] = val.toUpperCase();
        } else if (/^(?:[ĐDSFTđdsft][\s,\-\/|;]*){4}$/i.test(val)) {
          const arr = val.replace(/[^ĐDSFTđdsft]/g, '').toUpperCase().split('').map(c => c === 'Đ' || c === 'D' || c === 'T');
          out.part2[qNum] = { a: arr[0], b: arr[1], c: arr[2], d: arr[3] };
        } else {
          const tfPairs = [...val.matchAll(/([a-d])\s*[\)\.\:\-]?\s*(Đúng|Sai|Đ|S|True|False|T|F)/gi)];
          if (tfPairs.length >= 2) {
            const tfObj = {};
            tfPairs.forEach(pm => {
              const fl = pm[2].toUpperCase();
              tfObj[pm[1].toLowerCase()] = (fl === 'Đ' || fl === 'ĐÚNG' || fl === 'T' || fl === 'TRUE');
            });
            out.part2[qNum] = tfObj;
          } else {
            out.part3[qNum] = val;
          }
        }
      });
    });
    return out;
  }

  function normalizeExamContent(rawInput, options) {
    const startMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const opts = options || {};
    const xmlTableKeys = opts.xmlTableKeys || { part1: {}, part2: {}, part3: {}, flat: {} };
    const xmlSourcesByQuestion = opts.xmlSourcesByQuestion || {};
    const ommlFormulaCount = Number(opts.ommlFormulaCount || 0);

    let normalized = normalizeUnicodeText(rawInput);
    if (!normalized.trim()) {
      return {
        normalizedText: '',
        stats: {
          totalQuestions: 0, part1Count: 0, part2Count: 0, part3Count: 0,
          formulaCount: ommlFormulaCount, imageCount: 0, essayRemovedCount: 0,
          recognizedCount: 0, missingAnswerCount: 0, sources: {}, elapsedMs: 1
        }
      };
    }

    // Protect safe <img> and <table> tokens before regex manipulation
    const tokens = [];
    const pushToken = (html) => {
      const idx = tokens.length;
      tokens.push(html);
      return `@@AF_TOK_${idx}@@`;
    };
    const restoreTokens = (s) => {
      return String(s || '').replace(/@@AF_TOK_(\d+)@@/g, (_m, iStr) => {
        const tok = tokens[Number(iStr)];
        return tok !== undefined ? tok : '';
      });
    };

    // Sanitize whole input HTML elements first while preserving text & line breaks
    normalized = normalized.replace(/<img\b([^>]*)>/gi, (full, attrs) => {
      const srcMatch = attrs.match(/\bsrc\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
      const safeSrc = sanitizeImageDataOrHttps((srcMatch && (srcMatch[1] || srcMatch[2])) || '');
      if (!safeSrc) return '';
      const isIllus = /\b(?:exam-illustration|exam-figure)\b/i.test(attrs);
      if (isIllus) {
        return pushToken(`<img src="${safeSrc}" class="exam-illustration exam-figure">`);
      }
      const styleMatch = attrs.match(/\bstyle\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
      const safeStyle = sanitizeFormulaImgStyle((styleMatch && (styleMatch[1] || styleMatch[2])) || '');
      return pushToken(`<img src="${safeSrc}" class="inline-formula"${safeStyle ? ` style="${escapeText(safeStyle)}"` : ''}>`);
    });

    normalized = normalized.replace(/\[IMG:\s*([^\]]+)\]/gi, (_full, rawUrl) => {
      const safeSrc = sanitizeImageDataOrHttps(rawUrl || '');
      if (!safeSrc) return '';
      return pushToken(`[IMG:${safeSrc}]`);
    });

    normalized = normalized.replace(/<table\b[^>]*>[\s\S]*?<\/table>/gi, (tblHtml) => {
      // Only protect genuine data tables that aren't question wrappers
      if (/Câu\s*\d+/i.test(tblHtml)) return tblHtml;
      return pushToken(sanitizeExamHtml(tblHtml));
    });

    normalized = normalized.replace(/<sup\b[^>]*>([\s\S]*?)<\/sup>/gi, (_m, inner) => pushToken(`<sup>${sanitizeExamHtml(inner)}</sup>`));
    normalized = normalized.replace(/<sub\b[^>]*>([\s\S]*?)<\/sub>/gi, (_m, inner) => pushToken(`<sub>${sanitizeExamHtml(inner)}</sub>`));

    // Strip any dangerous tags/attributes in raw pasted text (XSS hardening)
    normalized = normalized
      .replace(/<\s*(script|iframe|object|embed|svg|math|style|link|form|input)[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi, '')
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<\/(?:td|th)>/gi, '\t')
      .replace(/<\/(?:p|div|li|tr|h[1-6])>/gi, '\n')
      .replace(/<\/?[a-zA-Z][^>]*>/g, '');

    // Strip Tự luận (Essay) sections
    const { text: withoutEssay, essayRemovedCount } = stripEssayBlocks(normalized);
    let bodyText = withoutEssay;

    // Extract bottom answer key block
    const bottomBlockRe = /(?:^|\n)[ \t]*(?:ANSWER\s+KEYS?(?:\s*[\(\-–—][^\n]*?)?|BẢNG\s+ĐÁP\s*ÁN(?:\s+PHẦN\s*(?:III|3|TRẢ\s*LỜI\s*NGẮN))?|ĐÁP\s*ÁN(?:\s+(?:CHI\s+TIẾT|THAM\s+KHẢO|PHẦN\s*(?:III|3|TRẢ\s*LỜI\s*NGẮN)))?)\s*[:\-]?\s*(?:\n|\s+)([\s\S]*)$/i;
    const mBottom = bodyText.match(bottomBlockRe);
    let bottomParsed = { part1: {}, part2: {}, part3: {}, flat: {}, sequential: [] };
    if (mBottom) {
      bottomParsed = parseBottomAnswerTextBlock(mBottom[1]);
      bodyText = bodyText.slice(0, mBottom.index).trim();
    }

    const mergedKeys = {
      part1: { ...(xmlTableKeys.part1 || {}), ...(bottomParsed.part1 || {}) },
      part2: { ...(xmlTableKeys.part2 || {}), ...(bottomParsed.part2 || {}) },
      part3: { ...(xmlTableKeys.part3 || {}), ...(bottomParsed.part3 || {}) },
      flat: { ...(xmlTableKeys.flat || {}), ...(bottomParsed.flat || {}) },
      sequential: bottomParsed.sequential || []
    };

    // Parse blocks, shared reading passages, and preserve original section context
    const rawLines = bodyText.split('\n');
    const blocks = [];
    let curBlock = null;
    let hintPart = 0;
    let collectingPassage = null;
    let activePassage = null;
    let passageSeq = 0;
    let lastQNum = 0;

    rawLines.forEach(line => {
      const trimmed = line.trim();
      if (!trimmed) return;

      const sec = isSectionHeaderLine(trimmed);
      if (sec) {
        if (curBlock) {
          blocks.push(curBlock);
          curBlock = null;
        }
        hintPart = sec.part;
        collectingPassage = null;
        activePassage = null;
        if (sec.rest && isSharedPassageStart(sec.rest)) {
          collectingPassage = {
            id: 'p_' + (++passageSeq),
            partHint: hintPart,
            range: extractPassageQuestionRange(sec.rest),
            shiftOffset: null,
            lines: [sec.rest]
          };
        }
        return;
      }

      if (isSharedPassageStart(trimmed)) {
        if (collectingPassage && !curBlock) {
          collectingPassage.lines.push(trimmed);
          if (!collectingPassage.range) {
            collectingPassage.range = extractPassageQuestionRange(trimmed);
          }
          return;
        }
        if (curBlock) {
          blocks.push(curBlock);
          curBlock = null;
        }
        activePassage = null;
        collectingPassage = {
          id: 'p_' + (++passageSeq),
          partHint: hintPart,
          range: extractPassageQuestionRange(trimmed),
          shiftOffset: null,
          lines: [trimmed]
        };
        return;
      }

      if (isNumberedBlankLine(trimmed) || QUESTION_RANGE_HEADER_RE.test(trimmed)) {
        if (collectingPassage) collectingPassage.lines.push(trimmed);
        else if (curBlock) curBlock.lines.push(line);
        return;
      }

      let qm = null;
      if (!QUESTION_RANGE_HEADER_RE.test(trimmed)) {
        qm = trimmed.match(/^(?:C[aâ]u|B[aà]i|Question|Q)\s*(\d+)\s*[\.\:\)\-]?\s*(.*)$/i);
      }
      if (!qm) {
        const nm = trimmed.match(/^(\d{1,3})\s*(?:\.(?!\d)|[\)\:])\s*(.+)$/);
        if (nm) {
          const cand = parseInt(nm[1], 10);
          const rest = (nm[2] || '').trim();
          const looksLikeBlank = /^(?:_{2,}|\.{3,})/.test(rest);
          if (!looksLikeBlank) {
            if (collectingPassage) {
              const rangeMatch = collectingPassage.range && cand === collectingPassage.range.start;
              const noRangeMatch = !collectingPassage.range && (
                hintPart === 3 ? (cand === lastQNum + 1 || cand === 1) : /^\*?\s*A\s*[\.\)]/.test(rest)
              );
              if (rangeMatch || noRangeMatch) qm = nm;
            } else if (!curBlock || cand === curBlock.origNum + 1 || cand === 1) {
              qm = nm;
            }
          }
        }
      }

      if (qm) {
        if (curBlock) blocks.push(curBlock);
        const origNum = parseInt(qm[1], 10);
        lastQNum = origNum;
        if (collectingPassage) {
          activePassage = collectingPassage;
          collectingPassage = null;
        }
        let attachedPassage = null;
        if (activePassage) {
          if (activePassage.range) {
            if (activePassage.shiftOffset === null) {
              activePassage.shiftOffset = (origNum >= activePassage.range.start && origNum <= activePassage.range.end)
                ? 0
                : (origNum === 1 ? (1 - activePassage.range.start) : 0);
            }
            const adjStart = activePassage.range.start + activePassage.shiftOffset;
            const adjEnd = activePassage.range.end + activePassage.shiftOffset;
            if (origNum >= adjStart && origNum <= adjEnd) {
              attachedPassage = activePassage;
            } else {
              activePassage = null;
            }
          } else if (activePassage.partHint === hintPart) {
            attachedPassage = activePassage;
          } else {
            activePassage = null;
          }
        }
        curBlock = {
          origNum,
          hintPart,
          passage: attachedPassage,
          lines: [qm[2] || '']
        };
      } else if (collectingPassage) {
        collectingPassage.lines.push(trimmed);
      } else if (curBlock) {
        curBlock.lines.push(line);
      }
    });
    if (curBlock) blocks.push(curBlock);

    if (blocks.length === 0 && bodyText.trim()) {
      blocks.push({ origNum: 1, hintPart: 0, lines: bodyText.split('\n') });
    }

    const questions = [];

    blocks.forEach((blk, bIdx) => {
      const stemLines = [];
      let mcqOptions = [];
      let tfStatements = [];
      let explicitKey = '';
      let inlineShort = '';
      let inSol = false;

      const bodyLines = [];
      blk.lines.forEach(rawLine => {
        const line = rawLine.trim();
        if (!line) return;
        if (/^(?:L[ờo]i\s*gi[ảa]i|H[ưu][ớo]ng\s*d[ẫa]n\s*gi[ảa]i|Gi[ảa]i\s*th[ií]ch|HDG)\s*[:\.]/i.test(line)) {
          inSol = true;
          return;
        }
        const ansMatch = line.match(/^(?:Đ[aá]p\s*[aá]n(?:\s*đ[uú]ng)?|Đ[aá]p\s*s[oố]|Ch[oọ]n|Key)\s*[:\.\-]\s*(.+)$/i);
        if (ansMatch) {
          const v = ansMatch[1].trim();
          if (/^[A-D]\b/i.test(v)) explicitKey = v.charAt(0).toUpperCase();
          else inlineShort = v;
          inSol = true;
          return;
        }
        if (inSol) return;
        bodyLines.push(line);
      });

      // Tier 1 + Tier 2: detect canonical A->B->C->D MCQ sequence and preserve all stem text/images above it
      let openParenDepth = 0;
      const lineEntries = bodyLines.map((line, lIdx) => {
        const markers = extractValidLineMcqMarkers(line, openParenDepth, lIdx === 0);
        const endsWithSentencePunct = /[\.\:\?\!]\s*$/.test(line);
        openParenDepth = endsWithSentencePunct ? 0 : countNetOpenParens(line, openParenDepth);

        const usableMarkers = (blk.hintPart === 3 && markers.length > 0 && !markers[0].isLineStart) ? [] : markers;
        const lineOptions = [];
        let prefixBeforeFirst = '';
        if (usableMarkers.length >= 2 || (usableMarkers.length === 1 && usableMarkers[0].isLineStart)) {
          prefixBeforeFirst = line.slice(0, usableMarkers[0].pos).trim();
          for (let k = 0; k < usableMarkers.length; k++) {
            const startPos = usableMarkers[k].pos;
            const endPos = k + 1 < usableMarkers.length ? usableMarkers[k + 1].pos : line.length;
            const slice = line.slice(startPos, endPos).trim();
            const mo = slice.match(/^(?:(\*)\s*([A-D])|([A-D])\s*(\*)|([A-D]))\s*[\.\)\:]\s*(.*)$/);
            if (mo) {
              lineOptions.push({
                label: (mo[2] || mo[3] || mo[5] || 'A').toUpperCase(),
                isCorrect: Boolean(mo[1] || mo[4]),
                text: (mo[6] || '').trim()
              });
            }
          }
        }
        return { line, prefixBeforeFirst, lineOptions };
      });

      const canonicalSeq = selectCanonicalMcqSequence(lineEntries);
      if (canonicalSeq) {
        const matchedByLine = new Map();
        canonicalSeq.matched.forEach(m => {
          if (!matchedByLine.has(m.lineIdx)) matchedByLine.set(m.lineIdx, []);
          matchedByLine.get(m.lineIdx).push(m.opt);
        });

        for (let li = 0; li < lineEntries.length; li++) {
          const entry = lineEntries[li];
          if (li < canonicalSeq.startLine) {
            stemLines.push(entry.line);
            continue;
          }
          if (li === canonicalSeq.startLine && entry.prefixBeforeFirst) {
            stemLines.push(entry.prefixBeforeFirst);
          }
          const lineMatchedOpts = matchedByLine.get(li);
          if (lineMatchedOpts && lineMatchedOpts.length > 0) {
            lineMatchedOpts.forEach(o => mcqOptions.push(o));
          } else if (mcqOptions.length > 0) {
            mcqOptions[mcqOptions.length - 1].text += (mcqOptions[mcqOptions.length - 1].text ? ' ' : '') + entry.line;
          }
        }
      } else {
        explicitKey = '';
        let target = 'stem';
        bodyLines.forEach(line => {
          if (/^\*?\s*a\*?\s*[\)\.]/i.test(line)) {
            const inlineTf = line.match(/(?:^|\s)(\*?\s*[a-d]\*?\s*[\)\.])(?!\d)/g);
            if (inlineTf && inlineTf.length >= 2) {
              const parts = line.split(/(?=(?:^|\s)\*?\s*[a-d]\*?\s*[\)\.])(?!\d)/g);
              parts.forEach(p => {
                const pTrim = p.trim();
                const mt = pTrim.match(/^(?:(\*)\s*([a-d])|([a-d])\s*(\*)|([a-d]))\s*[\)\.]\s*(.*)$/);
                if (mt) {
                  tfStatements.push({
                    label: (mt[2] || mt[3] || mt[5] || 'a').toLowerCase(),
                    isTrue: Boolean(mt[1] || mt[4]),
                    text: (mt[6] || '').trim()
                  });
                  target = 'tf';
                } else if (pTrim && target === 'stem') {
                  stemLines.push(pTrim);
                }
              });
              return;
            }
          }

          const singleTf = line.match(/^(?:(\*)\s*([a-d])|([a-d])\s*(\*)|([a-d]))\s*[\)\.]\s*(.*)$/);
          if (singleTf) {
            tfStatements.push({
              label: (singleTf[2] || singleTf[3] || singleTf[5] || 'a').toLowerCase(),
              isTrue: Boolean(singleTf[1] || singleTf[4]),
              text: (singleTf[6] || '').trim()
            });
            target = 'tf';
            return;
          }

          if (target === 'tf' && tfStatements.length > 0) {
            tfStatements[tfStatements.length - 1].text += ' ' + line;
          } else {
            stemLines.push(line);
          }
        });
      }

      const stemText = restoreTokens(stemLines.join('\n').trim());
      if (mcqOptions.length >= 2) {
        mcqOptions.forEach(o => { o.text = restoreTokens(o.text).trim(); });
        let source = xmlSourcesByQuestion[`1:${blk.origNum}:${bIdx}`] || '';
        if (mcqOptions.some(o => o.isCorrect)) {
          if (!source) source = 'star';
        } else if (explicitKey) {
          mcqOptions.forEach(o => { o.isCorrect = o.label === explicitKey; });
          source = 'star';
        } else {
          const tableKey = mergedKeys.part1[blk.origNum] || (/^[A-D]$/i.test(mergedKeys.flat[blk.origNum] || '') ? String(mergedKeys.flat[blk.origNum]).toUpperCase() : '');
          if (tableKey) {
            mcqOptions.forEach(o => { o.isCorrect = o.label === tableKey; });
            source = 'tableKey';
          }
        }
        questions.push({
          part: 1,
          origNum: blk.origNum,
          passage: blk.passage || null,
          stem: stemText,
          options: mcqOptions,
          source
        });
      } else if (tfStatements.length >= 2) {
        const defLabels = ['a', 'b', 'c', 'd'];
        const seen = new Set();
        tfStatements.forEach((st, i) => {
          st.text = restoreTokens(st.text).trim();
          if (seen.has(st.label)) st.label = defLabels[i] || String(i + 1);
          seen.add(st.label);
        });
        let source = xmlSourcesByQuestion[`2:${blk.origNum}:${bIdx}`] || '';
        if (tfStatements.some(st => st.isTrue)) {
          if (!source) source = 'star';
        } else {
          const tfMap = mergedKeys.part2[blk.origNum];
          if (tfMap && typeof tfMap === 'object') {
            tfStatements.forEach(st => {
              if (typeof tfMap[st.label] === 'boolean') st.isTrue = tfMap[st.label];
            });
            source = 'tableKey';
          }
        }
        questions.push({
          part: 2,
          origNum: blk.origNum,
          passage: blk.passage || null,
          stem: stemText,
          statements: tfStatements,
          source
        });
      } else if (stemText) {
        const shortAns = restoreTokens(inlineShort).trim();
        questions.push({
          part: 3,
          origNum: blk.origNum,
          passage: blk.passage || null,
          stem: stemText,
          shortAnswer: shortAns,
          source: shortAns ? 'star' : ''
        });
      }
    });

    // Map remaining Part 3 short answers from bottom/table keys
    const part3Questions = questions.filter(q => q.part === 3);
    const p3Nums = new Set(part3Questions.map(q => q.origNum));
    const isShortVal = (v) => {
      const s = String(v || '').trim();
      return s !== '' && !/^[A-D]$/i.test(s) && !/^(?:[ĐDSFTđdsft][\s,\-\/|;]*){4}$/i.test(s);
    };
    const p3SeqKeys = mergedKeys.sequential.filter(k => isShortVal(k.val));
    const hasAnyAbsOverlap = p3SeqKeys.some(k => p3Nums.has(k.keyNum)) ||
      part3Questions.some(q => isShortVal(mergedKeys.part3[q.origNum]) || isShortVal(mergedKeys.flat[q.origNum]));
    const isRelativeKeyScheme =
      part3Questions.length > 0 &&
      p3SeqKeys.length > 0 &&
      !hasAnyAbsOverlap &&
      p3SeqKeys[0].keyNum === 1 &&
      !p3Nums.has(1);

    part3Questions.forEach((q, idxInP3) => {
      if (q.shortAnswer) return;
      if (!isRelativeKeyScheme) {
        const fromPart3Map = mergedKeys.part3[q.origNum];
        const fromFlatMap = mergedKeys.flat[q.origNum];
        const exactVal = isShortVal(fromPart3Map) ? fromPart3Map : (isShortVal(fromFlatMap) ? fromFlatMap : '');
        if (exactVal) {
          q.shortAnswer = String(exactVal).trim();
          q.source = 'tableKey';
        }
        return;
      }
      const relIdx = idxInP3 + 1;
      if (isShortVal(mergedKeys.part3[relIdx])) {
        q.shortAnswer = String(mergedKeys.part3[relIdx]).trim();
        q.source = 'tableKey';
      } else if (p3SeqKeys[idxInP3] && isShortVal(p3SeqKeys[idxInP3].val)) {
        q.shortAnswer = String(p3SeqKeys[idxInP3].val).trim();
        q.source = 'tableKey';
      }
    });

    // Build normalized 3-part Azota output text (preserving shared passages in place)
    const p1List = questions.filter(q => q.part === 1);
    const p2List = questions.filter(q => q.part === 2);
    const p3List = questions.filter(q => q.part === 3);

    const outLines = [];
    let seqNum = 1;
    let lastEmittedPassageId = '';
    const emitPassageIfNeeded = (q) => {
      if (!q || !q.passage || !q.passage.lines || q.passage.lines.length === 0) {
        lastEmittedPassageId = '';
        return;
      }
      if (q.passage.id === lastEmittedPassageId) return;
      lastEmittedPassageId = q.passage.id;
      outLines.push(restoreTokens(q.passage.lines.join('\n')).trim());
      outLines.push('');
    };

    if (p1List.length > 0) {
      outLines.push('PHẦN I. Trắc nghiệm nhiều lựa chọn');
      p1List.forEach(q => {
        emitPassageIfNeeded(q);
        outLines.push(q.stem ? `Câu ${seqNum++}. ${q.stem}` : `Câu ${seqNum++}.`);
        q.options.forEach(o => {
          outLines.push(`${o.isCorrect ? '*' : ''}${o.label}. ${o.text}`);
        });
        outLines.push('');
      });
    }

    if (p2List.length > 0) {
      outLines.push('PHẦN II. Trắc nghiệm Đúng/Sai');
      p2List.forEach(q => {
        emitPassageIfNeeded(q);
        outLines.push(q.stem ? `Câu ${seqNum++}. ${q.stem}` : `Câu ${seqNum++}.`);
        q.statements.forEach(st => {
          outLines.push(`${st.isTrue ? '*' : ''}${st.label}) ${st.text}`);
        });
        outLines.push('');
      });
    }

    const answerKeysOut = [];
    if (p3List.length > 0) {
      outLines.push('PHẦN III. Trắc nghiệm trả lời ngắn');
      p3List.forEach(q => {
        emitPassageIfNeeded(q);
        const currentQNum = seqNum++;
        outLines.push(q.stem ? `Câu ${currentQNum}. ${q.stem}` : `Câu ${currentQNum}.`);
        outLines.push('');
        if (q.shortAnswer) {
          answerKeysOut.push(`${currentQNum}. ${q.shortAnswer}`);
        }
      });
    }

    if (answerKeysOut.length > 0) {
      outLines.push('ANSWER KEYS');
      answerKeysOut.forEach(k => outLines.push(k));
    }

    const normalizedText = outLines.join('\n').replace(/\n{3,}/g, '\n\n').trim();

    // Compute accurate statistics
    const sources = {};
    let recognizedCount = 0;
    let missingAnswerCount = 0;
    questions.forEach(q => {
      if (q.source) {
        recognizedCount++;
        sources[q.source] = (sources[q.source] || 0) + 1;
      } else {
        missingAnswerCount++;
      }
    });

    const latexMatches = normalizedText.match(/\$\$[\s\S]+?\$\$|\$[^$\n]+?\$/g) || [];
    const imgMatches = normalizedText.match(/<img\b[^>]*>|\[IMG:[^\]]+\]/gi) || [];
    const formulaCount = Math.max(ommlFormulaCount, latexMatches.length);
    const endMs = typeof performance !== 'undefined' ? performance.now() : Date.now();

    return {
      fileName: opts.fileName || '',
      normalizedText,
      stats: {
        totalQuestions: questions.length,
        part1Count: p1List.length,
        part2Count: p2List.length,
        part3Count: p3List.length,
        formulaCount,
        imageCount: imgMatches.length,
        essayRemovedCount,
        recognizedCount,
        missingAnswerCount,
        sources,
        elapsedMs: Math.max(1, endMs - startMs)
      }
    };
  }

  // =========================================================================
  // 8. JSZIP + MAMMOTH PIPELINE FOR .DOCX FILES
  // =========================================================================
  function parseXmlCssLengthToPt(numStr, unitStr) {
    const val = parseFloat(numStr);
    if (!Number.isFinite(val) || val <= 0) return 0;
    const u = (unitStr || 'pt').toLowerCase();
    if (u === 'pt') return val;
    if (u === 'px') return val * 0.75;
    if (u === 'in') return val * 72;
    if (u === 'cm') return val * 28.3465;
    if (u === 'mm') return val * 2.83465;
    return val;
  }

  function findFirstDescendantByLocal(root, nameSet) {
    if (!root || !root.childNodes) return null;
    const queue = [root];
    while (queue.length > 0) {
      const cur = queue.shift();
      if (!cur || !cur.childNodes) continue;
      for (let i = 0; i < cur.childNodes.length; i++) {
        const ch = cur.childNodes[i];
        if (ch.nodeType !== 1) continue;
        if (nameSet.has(localName(ch))) return ch;
        queue.push(ch);
      }
    }
    return null;
  }

  function extractXmlImageDimensionsPt(containerEl) {
    let heightPt = 0;
    let widthPt = 0;
    if (!containerEl) return { heightPt, widthPt };

    // Priority 1: <v:shape style="...width:XXpt;height:YYpt...">
    const allEls = [containerEl, ...Array.from(containerEl.getElementsByTagName('*'))];
    for (let i = 0; i < allEls.length; i++) {
      const el = allEls[i];
      const ln = localName(el);
      if (ln === 'shape' || ln === 'rect' || ln === 'oval' || ln === 'roundrect') {
        const styleAttr = el.getAttribute('style') || '';
        if (styleAttr) {
          const hm = styleAttr.match(/(?:^|;)\s*height\s*:\s*([0-9]+(?:\.[0-9]+)?)\s*(pt|px|in|cm|mm)?/i);
          const wm = styleAttr.match(/(?:^|;)\s*width\s*:\s*([0-9]+(?:\.[0-9]+)?)\s*(pt|px|in|cm|mm)?/i);
          if (hm && !heightPt) heightPt = parseXmlCssLengthToPt(hm[1], hm[2]);
          if (wm && !widthPt) widthPt = parseXmlCssLengthToPt(wm[1], wm[2]);
          if (heightPt > 0) break;
        }
      }
    }

    // Priority 2: <wp:extent cx="..." cy="..."/> or <a:ext cx="..." cy="..."/> (EMU / 12700 = pt)
    if (!heightPt) {
      const extEl = findFirstDescendantByLocal(containerEl, new Set(['extent', 'ext']));
      if (extEl) {
        const cy = parseFloat(getAttrAny(extEl, 'cy'));
        const cx = parseFloat(getAttrAny(extEl, 'cx'));
        if (Number.isFinite(cy) && cy > 0) heightPt = cy / 12700;
        if (Number.isFinite(cx) && cx > 0 && !widthPt) widthPt = cx / 12700;
      }
    }

    // Priority 3: <w:object w:dxaOrig="..." w:dyaOrig="..."/> (twips / 20 = pt)
    if (!heightPt && localName(containerEl) === 'object') {
      const dya = parseFloat(getAttrAny(containerEl, 'dyaOrig'));
      const dxa = parseFloat(getAttrAny(containerEl, 'dxaOrig'));
      if (Number.isFinite(dya) && dya > 0) heightPt = dya / 20;
      if (Number.isFinite(dxa) && dxa > 0 && !widthPt) widthPt = dxa / 20;
    }

    return {
      heightPt: heightPt > 0 ? Number(heightPt.toFixed(2)) : 0,
      widthPt: widthPt > 0 ? Number(widthPt.toFixed(2)) : 0
    };
  }

  function annotateXmlImagesForMammoth(xmlDoc) {
    const imageMetaMap = {};
    if (!xmlDoc) return imageMetaMap;

    // 1. Align <mc:AlternateContent> with Mammoth (transfer <wp:extent> dimensions into <v:shape> if missing, then unwrap <mc:Fallback>)
    const altContents = Array.from(xmlDoc.getElementsByTagName('*')).filter(el => localName(el) === 'AlternateContent');
    altContents.forEach(ac => {
      if (!ac.parentNode) return;
      const choice = directChildByLocal(ac, 'Choice');
      const fallback = directChildByLocal(ac, 'Fallback');
      if (!fallback) return;
      if (choice) {
        const choiceDims = extractXmlImageDimensionsPt(choice);
        const fbShape = findFirstDescendantByLocal(fallback, new Set(['shape', 'rect', 'oval', 'roundrect']));
        if (fbShape && choiceDims.heightPt > 0) {
          const curStyle = fbShape.getAttribute('style') || '';
          if (!/(?:^|;)\s*height\s*:/i.test(curStyle)) {
            const prefix = curStyle && !curStyle.trim().endsWith(';') ? curStyle.trim() + ';' : curStyle;
            fbShape.setAttribute('style', `${prefix}width:${choiceDims.widthPt || 24}pt;height:${choiceDims.heightPt}pt`);
          }
        }
      }
      const frag = xmlDoc.createDocumentFragment();
      while (fallback.firstChild) {
        frag.appendChild(fallback.firstChild);
      }
      ac.parentNode.replaceChild(frag, ac);
    });

    // 2. Collect top-level image containers inside paragraphs (avoid double-counting nested containers)
    const imgTagSet = new Set(['object', 'pict', 'drawing']);
    const containers = Array.from(xmlDoc.getElementsByTagName('*')).filter(el => {
      const ln = localName(el);
      if (!imgTagSet.has(ln)) return false;
      let p = el.parentNode;
      while (p && p.nodeType === 1) {
        if (imgTagSet.has(localName(p))) return false;
        p = p.parentNode;
      }
      return true;
    });

    let seqIdx = 0;
    containers.forEach(el => {
      if (!el.parentNode) return;
      const ln = localName(el);

      // Skip textboxes inside <w:pict> that contain no actual image payload
      const hasImagePayload = Boolean(findFirstDescendantByLocal(el, new Set(['imagedata', 'blip'])));
      if (!hasImagePayload) return;

      const hasTextbox = Boolean(findFirstDescendantByLocal(el, new Set(['txbxContent', 'textbox'])));
      if (ln === 'pict' && hasTextbox) return;

      const oleEl = findFirstDescendantByLocal(el, new Set(['OLEObject']));
      const progId = oleEl ? getAttrAny(oleEl, 'ProgID') : '';
      const shapeEl = findFirstDescendantByLocal(el, new Set(['shape']));
      const shapeOle = shapeEl ? getAttrAny(shapeEl, 'ole') : '';
      const isEquationObject =
        (ln === 'object' && (/Equation|MathType/i.test(progId) || Boolean(shapeOle) || Boolean(oleEl) || Boolean(getAttrAny(el, 'dyaOrig')) || Boolean(findFirstDescendantByLocal(el, new Set(['imagedata']))))) ||
        (ln === 'pict' && (/Equation|MathType/i.test(progId) || Boolean(shapeOle)));

      const dims = extractXmlImageDimensionsPt(el);

      // Inspect enclosing paragraph text (excluding previously injected @@AFIMG_*@@ markers)
      let paraEl = el.parentNode;
      while (paraEl && paraEl.nodeType === 1 && localName(paraEl) !== 'p') {
        paraEl = paraEl.parentNode;
      }
      const rawParaText = paraEl ? getElementPlainText(paraEl) : '';
      const cleanParaText = rawParaText.replace(/@@AFIMG_\d+@@/g, '').trim();
      const isCaptionOnly = /^(?:H[iì]nh|H\.|Fig\.?|Figure|Đồ\s*thị|Bảng)\s*\d*[\.\:\-]?\s*$/i.test(cleanParaText);
      const hasInlineProse = cleanParaText.length > 0 && !isCaptionOnly;
      const isOptionOrStatementPara =
        /^\*?\s*(?:[A-D]\s*[\.\)\:]|[a-d]\s*[\)\.])/i.test(cleanParaText) ||
        (cleanParaText.match(/(?:^|\s)\*?\s*[A-D]\*?\s*[\.\)]/g) || []).length >= 2;

      let isFormula = false;
      if (isEquationObject) {
        isFormula = true;
      } else if (ln === 'drawing' && !hasInlineProse) {
        // Standalone <w:drawing> on its own line -> illustration / graph / figure
        isFormula = false;
      } else if (dims.heightPt > 68 || (dims.widthPt > 195 && dims.heightPt > 48)) {
        // Large figure / diagram dimensions
        isFormula = false;
      } else if (hasInlineProse || isOptionOrStatementPara) {
        // Placed inline with question text or inside A/B/C/D or a/b/c/d
        isFormula = true;
      } else if (dims.heightPt > 0 && dims.heightPt <= 45 && dims.widthPt <= 180 && ln !== 'drawing') {
        isFormula = true;
      }

      // Convert standalone VML <w:pict> to <w:object> so Mammoth preserves exact inline position before punctuation (.)
      let targetEl = el;
      if (ln === 'pict') {
        const objReplacement = xmlDoc.createElementNS(W_NS, 'w:object');
        while (el.firstChild) {
          objReplacement.appendChild(el.firstChild);
        }
        el.parentNode.replaceChild(objReplacement, el);
        targetEl = objReplacement;
      }

      const id = seqIdx++;
      imageMetaMap[id] = {
        isFormula,
        heightPt: dims.heightPt,
        widthPt: dims.widthPt
      };

      const markerRunParent = targetEl.parentNode;
      if (markerRunParent && localName(markerRunParent) === 'r') {
        const tEl = xmlDoc.createElementNS(W_NS, 'w:t');
        tEl.setAttribute('xml:space', 'preserve');
        tEl.textContent = `@@AFIMG_${id}@@`;
        markerRunParent.insertBefore(tEl, targetEl);
      } else if (markerRunParent) {
        const rEl = xmlDoc.createElementNS(W_NS, 'w:r');
        const tEl = xmlDoc.createElementNS(W_NS, 'w:t');
        tEl.setAttribute('xml:space', 'preserve');
        tEl.textContent = `@@AFIMG_${id}@@`;
        rEl.appendChild(tEl);
        markerRunParent.insertBefore(rEl, targetEl);
      }
    });

    return imageMetaMap;
  }

  async function processDocxArrayBuffer(arrayBuffer, options) {
    const opts = options || {};
    const startMs = typeof performance !== 'undefined' ? performance.now() : Date.now();

    if (!window.mammoth) {
      throw new Error('Thư viện đọc Word (.docx) chưa sẵn sàng.');
    }

    let workingBuffer = arrayBuffer;
    let xmlTableKeys = { part1: {}, part2: {}, part3: {}, flat: {} };
    let xmlSourcesByQuestion = {};
    let ommlFormulaCount = 0;
    let xmlImageMetaMap = {};

    if (window.JSZip) {
      try {
        const zip = await window.JSZip.loadAsync(arrayBuffer);
        const docFile = zip.file('word/document.xml');
        if (docFile) {
          const docXmlStr = await docFile.async('string');
          const stylesFile = zip.file('word/styles.xml');
          const stylesXmlStr = stylesFile ? await stylesFile.async('string') : '';
          const numFile = zip.file('word/numbering.xml');
          const numXmlStr = numFile ? await numFile.async('string') : '';

          const xmlDoc = new DOMParser().parseFromString(docXmlStr, 'application/xml');
          const parseErr = xmlDoc.getElementsByTagName('parsererror');
          if (!parseErr || parseErr.length === 0) {
            const stylesMap = parseStylesMap(stylesXmlStr);
            materializeWordNumbering(xmlDoc, numXmlStr);
            ommlFormulaCount = convertOmmlInDocument(xmlDoc);
            xmlTableKeys = preprocessXmlTables(xmlDoc);
            const detected = detectAndMarkXmlAnswers(xmlDoc, stylesMap);
            xmlSourcesByQuestion = detected.sourcesByQuestion || {};
            xmlImageMetaMap = annotateXmlImagesForMammoth(xmlDoc);

            const serializedXml = new XMLSerializer().serializeToString(xmlDoc);
            zip.file('word/document.xml', serializedXml);
            workingBuffer = await zip.generateAsync({ type: 'arraybuffer' });
          }
        }
      } catch (zipErr) {
        workingBuffer = arrayBuffer;
      }
    }

    const htmlRes = await window.mammoth.convertToHtml(
      { arrayBuffer: workingBuffer },
      { styleMap: ['u => u'] }
    );
    let rawHtml = (htmlRes && htmlRes.value) || '';
    let serializedText = '';

    if (rawHtml.trim()) {
      const hasXmlImageMeta = Object.keys(xmlImageMetaMap).length > 0;
      if (hasXmlImageMeta) {
        rawHtml = rawHtml.replace(
          /@@AFIMG_(\d+)@@((?:\s|<\/?(?:strong|b|em|i|u|span)[^>]*>)*)<img\b([^>]*)>/gi,
          (_full, idStr, betweenTags, attrs) => {
            const meta = xmlImageMetaMap[Number(idStr)];
            const srcMatch = attrs.match(/\bsrc\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
            const rawSrcAttr = srcMatch ? ` src="${srcMatch[1] || srcMatch[2] || ''}"` : '';
            if (!meta) {
              return `${betweenTags}<img${rawSrcAttr}>`;
            }
            if (meta.isFormula) {
              let styleAttr = '';
              if (meta.heightPt > 0) {
                const clampedPt = Math.max(6, Math.min(110, meta.heightPt));
                const displayPx = Number((clampedPt * 1.15).toFixed(2));
                styleAttr = ` style="height:${displayPx}px;vertical-align:middle;"`;
              }
              return `${betweenTags}<img${rawSrcAttr} class="inline-formula"${styleAttr} alt="Công thức">`;
            }
            return `${betweenTags}<img${rawSrcAttr} class="exam-illustration exam-figure" alt="Hình minh họa">`;
          }
        );
        rawHtml = rawHtml.replace(/@@AFIMG_\d+@@/g, '');
      }

      const sanitizedHtml = sanitizeExamHtml(rawHtml);
      const doc = new DOMParser().parseFromString(sanitizedHtml, 'text/html');

      const imgs = Array.from(doc.querySelectorAll('img'));
      for (const imgEl of imgs) {
        const src = sanitizeImageDataOrHttps(imgEl.getAttribute('src') || '');
        if (!src) {
          imgEl.remove();
          continue;
        }
        const altLabel = imgEl.getAttribute('alt') || '';
        const xmlClassified = altLabel === 'Công thức' || altLabel === 'Hình minh họa';
        let isIllustration = false;
        let isFormulaImg = true;

        if (xmlClassified) {
          isIllustration = altLabel === 'Hình minh họa' || imgEl.classList.contains('exam-illustration') || imgEl.classList.contains('exam-figure');
          isFormulaImg = !isIllustration;
        } else {
          const dims = await getImageDimensions(src);
          const parentBlock = imgEl.closest('p, td, th, div');
          const surroundingText = parentBlock ? parentBlock.textContent.replace(/\s+/g, ' ').trim() : '';
          isIllustration = !surroundingText && (dims.height > 110 || dims.width > 280);
          isFormulaImg = !isIllustration;
        }

        let finalSrc = src;
        if (typeof window.smartOptimizeExamImage === 'function') {
          try {
            finalSrc = await window.smartOptimizeExamImage(src, {
              isFormula: isFormulaImg,
              maxWidth: 1280,
              quality: 0.85
            });
          } catch (e) { }
        }
        imgEl.setAttribute('src', finalSrc);
        if (isIllustration) {
          imgEl.setAttribute('class', 'exam-illustration exam-figure');
          imgEl.removeAttribute('style');
        } else {
          imgEl.setAttribute('class', 'inline-formula');
          const safeStyle = sanitizeFormulaImgStyle(imgEl.getAttribute('style') || '');
          if (safeStyle) imgEl.setAttribute('style', safeStyle);
          else imgEl.removeAttribute('style');
        }
      }

      serializedText = doc.body ? serializeMammothNode(doc.body, false) : '';
      serializedText = serializedText
        .replace(/(^|\n[ \t]*|\t| {2,})\[\[U_START\]\]\s*\*?([A-Da-d])\s*\[\[U_END\]\]\s*([\.\)])/g, '$1*$2$3')
        .replace(/(^|\n[ \t]*|\t| {2,})\[\[U_START\]\]\s*\*?([A-Da-d][\.\)])/g, '$1*$2')
        .replace(/\[\[U_START\]\]|\[\[U_END\]\]/g, '')
        .replace(/\*{2,}([A-Da-d][\.\)])/g, '*$1')
        .replace(/\t+/g, '   ')
        .replace(/\n{3,}/g, '\n\n')
        .trim();
    }

    if (!serializedText) {
      const rawRes = await window.mammoth.extractRawText({ arrayBuffer: workingBuffer });
      serializedText = (rawRes && rawRes.value ? rawRes.value : '').trim();
    }

    const res = normalizeExamContent(serializedText, {
      fileName: opts.fileName || '',
      xmlTableKeys,
      xmlSourcesByQuestion,
      ommlFormulaCount
    });
    const endMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
    res.stats.elapsedMs = Math.max(1, endMs - startMs);
    lastFormatterResult = res;
    return res;
  }

  function formatRawText(rawText, options) {
    const res = normalizeExamContent(rawText, options || {});
    lastFormatterResult = res;
    return res;
  }

  function formatFromTextarea(showModal) {
    const ta = document.getElementById('azota-textarea');
    if (!ta) return null;
    const raw = ta.value || '';
    if (!raw.trim()) {
      if (typeof window.showCuteToast === 'function') {
        window.showCuteToast('⚠️ Khung soạn thảo đang trống, hãy dán nội dung đề hoặc tải file lên nhé!', '📝', 'warning');
      }
      return null;
    }
    const res = formatRawText(raw, { fileName: 'Văn bản thô đã dán' });
    if (res.normalizedText) {
      ta.value = res.normalizedText;
    }
    if (typeof window.parseAndPreviewAzota === 'function') {
      window.parseAndPreviewAzota();
    }
    const previewEl = document.getElementById('parser-live-preview');
    triggerKatexOnElement(previewEl);

    if (showModal !== false) {
      openSummaryModal(res);
    }
    return res;
  }

  function downloadNormalizedTxt(customTitle) {
    const ta = document.getElementById('azota-textarea');
    const titleInp = document.getElementById('cfg-title');
    const content = (lastFormatterResult && lastFormatterResult.normalizedText) || (ta ? ta.value : '');
    if (!content || !content.trim()) {
      if (typeof window.showCuteToast === 'function') {
        window.showCuteToast('⚠️ Chưa có nội dung đề thi để tải xuống!', '📄', 'warning');
      }
      return;
    }
    const baseName = String(customTitle || (titleInp && titleInp.value) || (lastFormatterResult && lastFormatterResult.fileName) || 'De_Thi_Da_Chuan_Hoa')
      .replace(/\.[^/.]+$/, '')
      .trim() || 'De_Thi_Da_Chuan_Hoa';
    const fileName = `${baseName}_ChuanHoa.txt`;

    if (typeof window.downloadTextFile === 'function') {
      window.downloadTextFile(fileName, content);
    } else {
      const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
    if (typeof window.showCuteToast === 'function') {
      window.showCuteToast(`📥 Đã tải bản đề đã chuẩn hóa "${fileName}"!`, '✅', 'success');
    }
  }

  window.ExamAutoFormatter = {
    processDocxArrayBuffer,
    formatRawText,
    formatFromTextarea,
    downloadNormalizedTxt,
    openSummaryModal,
    closeSummaryModal,
    sanitizeExamHtml,
    getLastResult: function () { return lastFormatterResult; }
  };
})();
