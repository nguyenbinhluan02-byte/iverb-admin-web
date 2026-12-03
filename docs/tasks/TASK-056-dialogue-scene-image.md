# TASK-056: Ô ảnh cảnh trong trình sửa Dialogue

- **Status:** in-progress
- **Created:** 2026-12-03
- **Branch:** feat/task-056-dialogue-scene-image

## Mục tiêu
User 2026-12-03: tự thêm ảnh nền hợp tình huống (vd trong quán cà phê) cho màn intro từng Dialogue.

## Phạm vi
**In scope**
- Trình sửa Dialogue: ô "Scene picture" (ImageDrop, kéo thả / chọn file, tự nén WebP, cảnh báo nhỏ hơn 1000×500), lưu `content.scene_image`.

**Out of scope**
- Tạo ảnh bằng AI.

## Checklist
- [x] Model + editor + test
- [x] yarn build / lint / test (160/160)
- [ ] BE TASK-094 merge + db push Dev

## File dự kiến thay đổi
- `src/features/topics/activityModel.ts`, `src/features/topics/ActivityEditor.tsx`, test

## Notes
- BE: iverb-supabase TASK-094. App: TASK-151.
