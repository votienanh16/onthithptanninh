const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const ID_RE = /^[A-Z0-9]{6}$/;
const EXAM_TTL_SEC = 604800;
const MAX_BYTES = 20 * 1024 * 1024;

function json(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...extraHeaders
    }
  });
}

function generateExamId() {
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  let out = '';
  for (let i = 0; i < 6; i++) {
    out += ALPHABET.charAt(bytes[i] & 31);
  }
  return out;
}

async function handlePostExam(request, env) {
  try {
    if (!env || !env.EXAMS_KV) {
      return json({ status: 'error', message: 'Chưa cấu hình KV binding EXAMS_KV trên Cloudflare Pages.' }, 500);
    }

    const rawText = await request.text();
    const byteLength = new TextEncoder().encode(rawText).byteLength;
    if (byteLength > MAX_BYTES) {
      return json({ status: 'error', message: 'Dung lượng đề thi vượt quá giới hạn cho phép (20 MB).' }, 413);
    }

    let body;
    try {
      body = JSON.parse(rawText);
    } catch (_) {
      return json({ status: 'error', message: 'Dữ liệu gửi lên không phải JSON hợp lệ.' }, 400);
    }

    if (!body || typeof body !== 'object') {
      return json({ status: 'error', message: 'Dữ liệu đề thi không hợp lệ.' }, 400);
    }

    let examPayload = body.examPayload;
    if (typeof examPayload === 'string') {
      try {
        examPayload = JSON.parse(examPayload);
      } catch (_) {
        return json({ status: 'error', message: 'Dữ liệu đề thi (examPayload) không hợp lệ.' }, 400);
      }
    }

    if (!examPayload || typeof examPayload !== 'object' || !Array.isArray(examPayload.questions) || examPayload.questions.length === 0) {
      return json({ status: 'error', message: 'Đề thi phải có ít nhất 1 câu hỏi hợp lệ.' }, 400);
    }

    const examTitle = String(body.examTitle || examPayload.title || 'Đề thi').trim().slice(0, 200) || 'Đề thi';

    let examId = '';
    for (let attempt = 0; attempt < 10; attempt++) {
      const candidate = generateExamId();
      const existing = await env.EXAMS_KV.get('exam:' + candidate);
      if (existing === null || existing === undefined) {
        examId = candidate;
        break;
      }
    }
    if (!examId) {
      return json({ status: 'error', message: 'Không thể khởi tạo mã đề duy nhất, vui lòng thử lại.' }, 500);
    }

    await env.EXAMS_KV.put(
      'exam:' + examId,
      JSON.stringify({ examTitle, examPayload }),
      { expirationTtl: EXAM_TTL_SEC }
    );

    return json({ status: 'success', examId }, 200);
  } catch (err) {
    return json({ status: 'error', message: 'Lỗi máy chủ: ' + (err && err.message ? err.message : String(err)) }, 500);
  }
}

async function handleGetExam(url, env) {
  try {
    if (!env || !env.EXAMS_KV) {
      return json({ status: 'error', message: 'Chưa cấu hình KV binding EXAMS_KV trên Cloudflare Pages.' }, 500);
    }

    const examId = String(url.searchParams.get('id') || '').trim().toUpperCase();
    if (!ID_RE.test(examId)) {
      return json({ status: 'error', message: 'Không tìm thấy mã đề hoặc đề thi đã hết hạn.' }, 404);
    }

    const raw = await env.EXAMS_KV.get('exam:' + examId);
    if (!raw) {
      return json({ status: 'error', message: 'Không tìm thấy mã đề hoặc đề thi đã hết hạn.' }, 404);
    }

    let stored;
    try {
      stored = JSON.parse(raw);
    } catch (_) {
      return json({ status: 'error', message: 'Dữ liệu đề thi trong kho lưu trữ bị lỗi.' }, 500);
    }

    return json({
      status: 'success',
      examTitle: stored.examTitle || '',
      examPayload: stored.examPayload
    }, 200);
  } catch (err) {
    return json({ status: 'error', message: 'Lỗi máy chủ: ' + (err && err.message ? err.message : String(err)) }, 500);
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === '/api/exam') {
      if (request.method === 'POST') {
        return handlePostExam(request, env);
      }
      if (request.method === 'GET') {
        return handleGetExam(url, env);
      }
      return json({ status: 'error', message: 'Method Not Allowed' }, 405, { Allow: 'GET, POST' });
    }

    if (env && env.ASSETS && typeof env.ASSETS.fetch === 'function') {
      return env.ASSETS.fetch(request);
    }
    return new Response('Not Found', { status: 404 });
  }
};
