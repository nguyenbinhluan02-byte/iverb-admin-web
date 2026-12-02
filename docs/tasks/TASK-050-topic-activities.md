# TASK-050: Admin — soạn Useful phrases + Dialogue của chủ đề

- **Status:** done
- **Created:** 2026-12-02
- **Branch:** feat/task-050-topic-activities

## Mục tiêu
Design "Admin Topic Practice" (canvas, user duyệt 2026-12-02). BE: iverb-supabase TASK-083 (đã deploy Dev).

## Phạm vi
**In scope**
- Trang sửa chủ đề: cột trái thêm nhóm **Useful phrases** và **Practice · dialogue** (Add, Free/Premium, số bài tập, audio / ngôn ngữ).
- Panel soạn: bộ mẫu câu (câu hỏi, mẫu câu `___`, mẹo, cụm điền vào, bài tập choose / natural / build / type, đổi thứ tự, xoá) và hội thoại (scenario, người kia, emoji, phrases, lượt + câu đáp + giải thích). Kiểm tra như DB, lỗi hiện ngay.
- Save: tự tạo audio TTS cho câu mới (uk-f người học, uk-m người kia), giữ audio cũ.
- Ngăn kéo bản dịch: 24 ngôn ngữ, từng câu tiếng Anh → bản dịch, lưu = reviewed; "Translate missing with AI" (admin-translate `{topic_activity_id}`).
- Bộ mới: bộ 1–3 free mặc định; dialogue luôn Premium.

**Out of scope**
- Talk with AI (giai đoạn 2).

## Checklist
- [x] `services/topicActivities.ts`, `features/topics/activityModel.ts` (+ test 8)
- [x] `ActivityEditor.tsx`, `ActivityTranslations.tsx`, tích hợp `TopicEditorPage.tsx`
- [x] `yarn build`, `yarn lint` (0 lỗi, chỉ cảnh báo set-state-in-effect như các màn có sẵn), `yarn test` 147/147

## File dự kiến thay đổi
- `src/services/topicActivities.ts`
- `src/features/topics/activityModel.ts`, `activityModel.test.ts`, `ActivityEditor.tsx`, `ActivityTranslations.tsx`, `TopicEditorPage.tsx`

## Notes
- Chưa chạy thử bằng tài khoản admin trên trình duyệt.
- Đổi loại bài tập sẽ tạo bài trống loại mới (mất nội dung bài đó).
