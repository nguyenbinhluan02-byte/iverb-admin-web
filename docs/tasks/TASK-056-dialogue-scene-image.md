# TASK-056: Ảnh cảnh + avatar nhân vật (Dialogue, Talk with AI)

- **Status:** in-progress
- **Created:** 2026-12-03
- **Branch:** feat/task-056-dialogue-scene-image

## Mục tiêu
User 2026-12-03: tự thêm ảnh nền hợp tình huống (vd trong quán cà phê) cho màn intro từng Dialogue; avatar cho nhân vật (tải lên hoặc tạo bằng AI). Đã chốt: ảnh nén theo chỗ dùng (nhẹ, load nhanh); avatar AI kiểu minh hoạ phẳng như ảnh từ vựng; avatar cho cả Dialogue và Talk with AI.

## Phạm vi
**In scope**
- Trình sửa Dialogue: ô "Scene picture" (kéo thả / chọn file), nén **1280 px, WebP 75%** (~60–120 KB), cảnh báo nhỏ hơn 1000×500 → `content.scene_image`.
- `AvatarField` (Dialogue + Talk with AI): tải lên (cắt vuông giữa, **384×384 WebP 80%**, ~15–30 KB) hoặc **Generate with AI** (2 phương án, admin-lesson-media `{avatar}`) → chọn 1 → thu nhỏ 384 rồi tải lên → `content.other_image`.
- `compressImage` nhận `maxEdge`, `quality`, `square`; `ImageDrop` nhận `compress`, `round`.

**Out of scope**
- Tạo ảnh cảnh bằng AI (admin tự tải ảnh lên).

## Checklist
- [x] Model + editor + test
- [x] Avatar: tải lên + AI, ảnh nén theo chỗ dùng
- [x] yarn build / lint / test (163/163)
- [ ] BE TASK-094 merge + db push Dev

## File dự kiến thay đổi
- `src/features/topics/activityModel.ts`, `ActivityEditor.tsx`, `AvatarField.tsx`, `src/lib/image.ts`, `src/features/week-editor/ImageDrop.tsx`, `src/services/topics.ts`, tests

## Notes
- BE: iverb-supabase TASK-094. App: TASK-151.
