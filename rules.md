# Quy Chuẩn Kỹ Thuật & Thiết Kế Hệ Thống Ôn Thi Trực Tuyến - THPT An Ninh

> **QUY TẮC BẮT BUỘC:** Trước khi sửa code, luôn tra cứu Bản đồ mã nguồn trong `rules.md` và chỉ đọc đúng khoảng số dòng liên quan, tuyệt đối không đọc lại toàn bộ tệp `index.html` từ đầu đến cuối.

Tài liệu này quy định các nguyên tắc kiến trúc, hạ tầng triển khai, cấu trúc đề thi và quy chuẩn giao diện cho dự án **Hệ Thống Ôn Thi Trực Tuyến - THPT An Ninh (Tây Ninh)**.

---

## 0. Bản Đồ Mã Nguồn & Sơ Đồ Tệp Phẳng — `D:\KHKT\onthithptanninh\`

### Sơ đồ tệp phẳng tại thư mục gốc (không còn thư mục con `assets/`, `icons/`, `js/`)

> **QUY TẮC ĐƯỜNG DẪN PHẲNG:** Toàn bộ tệp ứng dụng (tổng `< 100` tệp lẻ, sẵn sàng tải 1 lần lên GitHub web bằng `Ctrl + A`) được đặt ngang hàng `index.html` tại thư mục gốc. Mọi đường dẫn nội bộ trong `index.html`, `manifest.json`, `sw.js` phải dùng đường dẫn tương đối không có dấu `/` ở đầu (`avatar-ho-chi-minh.jpg`, `icon-192.png`, `auto-formatter.js`...) và khớp chữ HOA/thường 100% để chạy đồng thời khi mở trực tiếp `file:///...` lẫn trên `https://onthithptanninh.pages.dev/`.

| Nhóm tệp | Tên tệp tại thư mục gốc | Vai trò |
| :--- | :--- | :--- |
| **Ứng dụng chính** | `index.html` (`15.375` dòng) | Giao diện & toàn bộ engine ôn thi, phòng thi, chấm điểm |
| **Module JS mở rộng** | `auto-formatter.js`, `exam-config-editor.js` | Bộ tự động chuẩn hóa đề Azota & trình sửa cấu hình đề |
| **PWA & Offline** | `manifest.json`, `sw.js` | Cấu hình cài đặt PWA & Service Worker cache-first/network-first |
| **Biểu tượng & Ảnh bìa** | `logo.png`, `icon.svg`, `icon-192.png`, `icon-512.png`, `apple-touch-icon.png`, `screenshot-wide.png`, `screenshot-narrow.png` | Logo trường, icon PWA nền trong suốt (192/512) & ảnh chụp màn hình |
| **Ảnh chân dung động lực (31 ảnh)** | `avatar-*.jpg` (`avatar-abraham-lincoln.jpg` ... `avatar-warren-buffett.jpg`, viết thường toàn bộ) | Ảnh chân dung 120×120px cho Thông báo động lực (`MOTIVATION_QUOTES`) |
| **Minh chứng & Quy chuẩn** | `avatar-credits.txt`, `rules.md` | Nguồn Wikimedia Commons các ảnh chân dung & tài liệu quy chuẩn |

### Bản đồ mã nguồn `index.html` (`15.375` dòng)

