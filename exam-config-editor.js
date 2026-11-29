(function () {
  'use strict';

  var DEFAULT_SUBJECTS = [
    'Toán học',
    'Vật lý',
    'Hóa học',
    'Sinh học',
    'Tiếng Anh',
    'Ngữ văn',
    'Lịch sử',
    'Địa lý',
    'Tin học',
    'GDKT & PL'
  ];

  var STYLE_ID = 'ece-injected-styles';
  var OVERLAY_ID = 'ece-modal-overlay';

  var state = {
    examId: null,
    mode: 'exam',
    isSaving: false,
    lastFocusedEl: null
  };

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
      '#' + OVERLAY_ID + '[hidden]{display:none !important;}',
      '#' + OVERLAY_ID + '.ece-backdrop{position:fixed;inset:0;z-index:95;background:rgba(15,23,42,0.72);display:flex;align-items:center;justify-content:center;padding:12px;overflow-y:auto;overscroll-behavior:contain;}',
      '.ece-modal-card{background-color:#ffffff !important;background-image:none !important;backdrop-filter:none !important;-webkit-backdrop-filter:none !important;opacity:1 !important;color:#0f172a;border:2px solid #fbcfe8;width:100%;max-width:680px;max-height:90dvh;border-radius:24px;box-shadow:0 25px 50px -12px rgba(15,23,42,0.45);display:flex;flex-direction:column;overflow:hidden;box-sizing:border-box;font-family:inherit;}',
      'html[data-theme="dark"] .ece-modal-card{background-color:#1e293b !important;background-image:none !important;backdrop-filter:none !important;-webkit-backdrop-filter:none !important;opacity:1 !important;color:#f8fafc;border-color:#334155;}',
      '.ece-header{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:16px 20px;border-bottom:1px solid #f1f5f9;background-color:#ffffff !important;flex-shrink:0;}',
      'html[data-theme="dark"] .ece-header{background-color:#1e293b !important;border-bottom-color:#334155;}',
      '.ece-header-left{display:flex;align-items:center;gap:12px;min-width:0;}',
      '.ece-header-icon{width:42px;height:42px;border-radius:14px;background:#fce7f3;color:#db2777;display:flex;align-items:center;justify-content:center;font-size:20px;flex-shrink:0;}',
      'html[data-theme="dark"] .ece-header-icon{background:#831843;color:#f9a8d4;}',
      '.ece-eyebrow{font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:0.04em;color:#db2777;}',
      'html[data-theme="dark"] .ece-eyebrow{color:#f472b6;}',
      '.ece-title-heading{font-size:16px;font-weight:800;margin:2px 0 0 0;line-height:1.3;color:#0f172a;}',
      'html[data-theme="dark"] .ece-title-heading{color:#f8fafc;}',
      '.ece-close-btn{width:36px;height:36px;border-radius:9999px;border:1px solid #e2e8f0;background:#f8fafc;color:#475569;font-size:18px;font-weight:700;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;transition:background .15s,color .15s;}',
      '.ece-close-btn:hover{background:#ffe4e6;color:#be123c;border-color:#fecdd3;}',
      'html[data-theme="dark"] .ece-close-btn{background:#0f172a;border-color:#334155;color:#cbd5e1;}',
      'html[data-theme="dark"] .ece-close-btn:hover{background:#4c0519;color:#fda4af;}',
      '.ece-body{overflow-y:auto;padding:18px 20px;display:flex;flex-direction:column;gap:16px;flex:1;min-height:0;}',
      '.ece-section{background:#f8fafc;border:1.5px solid #e2e8f0;border-radius:18px;padding:14px 16px;display:flex;flex-direction:column;gap:12px;}',
      'html[data-theme="dark"] .ece-section{background:#0f172a;border-color:#334155;}',
      '.ece-section-title{font-size:13px;font-weight:800;color:#0f172a;display:flex;align-items:center;gap:6px;margin:0;}',
      'html[data-theme="dark"] .ece-section-title{color:#f1f5f9;}',
      '.ece-grid-2{display:grid;grid-template-columns:1fr 1fr;gap:12px;}',
      '.ece-label{display:block;font-size:12px;font-weight:700;color:#334155;margin-bottom:5px;}',
      'html[data-theme="dark"] .ece-label{color:#cbd5e1;}',
      '.ece-req{color:#e11d48;margin-left:2px;}',
      '.ece-input{width:100%;box-sizing:border-box;padding:9px 12px;border-radius:12px;border:1.5px solid #cbd5e1;background:#ffffff;color:#0f172a;font-size:13px;font-weight:600;outline:none;transition:border-color .15s,box-shadow .15s;}',
      '.ece-input:focus{border-color:#ec4899;box-shadow:0 0 0 3px rgba(236,72,153,0.16);}',
      'html[data-theme="dark"] .ece-input{background:#1e293b;border-color:#475569;color:#f8fafc;}',
      'html[data-theme="dark"] .ece-input:focus{border-color:#f472b6;box-shadow:0 0 0 3px rgba(244,114,182,0.2);}',
      '.ece-mode-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;}',
      '.ece-mode-card{text-align:left;padding:11px 12px;border-radius:14px;border:2px solid #cbd5e1;background:#ffffff;color:#1e293b;cursor:pointer;transition:border-color .15s,background .15s,transform .1s;}',
      '.ece-mode-card:hover{border-color:#f472b6;}',
      '.ece-mode-card.is-active{border-color:#ec4899;background:#fdf2f8;box-shadow:0 0 0 2px rgba(236,72,153,0.18);}',
      'html[data-theme="dark"] .ece-mode-card{background:#1e293b;border-color:#475569;color:#e2e8f0;}',
      'html[data-theme="dark"] .ece-mode-card.is-active{border-color:#f472b6;background:#3b1630;}',
      '.ece-mode-name{font-size:13px;font-weight:800;display:block;}',
      '.ece-mode-desc{font-size:11px;font-weight:600;color:#64748b;margin-top:3px;display:block;line-height:1.35;}',
      'html[data-theme="dark"] .ece-mode-desc{color:#94a3b8;}',
      '.ece-chip-row{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px;}',
      '.ece-chip{padding:5px 10px;border-radius:9999px;border:1.5px solid #cbd5e1;background:#ffffff;color:#334155;font-size:11px;font-weight:700;cursor:pointer;transition:all .15s;}',
      '.ece-chip:hover{border-color:#ec4899;color:#be185d;}',
      '.ece-chip.is-active{background:#ec4899;border-color:#db2777;color:#ffffff;}',
      'html[data-theme="dark"] .ece-chip{background:#1e293b;border-color:#475569;color:#e2e8f0;}',
      'html[data-theme="dark"] .ece-chip.is-active{background:#db2777;border-color:#f472b6;color:#ffffff;}',
      '.ece-hint{font-size:11px;font-weight:600;color:#64748b;margin:4px 0 0 0;line-height:1.4;}',
      'html[data-theme="dark"] .ece-hint{color:#94a3b8;}',
      '.ece-switch-row{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 12px;border-radius:12px;border:1px solid #e2e8f0;background:#ffffff;cursor:pointer;}',
      'html[data-theme="dark"] .ece-switch-row{background:#1e293b;border-color:#334155;}',
      '.ece-switch-text{min-width:0;flex:1;}',
      '.ece-switch-title{font-size:12.5px;font-weight:700;color:#0f172a;display:block;}',
      'html[data-theme="dark"] .ece-switch-title{color:#f8fafc;}',
      '.ece-switch-sub{font-size:11px;font-weight:600;color:#64748b;display:block;margin-top:2px;}',
      'html[data-theme="dark"] .ece-switch-sub{color:#94a3b8;}',
      '.ece-switch{position:relative;display:inline-flex;align-items:center;width:44px;height:24px;flex-shrink:0;}',
      '.ece-switch input{opacity:0;width:0;height:0;position:absolute;}',
      '.ece-slider{position:absolute;inset:0;border-radius:9999px;background:#cbd5e1;transition:background .2s;}',
      '.ece-slider:before{content:"";position:absolute;width:18px;height:18px;left:3px;top:3px;border-radius:9999px;background:#ffffff;box-shadow:0 1px 3px rgba(0,0,0,0.25);transition:transform .2s;}',
      '.ece-switch input:checked + .ece-slider{background:#ec4899;}',
      '.ece-switch input:checked + .ece-slider:before{transform:translateX(20px);}',
      '.ece-switch input:focus-visible + .ece-slider{outline:2px solid #ec4899;outline-offset:2px;}',
      '.ece-error-box{padding:10px 12px;border-radius:12px;background:#fff1f2;border:1.5px solid #fda4af;color:#be123c;font-size:12px;font-weight:700;}',
      'html[data-theme="dark"] .ece-error-box{background:#4c0519;border-color:#9f1239;color:#fecdd3;}',
      '.ece-pwd-badge{display:inline-flex;align-items:center;gap:4px;padding:3px 9px;border-radius:9999px;font-size:11px;font-weight:700;}',
      '.ece-pwd-badge.is-locked{background:#ffe4e6;color:#be123c;}',
      '.ece-pwd-badge.is-open{background:#fef3c7;color:#92400e;}',
      'html[data-theme="dark"] .ece-pwd-badge.is-locked{background:#4c0519;color:#fda4af;}',
      'html[data-theme="dark"] .ece-pwd-badge.is-open{background:#451a03;color:#fde68a;}',
      '.ece-preserve-note{display:flex;align-items:center;gap:8px;padding:9px 12px;border-radius:12px;background:#ecfdf5;border:1px solid #a7f3d0;color:#065f46;font-size:11.5px;font-weight:700;}',
      'html[data-theme="dark"] .ece-preserve-note{background:#064e3b;border-color:#047857;color:#a7f3d0;}',
      '.ece-footer{display:flex;align-items:center;justify-content:flex-end;gap:10px;padding:14px 20px;border-top:1px solid #f1f5f9;background-color:#ffffff !important;flex-shrink:0;flex-wrap:wrap;}',
      'html[data-theme="dark"] .ece-footer{background-color:#1e293b !important;border-top-color:#334155;}',
      '.ece-btn-cancel{padding:10px 18px;border-radius:14px;border:1.5px solid #cbd5e1;background:#f8fafc;color:#334155;font-size:13px;font-weight:700;cursor:pointer;}',
      '.ece-btn-cancel:hover{background:#e2e8f0;}',
      'html[data-theme="dark"] .ece-btn-cancel{background:#0f172a;border-color:#475569;color:#e2e8f0;}',
      'html[data-theme="dark"] .ece-btn-cancel:hover{background:#334155;}',
      '.ece-btn-save{padding:10px 22px;border-radius:14px;border:none;background:linear-gradient(135deg,#ec4899,#e11d48);color:#ffffff;font-size:13px;font-weight:800;cursor:pointer;box-shadow:0 4px 12px rgba(236,72,153,0.28);display:inline-flex;align-items:center;gap:6px;}',
      '.ece-btn-save:hover{filter:brightness(1.05);}',
      '.ece-btn-save:disabled{opacity:0.6;cursor:not-allowed;}',
      '@media (max-width:540px){.ece-grid-2,.ece-mode-grid{grid-template-columns:1fr;}.ece-header,.ece-body,.ece-footer{padding-left:14px;padding-right:14px;}.ece-footer{justify-content:stretch;}.ece-btn-cancel,.ece-btn-save{flex:1;justify-content:center;text-align:center;}}'
    ].join('\n');
    document.head.appendChild(style);
  }

  function ensureModalElement() {
    injectStyles();
    var existing = document.getElementById(OVERLAY_ID);
    if (existing) return existing;

    var overlay = document.createElement('div');
    overlay.id = OVERLAY_ID;
    overlay.className = 'ece-backdrop';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-labelledby', 'ece-modal-title');
    overlay.setAttribute('hidden', '');

    overlay.innerHTML = [
      '<div class="ece-modal-card" id="ece-modal-card">',
      '  <div class="ece-header">',
      '    <div class="ece-header-left">',
      '      <div class="ece-header-icon" aria-hidden="true">⚙️</div>',
      '      <div style="min-width:0;">',
      '        <div class="ece-eyebrow">Cấu hình sau khi tạo</div>',
      '        <h3 class="ece-title-heading" id="ece-modal-title">Chỉnh sửa thông tin &amp; cấu hình bài thi</h3>',
      '      </div>',
      '    </div>',
      '    <button type="button" class="ece-close-btn" id="ece-btn-close" aria-label="Đóng cửa sổ">×</button>',
      '  </div>',
      '  <form id="ece-form" class="ece-body" novalidate>',
      '    <div id="ece-error-box" class="ece-error-box" hidden></div>',
      '    <div class="ece-preserve-note">',
      '      <span>🛡️</span>',
      '      <span id="ece-question-preserve-text">Giữ nguyên toàn bộ câu hỏi, công thức KaTeX, ảnh minh họa và đáp án gốc.</span>',
      '    </div>',
      '    <div class="ece-section">',
      '      <h4 class="ece-section-title"><span>📝</span><span>1. Thông tin bài thi</span></h4>',
      '      <div>',
      '        <label class="ece-label" for="ece-title">Tên bài thi<span class="ece-req">*</span></label>',
      '        <input id="ece-title" class="ece-input" type="text" maxlength="180" required placeholder="VD: Kiểm tra Giữa kỳ 1 - Toán 12" />',
      '      </div>',
      '      <div class="ece-grid-2">',
      '        <div>',
      '          <label class="ece-label" for="ece-subject">Môn học</label>',
      '          <select id="ece-subject" class="ece-input"></select>',
      '        </div>',
      '        <div>',
      '          <label class="ece-label" for="ece-grade">Khối lớp</label>',
      '          <select id="ece-grade" class="ece-input">',
      '            <option value="12">Khối 12</option>',
      '            <option value="11">Khối 11</option>',
      '            <option value="10">Khối 10</option>',
      '          </select>',
      '        </div>',
      '      </div>',
      '      <div>',
      '        <label class="ece-label" for="ece-note">Ghi chú / Mô tả ngắn (tùy chọn)</label>',
      '        <input id="ece-note" class="ece-input" type="text" maxlength="140" placeholder="VD: Đề tự luyện Chương 1 - Không cần nộp điểm" />',
      '      </div>',
      '    </div>',
      '    <div class="ece-section">',
      '      <h4 class="ece-section-title"><span>🎛️</span><span>2. Chế độ &amp; Cấu hình phòng thi</span></h4>',
      '      <div>',
      '        <span class="ece-label">Chế độ làm bài</span>',
      '        <div class="ece-mode-grid">',
      '          <button type="button" id="ece-mode-exam" class="ece-mode-card" data-mode="exam">',
      '            <span class="ece-mode-name">🎯 Thi thử tính giờ</span>',
      '            <span class="ece-mode-desc">Ẩn đáp án khi đang làm bài, chấm điểm sau khi nộp (mặc định 1 lượt).</span>',
      '          </button>',
      '          <button type="button" id="ece-mode-practice" class="ece-mode-card" data-mode="practice">',
      '            <span class="ece-mode-name">🌱 Tự luyện &amp; Xem đáp án</span>',
      '            <span class="ece-mode-desc">Cho phép xem ngay đáp án từng câu, làm nhiều lần &amp; đặt không giới hạn giờ.</span>',
      '          </button>',
      '        </div>',
      '      </div>',
      '      <div>',
      '        <label class="ece-label" for="ece-duration">Thời gian làm bài (phút)</label>',
      '        <input id="ece-duration" class="ece-input" type="number" min="0" max="300" step="1" />',
      '        <div class="ece-chip-row" id="ece-duration-chips">',
      '          <button type="button" class="ece-chip" data-mins="15">15 phút</button>',
      '          <button type="button" class="ece-chip" data-mins="45">45 phút</button>',
      '          <button type="button" class="ece-chip" data-mins="50">50 phút</button>',
      '          <button type="button" class="ece-chip" data-mins="90">90 phút</button>',
      '          <button type="button" class="ece-chip" data-mins="0">0 (Không giới hạn)</button>',
      '        </div>',
      '        <p class="ece-hint" id="ece-duration-hint">Chọn nhanh hoặc nhập số phút (1–300). Đặt 0 để làm không giới hạn ở chế độ Tự luyện.</p>',
      '      </div>',
      '      <label class="ece-switch-row" for="ece-shuffle-questions">',
      '        <span class="ece-switch-text">',
      '          <span class="ece-switch-title">🔀 Đảo thứ tự câu hỏi trong từng phần</span>',
      '          <span class="ece-switch-sub">Trộn câu hỏi nội bộ Phần I, Phần II và Phần III khi vào phòng thi.</span>',
      '        </span>',
      '        <span class="ece-switch"><input id="ece-shuffle-questions" type="checkbox" /><span class="ece-slider"></span></span>',
      '      </label>',
      '      <label class="ece-switch-row" for="ece-shuffle-options">',
      '        <span class="ece-switch-text">',
      '          <span class="ece-switch-title">🎲 Đảo thứ tự phương án A / B / C / D</span>',
      '          <span class="ece-switch-sub">Hoán vị đáp án trắc nghiệm Phần I và vẫn tự động chấm đúng 100% theo đáp án gốc.</span>',
      '        </span>',
      '        <span class="ece-switch"><input id="ece-shuffle-options" type="checkbox" /><span class="ece-slider"></span></span>',
      '      </label>',
      '      <div class="ece-grid-2">',
      '        <div>',
      '          <label class="ece-label" for="ece-scoring-mode">Thang điểm chấm</label>',
      '          <select id="ece-scoring-mode" class="ece-input">',
      '            <option value="moet">Chuẩn Bộ GD&amp;ĐT 2026</option>',
      '            <option value="equal">Chia đều theo tổng số câu</option>',
      '          </select>',
      '        </div>',
      '        <div>',
      '          <label class="ece-label" for="ece-max-attempts">Giới hạn lượt làm</label>',
      '          <select id="ece-max-attempts" class="ece-input">',
      '            <option value="0">Không giới hạn lượt</option>',
      '            <option value="1">1 lượt duy nhất</option>',
      '            <option value="2">Tối đa 2 lượt</option>',
      '            <option value="3">Tối đa 3 lượt</option>',
      '            <option value="5">Tối đa 5 lượt</option>',
      '          </select>',
      '        </div>',
      '      </div>',
      '      <div class="ece-grid-2">',
      '        <div>',
      '          <label class="ece-label" for="ece-subexam-count">Số lượng mã đề</label>',
      '          <select id="ece-subexam-count" class="ece-input">',
      '            <option value="1">1 mã đề (101)</option>',
      '            <option value="2">2 mã đề (101–102)</option>',
      '            <option value="4">4 mã đề (101–104)</option>',
      '            <option value="6">6 mã đề (101–106)</option>',
      '          </select>',
      '        </div>',
      '        <div>',
      '          <label class="ece-label" for="ece-subexam-limit">Rút ngẫu nhiên số câu (0 = tất cả)</label>',
      '          <input id="ece-subexam-limit" class="ece-input" type="number" min="0" step="1" placeholder="0" />',
      '        </div>',
      '      </div>',
      '      <label class="ece-switch-row" for="ece-anti-cheat">',
      '        <span class="ece-switch-text">',
      '          <span class="ece-switch-title">🛡️ Giám sát chuyển Tab &amp; Watermark phòng thi</span>',
      '          <span class="ece-switch-sub">Cảnh báo và ghi nhận khi thí sinh rời khỏi tab làm bài.</span>',
      '        </span>',
      '        <span class="ece-switch"><input id="ece-anti-cheat" type="checkbox" /><span class="ece-slider"></span></span>',
      '      </label>',
      '      <label class="ece-switch-row" for="ece-require-info">',
      '        <span class="ece-switch-text">',
      '          <span class="ece-switch-title">🪪 Yêu cầu nhập Họ tên &amp; Lớp trước khi thi</span>',
      '          <span class="ece-switch-sub">Bật để thí sinh điền thông tin hiển thị trên phiếu kết quả cục bộ.</span>',
      '        </span>',
      '        <span class="ece-switch"><input id="ece-require-info" type="checkbox" /><span class="ece-slider"></span></span>',
      '      </label>',
      '      <div>',
      '        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:5px;flex-wrap:wrap;">',
      '          <label class="ece-label" for="ece-new-password" style="margin-bottom:0;">Mật khẩu bảo vệ đề (tùy chọn)</label>',
      '          <span id="ece-pwd-status" class="ece-pwd-badge is-open">🔓 Mở tự do</span>',
      '        </div>',
      '        <input id="ece-new-password" class="ece-input" type="password" autocomplete="new-password" placeholder="Nhập mật khẩu mới hoặc để trống để giữ nguyên" />',
      '        <label id="ece-clear-pwd-wrap" style="display:none;align-items:center;gap:6px;margin-top:8px;font-size:12px;font-weight:700;cursor:pointer;">',
      '          <input id="ece-clear-password" type="checkbox" />',
      '          <span>Gỡ bỏ mật khẩu bảo vệ hiện tại (chuyển thành Mở tự do)</span>',
      '        </label>',
      '      </div>',
      '    </div>',
      '  </form>',
      '  <div class="ece-footer">',
      '    <button type="button" class="ece-btn-cancel" id="ece-btn-cancel">Hủy</button>',
      '    <button type="button" class="ece-btn-save" id="ece-btn-save">💾 Lưu thay đổi</button>',
      '  </div>',
      '</div>'
    ].join('\n');

    document.body.appendChild(overlay);
    bindModalEvents(overlay);
    return overlay;
  }

  function setError(msg) {
    var box = document.getElementById('ece-error-box');
    if (!box) return;
    if (msg) {
      box.textContent = msg;
      box.hidden = false;
    } else {
      box.textContent = '';
      box.hidden = true;
    }
  }

  function updateDurationChipHighlights() {
    var durEl = document.getElementById('ece-duration');
    var val = durEl ? parseInt(durEl.value, 10) : NaN;
    var chips = document.querySelectorAll('#ece-duration-chips .ece-chip');
    chips.forEach(function (chip) {
      var mins = parseInt(chip.getAttribute('data-mins'), 10);
      chip.classList.toggle('is-active', !isNaN(val) && val === mins);
    });
  }

  function applyModeUI(nextMode, options) {
    var opts = options || {};
    state.mode = nextMode === 'practice' ? 'practice' : 'exam';
    var btnExam = document.getElementById('ece-mode-exam');
    var btnPractice = document.getElementById('ece-mode-practice');
    var durEl = document.getElementById('ece-duration');
    var attEl = document.getElementById('ece-max-attempts');
    var hintEl = document.getElementById('ece-duration-hint');

    if (btnExam) btnExam.classList.toggle('is-active', state.mode === 'exam');
    if (btnPractice) btnPractice.classList.toggle('is-active', state.mode === 'practice');

    if (state.mode === 'exam') {
      if (opts.interactive && durEl && parseInt(durEl.value, 10) === 0) {
        durEl.value = '45';
      }
      if (attEl) {
        attEl.value = '1';
        attEl.disabled = true;
      }
      if (hintEl) {
        hintEl.textContent = 'Chế độ Kiểm tra yêu cầu thời gian 1–300 phút và cố định 1 lượt làm bài.';
      }
    } else {
      if (attEl) {
        attEl.disabled = false;
        if (opts.interactive && attEl.value === '1') {
          attEl.value = '0';
        }
      }
      if (hintEl) {
        hintEl.textContent = 'Chế độ Tự luyện cho phép đặt 0 phút (Không giới hạn giờ) hoặc 1–300 phút.';
      }
    }
    updateDurationChipHighlights();
  }

  function bindModalEvents(overlay) {
    var btnClose = document.getElementById('ece-btn-close');
    var btnCancel = document.getElementById('ece-btn-cancel');
    var btnSave = document.getElementById('ece-btn-save');
    var form = document.getElementById('ece-form');
    var btnExam = document.getElementById('ece-mode-exam');
    var btnPractice = document.getElementById('ece-mode-practice');
    var durEl = document.getElementById('ece-duration');
    var chipsWrap = document.getElementById('ece-duration-chips');

    if (btnClose) btnClose.addEventListener('click', close);
    if (btnCancel) btnCancel.addEventListener('click', close);
    if (btnSave) btnSave.addEventListener('click', saveChanges);
    if (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        saveChanges();
      });
    }

    overlay.addEventListener('click', function (e) {
      if (e.target === overlay) close();
    });

    if (btnExam) {
      btnExam.addEventListener('click', function () {
        applyModeUI('exam', { interactive: true });
      });
    }
    if (btnPractice) {
      btnPractice.addEventListener('click', function () {
        applyModeUI('practice', { interactive: true });
      });
    }

    if (durEl) {
      durEl.addEventListener('input', function () {
        var val = parseInt(durEl.value, 10);
        if (val === 0 && state.mode === 'exam') {
          applyModeUI('practice', { interactive: true });
        } else {
          updateDurationChipHighlights();
        }
      });
    }

    if (chipsWrap) {
      chipsWrap.addEventListener('click', function (e) {
        var btn = e.target && e.target.closest ? e.target.closest('.ece-chip') : null;
        if (!btn) return;
        var mins = parseInt(btn.getAttribute('data-mins'), 10);
        if (isNaN(mins) || !durEl) return;
        durEl.value = String(mins);
        if (mins === 0 && state.mode === 'exam') {
          applyModeUI('practice', { interactive: true });
        } else {
          updateDurationChipHighlights();
        }
      });
    }
  }

  function populateSubjects(currentSubject) {
    var select = document.getElementById('ece-subject');
    if (!select) return;
    var list = DEFAULT_SUBJECTS.slice();
    var cleanSubj = String(currentSubject || '').trim();
    if (cleanSubj && list.indexOf(cleanSubj) === -1) {
      list.push(cleanSubj);
    }
    select.innerHTML = list.map(function (s) {
      return '<option value="' + escapeHtml(s) + '">' + escapeHtml(s) + '</option>';
    }).join('');
    select.value = cleanSubj || list[0];
  }

  function open(examId) {
    if (!examId) return;
    var exam = typeof window.findExamById === 'function' ? window.findExamById(examId) : null;
    if (!exam) {
      if (typeof window.showCuteToast === 'function') {
        window.showCuteToast('Không tìm thấy bài thi cần chỉnh sửa!', '⚠️', 'warning');
      }
      return;
    }

    state.examId = exam.id;
    state.lastFocusedEl = document.activeElement;

    var overlay = ensureModalElement();
    setError('');

    var qCount = Array.isArray(exam.questions) ? exam.questions.length : 0;
    var preserveText = document.getElementById('ece-question-preserve-text');
    if (preserveText) {
      preserveText.textContent = 'Bảo toàn 100% nội dung ' + qCount + ' câu hỏi, công thức KaTeX, ảnh minh họa và đáp án gốc.';
    }

    var titleEl = document.getElementById('ece-title');
    if (titleEl) titleEl.value = exam.title || '';

    populateSubjects(exam.subject || 'Toán học');

    var gradeEl = document.getElementById('ece-grade');
    if (gradeEl) {
      var g = String(exam.grade || '11');
      if (g !== '10' && g !== '11' && g !== '12') g = '11';
      gradeEl.value = g;
    }

    var noteEl = document.getElementById('ece-note');
    if (noteEl) noteEl.value = exam.note || '';

    var initialMode = exam.mode === 'practice' ? 'practice' : 'exam';
    var durEl = document.getElementById('ece-duration');
    if (durEl) {
      var isUnlimited = initialMode === 'practice' && Number(exam.duration) === 0;
      durEl.value = isUnlimited ? '0' : String(Math.max(1, parseInt(exam.duration, 10) || 45));
    }

    var shufQEl = document.getElementById('ece-shuffle-questions');
    var shufOEl = document.getElementById('ece-shuffle-options');
    var hasQ = exam.shuffleQuestions !== undefined ? Boolean(exam.shuffleQuestions) : Boolean(exam.shuffle);
    var hasO = exam.shuffleOptions !== undefined ? Boolean(exam.shuffleOptions) : Boolean(exam.shuffle);
    if (shufQEl) shufQEl.checked = hasQ;
    if (shufOEl) shufOEl.checked = hasO;

    var scoreEl = document.getElementById('ece-scoring-mode');
    if (scoreEl) scoreEl.value = exam.scoringMode === 'equal' ? 'equal' : 'moet';

    var attEl = document.getElementById('ece-max-attempts');
    if (attEl) {
      var att = initialMode === 'exam' ? '1' : String(parseInt(exam.maxAttempts, 10) || 0);
      var hasOpt = Array.prototype.some.call(attEl.options, function (o) { return o.value === att; });
      if (!hasOpt) {
        var extraOpt = document.createElement('option');
        extraOpt.value = att;
        extraOpt.textContent = 'Tối đa ' + att + ' lượt';
        attEl.appendChild(extraOpt);
      }
      attEl.value = att;
    }

    var subCountEl = document.getElementById('ece-subexam-count');
    if (subCountEl) {
      var sc = String(parseInt(exam.subExamCount, 10) || 1);
      var hasScOpt = Array.prototype.some.call(subCountEl.options, function (o) { return o.value === sc; });
      subCountEl.value = hasScOpt ? sc : '1';
    }

    var subLimitEl = document.getElementById('ece-subexam-limit');
    if (subLimitEl) {
      subLimitEl.value = String(Math.max(0, parseInt(exam.subExamLimit, 10) || 0));
      if (qCount > 0) subLimitEl.max = String(qCount);
    }

    var antiCheatEl = document.getElementById('ece-anti-cheat');
    if (antiCheatEl) antiCheatEl.checked = Boolean(exam.antiCheat);

    var reqInfoEl = document.getElementById('ece-require-info');
    if (reqInfoEl) reqInfoEl.checked = exam.requireInfo !== undefined ? Boolean(exam.requireInfo) : true;

    var hasPwd = Boolean(exam.passwordHash || exam.password);
    var pwdStatusEl = document.getElementById('ece-pwd-status');
    var clearPwdWrap = document.getElementById('ece-clear-pwd-wrap');
    var clearPwdEl = document.getElementById('ece-clear-password');
    var newPwdEl = document.getElementById('ece-new-password');

    if (newPwdEl) newPwdEl.value = '';
    if (clearPwdEl) clearPwdEl.checked = false;
    if (clearPwdWrap) clearPwdWrap.style.display = hasPwd ? 'flex' : 'none';
    if (pwdStatusEl) {
      pwdStatusEl.className = 'ece-pwd-badge ' + (hasPwd ? 'is-locked' : 'is-open');
      pwdStatusEl.textContent = hasPwd ? '🔒 Đang đặt mật khẩu' : '🔓 Mở tự do';
    }

    applyModeUI(initialMode, { interactive: false });

    overlay.removeAttribute('hidden');
    var body = overlay.querySelector('.ece-body');
    if (body) body.scrollTop = 0;
    if (titleEl) {
      setTimeout(function () {
        titleEl.focus();
      }, 40);
    }
  }

  function close() {
    var overlay = document.getElementById(OVERLAY_ID);
    if (!overlay || overlay.hasAttribute('hidden')) return;
    overlay.setAttribute('hidden', '');
    state.examId = null;
    if (state.lastFocusedEl && typeof state.lastFocusedEl.focus === 'function' && document.body.contains(state.lastFocusedEl)) {
      try {
        state.lastFocusedEl.focus();
      } catch (e) { }
    }
    state.lastFocusedEl = null;
  }

  function isOpen() {
    var overlay = document.getElementById(OVERLAY_ID);
    return Boolean(overlay && !overlay.hasAttribute('hidden'));
  }

  async function saveChanges() {
    if (state.isSaving || !state.examId) return;
    var exam = typeof window.findExamById === 'function' ? window.findExamById(state.examId) : null;
    if (!exam) {
      setError('Không tìm thấy dữ liệu bài thi để lưu.');
      return;
    }

    var titleEl = document.getElementById('ece-title');
    var subjectEl = document.getElementById('ece-subject');
    var gradeEl = document.getElementById('ece-grade');
    var noteEl = document.getElementById('ece-note');
    var durEl = document.getElementById('ece-duration');
    var shufQEl = document.getElementById('ece-shuffle-questions');
    var shufOEl = document.getElementById('ece-shuffle-options');
    var scoreEl = document.getElementById('ece-scoring-mode');
    var attEl = document.getElementById('ece-max-attempts');
    var subCountEl = document.getElementById('ece-subexam-count');
    var subLimitEl = document.getElementById('ece-subexam-limit');
    var antiCheatEl = document.getElementById('ece-anti-cheat');
    var reqInfoEl = document.getElementById('ece-require-info');
    var newPwdEl = document.getElementById('ece-new-password');
    var clearPwdEl = document.getElementById('ece-clear-password');

    var nextTitle = titleEl ? titleEl.value.trim() : '';
    if (!nextTitle) {
      setError('Tên bài thi không được để trống.');
      if (titleEl) titleEl.focus();
      return;
    }

    var nextMode = state.mode === 'practice' ? 'practice' : 'exam';
    var rawDur = durEl ? parseInt(durEl.value, 10) : NaN;
    if (isNaN(rawDur) || rawDur < 0 || rawDur > 300) {
      setError('Thời gian làm bài phải nằm trong khoảng 0–300 phút.');
      if (durEl) durEl.focus();
      return;
    }
    if (nextMode === 'exam' && rawDur < 1) {
      setError('Chế độ Thi thử tính giờ yêu cầu thời gian tối thiểu 1 phút (hoặc chuyển sang Tự luyện để đặt 0 phút).');
      if (durEl) durEl.focus();
      return;
    }

    var qCount = Array.isArray(exam.questions) ? exam.questions.length : 0;
    var nextSubLimit = subLimitEl ? (parseInt(subLimitEl.value, 10) || 0) : 0;
    if (nextSubLimit < 0) nextSubLimit = 0;
    if (qCount > 0 && nextSubLimit > qCount) nextSubLimit = qCount;

    var nextSubCount = subCountEl ? Math.max(1, parseInt(subCountEl.value, 10) || 1) : 1;
    var nextShufQ = shufQEl ? Boolean(shufQEl.checked) : false;
    var nextShufO = shufOEl ? Boolean(shufOEl.checked) : false;
    var nextMaxAtt = nextMode === 'exam' ? 1 : Math.max(0, parseInt(attEl ? attEl.value : '0', 10) || 0);

    var saveBtn = document.getElementById('ece-btn-save');
    state.isSaving = true;
    if (saveBtn) saveBtn.disabled = true;
    setError('');

    try {
      var nextPwdSalt = exam.passwordSalt || '';
      var nextPwdHash = exam.passwordHash || '';
      var newPwd = newPwdEl ? newPwdEl.value.trim() : '';

      if (newPwd) {
        if (typeof window.hashExamPassword === 'function') {
          var hashed = await window.hashExamPassword(newPwd);
          nextPwdSalt = hashed.salt;
          nextPwdHash = hashed.hash;
        }
      } else if (clearPwdEl && clearPwdEl.checked) {
        nextPwdSalt = '';
        nextPwdHash = '';
      }

      var prevDur = Number(exam.duration);
      var prevMode = exam.mode === 'practice' ? 'practice' : 'exam';
      var prevShufQ = exam.shuffleQuestions !== undefined ? Boolean(exam.shuffleQuestions) : Boolean(exam.shuffle);
      var prevShufO = exam.shuffleOptions !== undefined ? Boolean(exam.shuffleOptions) : Boolean(exam.shuffle);
      var prevSubCount = parseInt(exam.subExamCount, 10) || 1;
      var prevSubLimit = parseInt(exam.subExamLimit, 10) || 0;

      var configAffectsSession = (
        prevDur !== rawDur ||
        prevMode !== nextMode ||
        prevShufQ !== nextShufQ ||
        prevShufO !== nextShufO ||
        prevSubCount !== nextSubCount ||
        prevSubLimit !== nextSubLimit
      );

      var updatedExam = Object.assign({}, exam, {
        title: nextTitle,
        subject: subjectEl ? subjectEl.value : (exam.subject || 'Toán học'),
        grade: gradeEl ? gradeEl.value : (exam.grade || '11'),
        note: noteEl ? noteEl.value.trim() : '',
        mode: nextMode,
        duration: rawDur,
        shuffleQuestions: nextShufQ,
        shuffleOptions: nextShufO,
        shuffle: Boolean(nextShufQ || nextShufO),
        scoringMode: scoreEl && scoreEl.value === 'equal' ? 'equal' : 'moet',
        maxAttempts: nextMaxAtt,
        subExamCount: nextSubCount,
        subExamLimit: nextSubLimit,
        antiCheat: antiCheatEl ? Boolean(antiCheatEl.checked) : false,
        requireInfo: reqInfoEl ? Boolean(reqInfoEl.checked) : true,
        password: '',
        passwordSalt: nextPwdSalt,
        passwordHash: nextPwdHash,
        updatedTimestamp: Date.now()
      });

      if (typeof window.registerExamInMemory === 'function') {
        window.registerExamInMemory(updatedExam, false);
      }
      if (configAffectsSession && typeof window.clearActiveExamDraft === 'function') {
        window.clearActiveExamDraft(updatedExam.id);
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

      var startModal = document.getElementById('modal-start-exam');
      var currentStartId = typeof window.getPendingStartExamId === 'function' ? window.getPendingStartExamId() : '';
      if (startModal && !startModal.classList.contains('hidden') && currentStartId === updatedExam.id && typeof window.openStartExamModal === 'function') {
        var previewFlag = typeof window.isPendingStartPreview === 'function' ? Boolean(window.isPendingStartPreview()) : false;
        window.openStartExamModal(updatedExam.id, previewFlag);
      }

      close();

      if (typeof window.showCuteToast === 'function') {
        window.showCuteToast('✅ Đã lưu thay đổi cấu hình bài thi!', '⚙️', 'success');
      }
    } catch (err) {
      setError('Không thể lưu cấu hình: ' + (err && err.message ? err.message : 'Lỗi không xác định'));
    } finally {
      state.isSaving = false;
      if (saveBtn) saveBtn.disabled = false;
    }
  }

  window.ExamConfigEditor = {
    open: open,
    close: close,
    isOpen: isOpen
  };
})();
