# TASK-058: App config — tab level của Topics

- **Status:** in-progress
- **Created:** 2026-12-04
- **Branch:** feat/task-058-topic-level-tabs

## Mục tiêu
User 2026-12-04: màn Topics lọc theo All · Beginner · Intermediate · Advanced. Admin chọn level CEFR nào nằm ở tab nào (BE TASK-100: `topic_tab_a1|a2|b1|b2`, 1–3).

## Phạm vi
**In scope**
- Nhóm "Topics levels" trên App config: 4 dòng A1–B2, mỗi dòng 3 nút Beginner / Intermediate / Advanced.
- Kiểu ô mới `choice` (radiogroup), validate theo danh sách lựa chọn; nhãn "Edited · was" hiện tên tab.

**Out of scope**
- App (bộ lọc trên màn Topics): app TASK-163.

## Checklist
- [x] `AppConfig` type + nhóm config + `ChoiceControl`
- [x] Test model + page
- [x] `yarn build` · `yarn lint` · `yarn test` (166/166)
- [ ] BE TASK-100 db push Dev → thử trên admin Dev

## File dự kiến thay đổi
- `src/services/appConfig.ts`
- `src/features/app-config/appConfigModel.ts`, `AppConfigPage.tsx` + test

## Notes
Mặc định (phương án A, user chọn): A1 Beginner · A2 Intermediate · B1 + B2 Advanced. Trước khi BE lên Dev, các dòng hiện "Not on the server yet".
