---
description: Tự động commit code hiện tại và tạo PR
allowed-tools: Bash(git:*), Bash(gh:*)
---

Thực hiện các bước sau, dừng lại hỏi tôi xác nhận trước khi push và tạo PR:

1. Chạy `git status` và `git diff` để xem toàn bộ thay đổi (staged + unstaged)
2. Nếu monorepo có thay đổi ở nhiều app (apps/api, apps/web), phân tích xem có nên tách thành nhiều commit riêng theo từng app không
3. Stage các file liên quan bằng `git add`
4. Viết commit message theo Conventional Commits (feat/fix/chore/refactor/docs), có scope rõ ràng, ví dụ: `feat(api): thêm endpoint xử lý booking`
5. Commit
6. Push branch hiện tại lên origin (tạo branch mới nếu đang ở main)
7. Tạo PR bằng `gh pr create` với:
   - Title ngắn gọn, khớp commit chính
   - Description có mục "## Thay đổi" liệt kê từng điểm, và "## Cách test" nếu áp dụng được

Trước bước 6 và 7, tóm tắt lại cho tôi để tôi confirm.