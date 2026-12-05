# Tasks

Mẫu: [`_TEMPLATE.md`](./_TEMPLATE.md). Mỗi task có phần FE (repo này) và BE (`iverb-supabase`) nếu cần; chỉ `done` khi cả hai xong.

| ID | Tiêu đề | BE | Status |
|---|---|---|---|
| [TASK-001](./TASK-001-scaffold-auth-layout.md) | Scaffold, đăng nhập email + password, layout | TASK-015 | done |
| [TASK-002](./TASK-002-library.md) | Library, View, History | TASK-016 | done |
| [TASK-003](./TASK-003-question-form.md) | Form tạo / sửa / reuse câu hỏi | TASK-017 | done |
| [TASK-004](./TASK-004-schedule.md) | Schedule, Choose from library, Reuse calendar | TASK-018 | done |
| [TASK-005](./TASK-005-today.md) | Today (bản đơn giản) | TASK-019 | done |
| TASK-006 | Submissions | | hoãn (2026-10-29) |
| [TASK-007](./TASK-007-firebase-hosting.md) | Deploy production lên Firebase Hosting | | in-progress |
| [TASK-008](./TASK-008-deploy-workflow.md) | GitHub Actions deploy production lên Firebase Hosting | | in-progress |
| [TASK-009](./TASK-009-server-paging.md) | Lọc + phân trang ở server (Library, Choose from library, explanations) | TASK-021 | done |
| [TASK-010](./TASK-010-library-pagination.md) | Library phân trang theo số trang (design mới) | TASK-022 | done |
| [TASK-011](./TASK-011-dropdown-in-modal.md) | Fix: dropdown lọc không mở được trong Choose from library | | done |
| [TASK-012](./TASK-012-rename-iverbs-admin.md) | Đổi tên hiển thị "Quiz Admin" → "IVerbs Admin" | | done |
| [TASK-013](./TASK-013-login-me-error.md) | Fix: đăng nhập im lặng khi `get_me` lỗi, không gọi lại sau khi sửa server | | done |
| [TASK-014](./TASK-014-today-replies.md) | Today: xem / xoá reply dưới user explanation | TASK-027 | done |
| [TASK-015](./TASK-015-schedule-test-date.md) | Fix: test Schedule lỗi theo ngày chạy (chặn deploy) | | done |
| [TASK-016](./TASK-016-avatar-photos.md) | Hiện ảnh đại diện thật (fallback chữ cái) | TASK-028 | done |
| [TASK-017](./TASK-017-today-reports.md) | Today: xử lý report explanation / reply (Dismiss / Delete, filter Reported) | TASK-029 | done |
| [TASK-018](./TASK-018-notifications.md) | Notifications: soạn + gửi push tới mọi user, lịch sử | TASK-032 | done |
| [TASK-019](./TASK-019-listening-questions.md) | Câu hỏi Listening: TTS / upload audio, Dictation, lọc listening | TASK-034, TASK-035 | in-progress |
| [TASK-020](./TASK-020-auto-moderation.md) | Today: bài bị kiểm duyệt tự động ẩn — lọc Auto-hidden, lý do, Approve / Delete | TASK-038 | in-progress |
| [TASK-021](./TASK-021-pick-view-question.md) | Choose from library: nút View xem đủ câu hỏi trước khi chọn | — | done |
| [TASK-022](./TASK-022-users-screen.md) | Users: danh sách tài khoản chỉ đọc (tìm, lọc, tháng tham gia, chi tiết + thống kê) | TASK-039 | done |
| [TASK-023](./TASK-023-users-trial.md) | Users: trạng thái Trial (lọc, pill, hạn dùng thử) | done |
| [TASK-024](./TASK-024-weeks-pages.md) | 3.1.0 sidebar v3, This week (dashboard), Weeks (danh sách tuần), bỏ Publish date ở form câu hỏi | TASK-052, TASK-053 | done |
| [TASK-025](./TASK-025-week-editor-lesson.md) | 3.1.0 week editor — tab Lesson: loại bài, thẻ grammar (8 block), thẻ vocab (ảnh, phát âm TTS / file), xem trước, Save & translate | TASK-052, TASK-054 | done |
| [TASK-026](./TASK-026-week-editor-questions.md) | 3.1.0 week editor — tab Daily questions: 7 ngày, viết / chọn từ library / sửa / gỡ câu, Tests lesson card | TASK-053 | done |
| [TASK-027](./TASK-027-week-editor-languages.md) | 3.1.0 week editor — Languages: trạng thái 24 ngôn ngữ, re-translate, mark reviewed, màn duyệt / sửa bản dịch từng thẻ | TASK-050, TASK-053 | done |
| [TASK-028](./TASK-028-move-week.md) | 3.1.0 chuyển bài sang tuần khác: nút ⇅ ở Weeks, "Move to week…" trong editor, dialog Move / Swap | TASK-055 | done |
| [TASK-029](./TASK-029-compress-images.md) | 3.1.0 nén ảnh bài học trước khi upload (1600 px, WebP 0.8), cảnh báo ảnh từ vựng < 800×500 | — | done |
| [TASK-030](./TASK-030-daily-preview-column.md) | App preview luôn hiện ở tab Daily questions (cột thứ 3, after answering) | done |
| [TASK-031](./TASK-031-app-config.md) | 3.1.0 trang App config (quảng cáo, trial, xem thử bài, link pháp lý), BE TASK-060 | done |
| [TASK-032](./TASK-032-push-image.md) | 3.1.0 gửi notification kèm ảnh (Android; iOS sau), BE TASK-061 | done |
| [TASK-033](./TASK-033-push-audience.md) | 3.1.0 chọn người nhận notification (phiên bản app, nền tảng, gói, user cụ thể), BE TASK-062 | done |
| [TASK-034](./TASK-034-preview-right.md) | Notifications: Preview sang cột phải, trên lịch sử Sent | — | done |
| [TASK-035](./TASK-035-ai-word-image.md) | 3.1.0 nút "Generate with AI" cho ảnh từ vựng, BE TASK-063 | in-progress |
| [TASK-036](./TASK-036-languages-header.md) | Thẻ Languages: nhãn nút gọn, mô tả tự xuống dòng để nút không bị đẩy xuống | done |
| [TASK-037](./TASK-037-lesson-native-ad.md) | App config: ô "Inside lessons" (`lesson_native_ad_every`, card quảng cáo trong bài học) | done |
| [TASK-038](./TASK-038-open-lessons.md) | App config: Lesson preview 0 = bài học mở cho mọi người (kể cả khách) | done |
| [TASK-039](./TASK-039-story-ads.md) | App config: quảng cáo trong story câu hỏi (`story_native_ad_every`), công tắc banner story ngày cũ | done |
| [TASK-040](./TASK-040-toggle-fix.md) | Sửa công tắc banner story (nút lệch) + field server chưa có không chặn lưu | done |
| [TASK-041](./TASK-041-question-interstitial.md) | App config: quảng cáo toàn màn hình khi mở story câu hỏi (`question_interstitial_every`) | done |
| [TASK-042](./TASK-042-free-can-answer.md) | App config: công tắc "Free users can answer" (`free_can_answer`) | done |
| [TASK-043](./TASK-043-free-can-reply.md) | App config: công tắc "Free users can reply" (`free_can_reply`) | done |
| [TASK-044](./TASK-044-reply-push-window.md) | App config: "Reply push window" (`reply_push_window_minutes`) | done |
| [TASK-045](./TASK-045-app-versions.md) | App config: nhóm "App versions" (`latest_version`, `min_supported_version`) cho nhắc / bắt buộc cập nhật | done |
| [TASK-046](./TASK-046-update-notes.md) | App config: "What's new in the latest version" (`latest_version_notes`, ≤ 5 dòng × 80 ký tự) | done |
| [TASK-047](./TASK-047-topics-admin.md) | 3.3.0 Topics: danh sách, sửa chủ đề / bài / từ, icon PNG + AI, khoá theo bài, ảnh / dịch hàng loạt | done |
| [TASK-048](./TASK-048-topic-banner-config.md) | App config: `topic_banner_every` (banner giữa các bước Topics) | done |
| [TASK-049](./TASK-049-topic-level.md) | Topics: chọn level CEFR cho chủ đề (BE TASK-081) | done |
| [TASK-050](./TASK-050-topic-activities.md) | Topics: soạn Useful phrases + Dialogue, bản dịch theo câu (BE TASK-083) | done |
| [TASK-051](./TASK-051-dialogue-free.md) | Topics: dialogue chọn Free / Premium (BE TASK-086) | done |
| [TASK-052](./TASK-052-talk-ai-admin.md) | Topics: Talk with AI (role-play nói với AI) + 4 key App config (BE TASK-088) | in-progress |
| [TASK-053](./TASK-053-talk-ai-ads.md) | Talk with AI: quảng cáo thêm lượt (2 key App config) + trial không mở Topics (BE TASK-091) | in-progress |
| [TASK-054](./TASK-054-dialogue-speak.md) | Dialogue nói: dịch câu trả lời đúng + key `dialogue_speak_pass` (BE TASK-092) | in-progress |
| [TASK-055](./TASK-055-dialogue-ai-check.md) | Công tắc AI chấm câu nói trong Dialogue (`dialogue_ai_check`) | done |
| [TASK-056](./TASK-056-dialogue-scene-image.md) | Ảnh cảnh + avatar nhân vật (Dialogue, Talk with AI; tải lên / AI) | in-progress |
| [TASK-057](./TASK-057-avatar-gender.md) | Avatar nhân vật khớp giới tính với giọng (Generate with AI + dòng Voice) | done |
| [TASK-058](./TASK-058-topic-level-tabs.md) | App config: chọn tab Beginner / Intermediate / Advanced cho từng level CEFR | in-progress |
| [TASK-059](./TASK-059-ai-always-premium.md) | Talk with AI luôn Premium: ẩn công tắc Free/Premium, sửa mô tả config | done |
| [TASK-060](./TASK-060-talk-ai-ad-period.md) | Talk with AI: chọn số quảng cáo + chu kỳ ngày / tuần / tháng / cả đời | in-progress |