| Khu vực | Khoảng dòng | Biến toàn cục / Hằng số quan trọng | Hàm chính |
| :--- | :--- | :--- | :--- |
| **CSS / Giao diện (`<head>`)** | `L1–L2952` (`<head>` & CDN `L4–L139`, `<style>` `L140–L2951`) | CSS vars `--spring-easing`, các class Pastel + Glassmorphism (`.glass-nav`, `.glass-floating`, `.inline-formula`, `#cute-toast`, `#motivation-alert-card`), `.anon-hide`/`.anon-only`, `@media (prefers-reduced-motion)`, `@media print` | *(Thuần CSS & cấu hình Tailwind `L64–L112`)* |
| **HTML khung trang** | `L2954–L6040` (`<header>` `L2959–L3242`, `<main>` `L3256–L5421`, Widgets/Modals/Footer `L5423–L6040`) | `#main-site-header`, `#nav-menu-dropdown`, các tab `#tab-home`..`#tab-result`, `#pomodoro-widget`, `#cute-toast`, `#motivation-alert-root` (`L5709–L5762`), `#modal-*`, `<footer>` (`#footer-telemetry-note`) | *(Gắn `onclick` tới các handler trong `<script>`)* |
| **State & LocalStorage** *(+ PWA, Telemetry, Anon, KaTeX helper)* | `L6042–L8456` | `TELEMETRY_ENDPOINT` (`L6055`), `OFFICIAL_SITE_URL`, `STORAGE_*_KEY`, `examsList`, `resultsList`, `soundEnabled`, `privacyMaskEnabled`, `anonShowcaseEnabled`, `activeExamSession`, `DEFAULT_AZOTA_SAMPLE`, `VAULT_TOPICS` | `sha256SyncHex`, `sha256AsyncHex`, `getOrCreateAnonTelemetryId`, `sendAnonymousTelemetry`, `initAnonShowcaseMode`, `applyAnonShowcaseMode`, `toggleAnonShowcaseMode`, `eraseAllPersonalLocalData`, `initPwaSupport`, `registerPwaServiceWorker` (`L6710`), `initSoundSettingsStorage`, `toggleSoundEnabled`, `initAppStorage`, `renderMathInElementSafe`, `refreshIconsAndMath`, `showCuteToast`, `seedDefaultExams` |
| **Motivation Alert** *(Thông báo truyền cảm hứng)* | `L6950–L7755` (HTML `L5709–L5762`, Avatar `L5716`) | `MOTIVATION_FIRST_DELAY_MS`, `MOTIVATION_INTERVAL_MS`, `MOTIVATION_DURATION_MS`, `MOTIVATION_QUOTES` (`L6986–L7378`), `motivationEnabled` | `initMotivationAlerts`, `refillMotivationDeck`, `getNextMotivationQuote`, `positionMotivationAlert`, `renderMotivationCountdownState`, `tickMotivationCountdown`, `showMotivationAlert`, `hideMotivationAlert`, `handleMotivationAvatarError`, `toggleMotivationAlerts`, `updateMotivationToggleUI` |
| **Chấm điểm & Nộp bài** *(Phòng thi & Anti-Cheat)* | `L8457–L10412` (Phòng thi `L8457–L9689`, Anti-Cheat `L9690–L9847`, Chấm điểm `L9848–L10412`) | `activeExamSession`, `examTimerInterval`, `lastViewedResult` | `formatSafeExamHTML` (`L8457`), `sanitizeImageUrl`, `openStartExamModal`, `confirmEnterExamRoom`, `launchActiveExam`, `startExamCountdownTimer`, `saveActiveExamDraft`, `buildExamQuestionCardHTML`, `selectMcqAnswer`, `selectTfAnswer`, `inputShortAnswer`, `updateExamPaletteAndProgress`, `isAntiCheatExamActive` (`L9690`), `recordTabViolation`, `compareShortAnswer`, `parseStrictNumericOrFraction`, `submitActiveExam` (`L9848`), `renderResultView`, `exportCurrentResultCSV`, `exportCurrentResultTXT` |
| **Đọc đề `.docx` & KaTeX / LMS** | `L10413–L12646` (Azota `L10413–L11015`, Share/Preview `L11016–L11491`, Upload `.docx/.pdf/.xlsx/.tex` `L11492–L12110`, Archive/BXH/Backup `L12111–L12646`) | `currentParsedQuestions`, `editingExamId` | `normalizeMobileExamText` (`L10413`), `stripEssaySections`, `parseAzotaText`, `handleIncomingExamFromUrl`, `parseAndPreviewAzota`, `compressImageDataUrl`, `serializeDocxNodeToAzotaMarkup`, `extractDocxAzotaText` (`L11492`), `extractPdfTextWithPdfJs`, `convertLatexExTestToAzota`, `convertSpreadsheetRowsToAzota`, `processUploadedFiles`, `saveCreatedExam`, `editExamById`, `renderArchiveExams`, `renderLeaderboardTable`, `exportLeaderboardCSV`, `openShareExamModal`, `importBackupJSON`, `exportAllBackupJSON` |
| **Kho câu hay sai** *(Vault & Radar)* | `L12647–L13742` | `wrongVaultList`, `VAULT_TOPICS` | `initWrongVaultStorage` (`L12647`), `recordWrongAnswerToVault`, `advanceVaultItemInterval`, `renderVaultTab`, `renderVaultRadarChart`, `startWrongVaultPractice` |
| **Flashcard 3D** | `L13743–L14038` | `flashcardDeck`, `flashcardStatuses` | `initFlashcardTab` (`L13743`), `buildFlashcardDeck`, `renderCurrentFlashcard`, `flipFlashcard`, `markFlashcardStatus` |
| **Phiếu kết quả PNG/PDF** | `L14039–L14196` | `lastViewedResult` | `computeResultPartBreakdown` (`L14039`), `renderResultReportCard`, `downloadResultReportPNG`, `printResultReportPDF` |
| **Speedrun 5 phút** | `L14197–L14664` | `speedrunState` | `initSpeedrunTab` (`L14197`), `startSpeedrunChallenge`, `renderSpeedrunQuestion`, `answerSpeedrunOption`, `finishSpeedrunChallenge` |
| **Study Streak & Pomodoro** | `L14665–L14951` | `studyStreakState`, `pomodoroState` | `initStudyStreakStorage` (`L14665`), `checkInStudyStreak`, `renderStudyStreakUI`, `togglePomodoroWidget`, `togglePomodoroCollapse`, `switchPomodoroMode`, `togglePomodoroTimer`, `renderPomodoroDisplay` |
| **Điều hướng & Khởi chạy** *(Main & Module JS ngoài)* | `L14952–L15375` (JS ngoài `L15371–L15372`) | `window._anNinhAppBootstrapped` | `toggleNavMenuDropdown` (`L14952`), `switchTab`, `renderHomeStatsAndExams`, `bootstrapApp` (`L15246`), `Object.assign(window, ...)`, `auto-formatter.js`, `exam-config-editor.js` |

