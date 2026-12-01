# TASK-047: Topics — màn admin (3.3.0)

- **Status:** done
- **Created:** 2026-12-01
- **Branch:** feat/topics-admin → `release/v3.3.0`
- **BE:** iverb-supabase TASK-078 (PR #103)
- **Design:** canvas "Quiz Admin v3" → Topics

## Mục tiêu
Quản lý tab Topics của app: danh sách chủ đề, sửa chủ đề / bài / từ, icon PNG (upload hoặc AI), khoá Free/Premium theo bài, ảnh từ bằng AI (từng từ hoặc hàng loạt), bản dịch meaning + 2 câu ví dụ (từng từ hoặc cả chủ đề).

## Phạm vi
**In scope**
- Sidebar "Topics" (số từ chưa có ảnh), `/topics`, `/topics/:id`.
- Danh sách: thống kê, bảng chủ đề (đổi thứ tự, truy cập, ảnh, bản dịch, trạng thái), Generate missing images, Translate all, New topic.
- Sửa chủ đề: tên, mô tả, nhóm, icon PNG (Upload / AI / Remove), màu thẻ, trạng thái; bài: thêm / đổi thứ tự / xoá, icon bài, tên, Free/Premium; từ của bài.
- Ngăn sửa từ: ảnh (AI + gợi ý / upload / xoá), từ, IPA, loại từ, nghĩa, định nghĩa, 2 câu ví dụ, cụm từ, phát âm (TTS uk-f), bản dịch theo ngôn ngữ.
- Hộp tạo icon AI (prompt, kiểu, 4 phương án), hộp tạo ảnh / dịch hàng loạt (tiến độ).

**Out of scope**
- Xem trước trên điện thoại.

## Checklist
- [x] services/topics.ts, model + test
- [x] Danh sách, sửa chủ đề, ngăn sửa từ, hộp AI / hàng loạt
- [x] `yarn build`, `yarn lint` (không lỗi), `yarn test` 139/139
- [x] Deploy BE TASK-078 lên Dev, `yarn sync:types`; user xem trên localhost:5173 (2026-12-01)

## File dự kiến thay đổi
- `src/services/topics.ts`, `src/features/topics/*`, `src/App.tsx`, `src/components/Sidebar.tsx`

## Notes
- RPC Topics gọi qua wrapper `rpc()` trong `services/topics.ts` (chưa có trong `database.types.ts` tới khi BE deploy + sync types).
- Icon PNG upload thẳng (giữ nền trong suốt, không nén WebP), ≤ 500 KB. Ảnh từ dùng `ImageDrop` (WebP 1600).
- Ảnh hàng loạt: `admin_topic_words_without_image` → `admin-lesson-media {image}` 4 từ cùng lúc → `admin_set_word_image`.
- Dịch: `admin-translate {topic_id | topic_lesson_id}`; "Translate this lesson" trong ngăn từ (function chưa dịch được 1 từ riêng).
- Phát âm: từ mới / đổi chữ → TTS uk-f khi lưu (`ensureAudio`).
