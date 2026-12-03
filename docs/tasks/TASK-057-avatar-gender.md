# TASK-057: Avatar nhân vật khớp giới tính với giọng

- **Status:** done
- **Created:** 2026-12-03
- **Branch:** feat/task-057-avatar-gender

## Mục tiêu
User (2026-12-03): bài "At the café" có avatar barista nữ nhưng giọng nam (người kia trong Dialogue luôn đọc giọng uk-m). Chọn cách 1: admin tự thêm giới tính khi Generate with AI + hiện giọng cạnh ô ảnh.

## Phạm vi
**In scope**: `AvatarField` nhận `voice`; "Generate with AI" gửi look = "a man / a woman, <look>"; dòng "Voice: male · use a man…" cạnh ô ảnh. Dialogue: luôn `uk-m`; Talk with AI: giọng đã chọn.
**Out of scope**: cho Dialogue chọn giọng (cách 2, user không chọn).

## Checklist
- [x] `avatarHint(voice, look)` + test
- [x] AvatarField + ActivityEditor
- [x] test 164/164, lint 0 lỗi, build

## File dự kiến thay đổi
- `src/features/topics/AvatarField.tsx`, `activityModel.ts`, `activityModel.test.ts`, `ActivityEditor.tsx`

## Notes
- Dev: ảnh "At the café" (id 9) đã tạo lại thành barista nam bằng script BE TASK-098. Đã soát 44 bài dialogue + AI: không còn lệch.