---

## 1. Hạ Tầng & Đường Dẫn Chính Thức (Cloudflare Pages)

- **Địa chỉ triển khai chính thức:** `https://onthithptanninh.pages.dev/`
- **Nền tảng lưu trữ:** Cloudflare Pages (Web tĩnh 100%, không giới hạn băng thông và số lượng học sinh truy cập đồng thời).
- **Quy tắc đường dẫn & Chia sẻ:**
  - Mọi thẻ `<link rel="canonical">`, Open Graph (`og:url`), trình tạo Link chia sẻ (`buildExamShareUrl`) và thông báo đồng bộ trong ứng dụng đều trỏ về `https://onthithptanninh.pages.dev/` (hoặc origin `http(s)` hiện tại khi chạy thực tế).
  - Tuyệt đối không giữ các liên kết Netlify cũ, không thực hiện request tới `/api/*` hoặc `./exams-data.json` trên trang tĩnh (tránh lỗi 404 console), và không hiển thị cảnh báo giới hạn credit hay lượt truy cập.
  - Dữ liệu đề thi, kết quả bài làm và Bảng xếp hạng được lưu an toàn qua `localStorage` kết hợp Link chia sẻ nén (`LZString` `#de=...`), mã QR và gói sao lưu `.JSON`.

---

## 2. Quy Chuẩn Cấu Trúc Đề Thi (Chỉ 3 Phần Chuẩn — Bỏ Hoàn Toàn Tự Luận / Essay)

Hệ thống **chỉ hỗ trợ 3 dạng câu hỏi chuẩn cấu trúc mới của Bộ GD&ĐT**, đảm bảo **chấm điểm tự động 100%**:

1. **Phần I: Trắc nghiệm nhiều lựa chọn (`A, B, C, D`)**
   - Cú pháp: `Câu <n>. ...`, phương án `*A.` / `B.` / `C.` / `D.` hoặc `Đáp án: A..D`.
   - Trọng số chuẩn: **0.25 điểm / câu**.
2. **Phần II: Trắc nghiệm Đúng / Sai (`a, b, c, d`)**
   - Cú pháp: `Câu <n>. ...`, các mệnh đề `*a)` (Đúng), `b)` (Sai), `*c)` (Đúng), `d)` (Sai).
   - Quy tắc tính điểm từng ý chuẩn Bộ GD&ĐT (tối đa **1.0 điểm / câu**):
     - Đúng 1/4 ý: `0.10` điểm hệ số
     - Đúng 2/4 ý: `0.25` điểm hệ số
     - Đúng 3/4 ý: `0.50` điểm hệ số
     - Đúng 4/4 ý: `1.00` điểm hệ số
