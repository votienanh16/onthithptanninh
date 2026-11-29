(function () {
  'use strict';

  var STYLE_ID = 'share-simple-styles';
  var MODAL_ID = 'share-simple-modal';
  var BANNER_ID = 'share-simple-after-create-banner';
  var REQUEST_TIMEOUT_MS = 10000;
  var shortLinkCache = new Map();
  var inFlightRequests = new Map();
  var lastFocusedBeforeModal = null;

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
      '.ss-card{width:100%;max-width:480px;background:#ffffff;color:#0f172a;border:2px solid #fbcfe8;border-radius:24px;box-shadow:0 25px 50px -12px rgba(15,23,42,0.42);overflow:hidden;font-family:inherit;}',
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
      '.ss-url-row{display:flex;gap:8px;align-items:stretch;}',
      '.ss-input{flex:1;min-width:0;padding:10px 12px;border-radius:12px;border:1.5px solid #cbd5e1;background:#f8fafc;color:#0f172a;font-size:13px;font-weight:700;outline:none;}',
      '.ss-input:focus{border-color:#ec4899;box-shadow:0 0 0 3px rgba(236,72,153,0.16);}',
      'html[data-theme="dark"] .ss-input{background:#0f172a;border-color:#475569;color:#f8fafc;}',
      '.ss-btn-copy{padding:10px 16px;border-radius:12px;border:none;background:linear-gradient(135deg,#ec4899,#e11d48);color:#ffffff;font-size:13px;font-weight:800;cursor:pointer;white-space:nowrap;}',
      '.ss-btn-copy:hover{filter:brightness(1.06);}',
      '.ss-error{padding:12px 14px;border-radius:14px;background:#fff1f2;border:1.5px solid #fda4af;color:#be123c;font-size:13px;font-weight:700;line-height:1.45;word-break:break-word;}',
      'html[data-theme="dark"] .ss-error{background:#4c0519;border-color:#9f1239;color:#fecdd3;}',
      '.ss-foot{display:flex;justify-content:flex-end;padding:12px 20px 16px;border-top:1px solid #f1f5f9;}',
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
      '    <h3 class="ss-title" id="ss-modal-title">Chia sẻ link ngắn</h3>',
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
    lastFocusedBeforeModal = document.activeElement || null;
    var modal = ensureModal();
    modal.querySelector('#ss-modal-title').textContent = titleText || 'Chia sẻ link ngắn';
    modal.querySelector('#ss-modal-body').innerHTML = bodyHtml || '';
    modal.removeAttribute('hidden');
  }

  function closeModal() {
    var modal = document.getElementById(MODAL_ID);
    if (!modal || modal.hasAttribute('hidden')) return;
    modal.setAttribute('hidden', '');
    if (lastFocusedBeforeModal && typeof lastFocusedBeforeModal.focus === 'function' && document.body.contains(lastFocusedBeforeModal)) {
      try { lastFocusedBeforeModal.focus(); } catch (e) { }
    }
    lastFocusedBeforeModal = null;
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

  function showErrorModal(titleText, errorLine) {
    openModal(
      titleText || 'Không thể chia sẻ link ngắn',
      '<div class="ss-error">' + escapeHtml(errorLine) + '</div>'
    );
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
    var html = [
      '<p class="ss-sub">Đề: <strong>' + escapeHtml(examTitle) + '</strong> (mã <strong>' + escapeHtml(examId) + '</strong>, hiệu lực 7 ngày)</p>',
      '<div class="ss-url-row">',
      '  <input id="ss-short-url-input" class="ss-input" type="text" readonly value="' + escapeHtml(shortUrl) + '" />',
      '  <button type="button" id="ss-btn-copy" class="ss-btn-copy">Sao chép</button>',
      '</div>'
    ].join('');

    openModal('🔗 Link ngắn gửi bạn bè làm bài', html);

    var inputEl = document.getElementById('ss-short-url-input');
    var copyBtn = document.getElementById('ss-btn-copy');
    bindCopyControls(inputEl, copyBtn, shortUrl);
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

  function shareExamObject(exam, triggerBtn) {
    if (!exam || typeof exam !== 'object') {
      showErrorModal('Lỗi chia sẻ đề thi', 'Không tìm thấy dữ liệu đề thi để chia sẻ.');
      return Promise.resolve();
    }

    var origHtml = triggerBtn ? triggerBtn.innerHTML : '';
    if (triggerBtn) {
      triggerBtn.disabled = true;
      triggerBtn.textContent = 'Đang tạo link...';
    }

    return requestShortLink(exam)
      .then(function (res) {
        if (!res.ok) {
          showErrorModal('Lỗi tạo link ngắn', res.errorLine);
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

  function shareExamById(examId, triggerBtn) {
    var exam = typeof window.findExamById === 'function' ? window.findExamById(examId) : null;
    return shareExamObject(exam, triggerBtn);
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
        shareBtn.title = 'Tạo link ngắn gửi bạn bè làm bài';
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
      var prevRef = window.lastCreatedExam;
      var origHtml = btn.innerHTML;
      btn.disabled = true;
      btn.textContent = '⏳ Đang lưu & tạo link...';
      Promise.resolve(window.saveCreatedExam(false))
        .then(function () {
          if (window.lastCreatedExam && window.lastCreatedExam !== prevRef) {
            return shareExamObject(window.lastCreatedExam, btn);
          }
        })
        .finally(function () {
          btn.disabled = false;
          btn.innerHTML = origHtml;
        });
    } else if (window.lastCreatedExam) {
      shareExamObject(window.lastCreatedExam, btn);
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
      btn.textContent = '🔗 Lưu & Chia sẻ link ngắn';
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
        '  <span>⏳ Đang tự động tạo link ngắn gửi bạn bè cho đề <strong>' + titleHtml + '</strong>...</span>',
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
        '</div>'
      ].join('');
      bindCopyControls(
        document.getElementById('ss-banner-url-input'),
        document.getElementById('ss-banner-copy-btn'),
        state.shortUrl
      );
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
            showAfterCreateShareBanner(window.lastCreatedExam);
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
    loadSharedExamFromUrl: loadSharedExamFromUrl
  };
})();
