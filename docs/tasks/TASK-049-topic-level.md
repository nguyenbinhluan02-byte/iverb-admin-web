# TASK-049: Topics: chọn level CEFR cho chủ đề

- **Status:** done
- **Created:** 2026-12-01
- **Branch:** feat/topic-level

## Mục tiêu
User 2026-12-01: mỗi chủ đề có level (A1 / A2 / B1 / B2), app chưa hiện. Admin đặt level ở màn sửa chủ đề.
BE: iverb-supabase TASK-081 (`topics.level`, `admin_topic(s)` / `admin_save_topic` có `level`).

## Phạm vi
**In scope**
- Màn sửa chủ đề: ô chọn "Level · CEFR, not shown in the app yet" (Not set / A1–B2).
- Danh sách chủ đề: hiện level trước category.

**Out of scope**
- Lọc theo level.

## Checklist
- [x] types `TopicLevel`, `level` ở TopicRow / TopicDetail / SaveTopicPayload
- [x] Editor + list
- [x] build / lint / test

## Notes
- Cần BE TASK-081 deploy Dev; trước đó `level` không có trong dữ liệu (ô hiện "Not set", lưu level sẽ bị bỏ qua bởi RPC cũ).