3. **Phần III: Trắc nghiệm Trả lời ngắn**
   - Cú pháp: `Câu <n>. ...` kèm khối `ANSWER KEYS` ở cuối đề (`1.123`, `2.234`...) hoặc dòng `Đáp án:` / `Đáp số:` ngay trong câu hỏi.
   - Hỗ trợ so sánh số học chính xác kể cả phân số (`1/2` tương đương `0.5` hoặc `0,5`) và tránh lỗi `parseFloat` sai lệch.
   - Trọng số chuẩn: **0.50 điểm / câu**.
4. **Quy tắc loại bỏ Tự luận (Essay):**
   - Không hiển thị, không tạo bộ lọc, không parse và không chấm câu hỏi Tự luận (`PHẦN IV. TỰ LUẬN`, `PHẦN TỰ LUẬN`, `TỰ LUẬN`...). Khi nhập văn bản hoặc tải file lên, các khối tiêu đề/câu hỏi thuộc mục Tự luận sẽ được tự động lược bỏ để đề thi luôn sạch và chấm tự động 100%.

---

## 3. Tiêu Chuẩn Giao Diện Pastel & Mobile-First Responsive

- **Typography:** Google Font **Quicksand** (`400, 500, 600, 700`), thân thiện với học sinh THPT.
- **Bảng màu Pastel chủ đạo:**
  - Nền kem dịu (`#FFFDF9`) phối gradient nhẹ Hồng Pastel (`#FFF0F5`), Xanh Bạc Hà (`#ECFDF5`), Vàng Bơ (`#FFFBEB`), Tím Lavender (`#F5F3FF`).
  - Trạng thái Đúng: Xanh lá Pastel (`bg-emerald-50`, `border-emerald-300`); Trạng thái Sai / Cảnh báo: Hồng Pastel (`bg-rose-50`, `border-rose-300`).
- **Thư viện giao diện & Công thức (CDN):**
  - Tailwind CSS Play CDN
  - Lucide Icons (`lucide@latest`)
  - KaTeX (`0.16.9`) hiển thị công thức Toán - Lý - Hóa
  - Mammoth.js (`.docx`), SheetJS (`.xlsx/.xls/.csv`), PDF.js (`.pdf`), LZString, QRCode
  - Chart.js (`4.4.1`), canvas-confetti (`1.9.2`), html2canvas (`1.4.1`).
- **Quy chuẩn Responsive & Bảo mật bắt buộc:**
  - Không tràn ngang trên mọi kích thước màn hình từ mobile `375px` đến desktop `1920px` (`overflow-x: hidden`, `.katex-display { overflow-x: auto }`, `.no-scrollbar`).
  - Khi ở Phòng thi (`#tab-exam`), ẩn thanh Header chính để thanh đồng hồ đếm ngược dính (`#exam-sticky-bar`) luôn nằm gọn `top-2` với `0px` che khuất.
  - Tất cả modal căn giữa theo viewport (`max-w-[calc(100vw-1.5rem)]`, `max-h-[88dvh]`), hỗ trợ bấm nền hoặc phím `Escape` để đóng.
  - Mọi URL ảnh đều được kiểm tra hợp lệ (`sanitizeImageUrl`) chống XSS; file xuất `.CSV` được escape dấu ngoặc kép và chặn Formula Injection (`=`, `+`, `-`, `@`).

---

## 4. Năm Tính Năng EdTech Nâng Cao (Client-Side 100%)

1. **Kho câu hay sai & Lặp lại ngắt quãng (`#tab-vault`, `STORAGE_VAULT_KEY`):**
   - Tự động lưu câu làm sai kèm đáp án đúng, giải thích, chuyên đề và mốc ôn tập giãn cách (`1 ngày → 3 ngày → 7 ngày`).
   - Tích hợp **Chart.js Radar Chart** (`#vault-radar-chart`) biểu diễn mức độ hay sai theo 6 chuyên đề cốt lõi và nút **"Ôn lại câu sai"** 1-click mở phòng luyện tập tức thì.
2. **Chế độ Flashcard lật mặt 3D (`#tab-flashcard`, `STORAGE_FLASHCARD_KEY`):**
   - Lấy dữ liệu Phần I & Phần II (hoặc từ Kho câu hay sai), thẻ lật 3D mượt (`perspective: 1000px`, `preserve-3d`), nút **"Đã nhớ"** / **"Cần ôn lại"**, hỗ trợ chạm & vuốt trái/phải trên điện thoại.
3. **Xuất Phiếu Phân Tích Kết Quả PNG / PDF (`#result-report-card`):**
   - Hiển thị tên học sinh, tên đề, tổng điểm, điểm chi tiết **Phần I - Trắc nghiệm**, **Phần II - Đúng/Sai**, **Phần III - Trả lời ngắn** và chuyên đề cần ôn lại; hỗ trợ **"Tải phiếu kết quả (PNG)"** (`html2canvas`) và **"In / Lưu PDF"**.
4. **Thử thách Speedrun 5 phút & Chuỗi Combo (`#tab-speedrun`, `STORAGE_SPEEDRUN_KEY`):**
   - Đồng hồ đếm ngược 300 giây, tính điểm theo chuỗi đúng liên tiếp (**Combo x1, x2, x3**), mascot nhảy cổ vũ, bắn `canvas-confetti` và lưu kỷ lục cá nhân (High Score) vào `localStorage`.
5. **Chuỗi ngày học (Study Streak) & Đồng hồ Pomodoro (`STORAGE_STREAK_KEY`, `#pomodoro-widget`):**
   - Biểu tượng ngọn lửa Study Streak hiển thị trên Header & Trang chủ theo ngày thực tế, kèm widget đồng hồ Pomodoro thu gọn ở góc màn hình (25 phút Tập trung / 5 phút Nghỉ ngơi) tự hiển thị khi vào chế độ Ôn luyện.

---

## 5. Chuẩn Đọc File Word (`.docx`) Azota Vật Lí / Toán Học & Công Thức Inline

1. **Chuyển đổi HTML giữ cấu trúc (`mammoth.convertToHtml` + DOM Serialization):**
   - Không dùng `extractRawText` làm trình đọc chính. Giữ nguyên cấu trúc đoạn văn (`<p>`, bảng `<td>/<th>`), chỉ số trên/dưới (`<sup>`, `<sub>` cho $A^2$, $v_{\max}$, $W_{\text{đ}}$, $x_1$) và ký hiệu Hy Lạp ($\omega, \varphi, \pi, \Delta...$).
   - Mọi ảnh công thức nhúng trong file Word được chuyển thành `<img src="data:image/..." class="inline-formula">` ngay đúng vị trí trong câu hỏi và từng phương án/mệnh đề (bảo toàn nền trong suốt PNG cho công thức nhỏ).
   - CSS `.inline-formula`: `display: inline-block; vertical-align: middle; max-height: 2.4em; margin: 0 2px; max-width: 100%; height: auto;` (co gọn còn `2.1em` trên màn hình `< 640px` để không làm vỡ nút đáp án A/B/C/D).
2. **Chuẩn hóa tách đề Azota 3 phần (`parseAzotaText`) & Chấm `ANSWER KEYS`:**
   - Bảo vệ thẻ `<img src="data:image/..." class="inline-formula">` bằng token tạm trước khi chạy regex để chuỗi base64 không gây tách nhầm `A.` / `a)`.
   - Nhận diện phương án Phần I (`*A.`, `B.`, `C.`, `D.`) và mệnh đề Phần II (`*a)`, `b)`, `c)`, `d)`) kể cả khi nội dung phương án chỉ có một thẻ `<img class="inline-formula">` hoặc bị bọc trong `<p>`, `<strong>`, `<u>`.
   - Khối `ANSWER KEYS` hỗ trợ phân tách bằng xuống dòng, dấu gạch đứng `|`, hoặc dấu `;` theo dạng `<số_câu>.<đáp_án>` (ví dụ `23.0,5 | 24.9 | 26.0,64`). Hàm `compareShortAnswer` chuẩn hóa cả dấu phẩy `,` và dấu chấm `.` (học sinh nhập `0.5` hay `0,5` đều được chấm đúng).
3. **Hiển thị an toàn đồng bộ (`formatSafeExamHTML` + KaTeX):**
   - Tất cả màn hình (Xem trước tạo đề `#tab-create`, Phòng thi `#tab-exam`, Xem kết quả `#tab-result`, Kho câu hay sai `#tab-vault`, Flashcard `#tab-flashcard`, Speedrun `#tab-speedrun`) đều dùng `formatSafeExamHTML` để render `<img class="inline-formula">`, `<sup>`, `<sub>` chống XSS kết hợp KaTeX (`$...$`, `$$...$$`).
