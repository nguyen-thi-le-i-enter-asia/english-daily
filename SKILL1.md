Đóng vai là một Senior Backend Developer chuyên về NestJS và Prisma. Hãy viết cho tôi ChildrenModule (bao gồm Controller, Service, DTO) để quản lý hồ sơ học sinh cho dự án.

Tech Stack: NestJS, Prisma, PostgreSQL, class-validator (cho DTO).

Context & Ràng buộc chung:

Các API này dành cho Phụ huynh, yêu cầu phải đi qua Guard xác thực (ví dụ: @UseGuards(JwtAuthGuard)).

Phải lấy userId (đóng vai trò là parentId) từ đối tượng Request (req.user.id) để query DB, TUYỆT ĐỐI không nhận parentId từ body để bảo mật.

Cập nhật lại schema.prisma: Thêm trường avatar String? vào model Child.

Yêu cầu chi tiết các API:

1. POST /children (Tạo hồ sơ bé)

Logic: Phụ huynh có thể tạo nhiều bé. Trẻ em không cần tài khoản/mật khẩu riêng. Gắn parentId bằng ID của user đang đăng nhập. Mặc định streak_days = 0.

Request Body (cần có DTO validate): >   { "name": "Bống", "grade": 3, "avatar": "bear" } (grade giới hạn từ 1 đến 5).

Response 201: >   { "id": "uuid", "name": "Bống", "grade": 3, "avatar": "bear", "streak_days": 0 }

2. GET /children (Lấy danh sách các bé của phụ huynh)

Logic: Tìm tất cả Child có parentId trùng với ID của phụ huynh.

Logic phụ: Để tính today_completed, cần kiểm tra xem bé có bản ghi DailySession nào trong ngày hôm nay với trạng thái completed = true hay không.

Response 200:

JSON
[
  {
    "id": "uuid",
    "name": "Bống",
    "grade": 3,
    "streak_days": 4,
    "last_active": "2025-01-15",
    "today_completed": false
  }
]
3. GET /children/:id/home (Lấy Dashboard học tập của bé)

Logic: >   - Kiểm tra xem bé (id) có thuộc quyền quản lý của phụ huynh đang đăng nhập không. Nếu không, throw ForbiddenException.

Truy vấn thông tin bé (name, streak_days).

Truy vấn trạng thái học hôm nay (today): Tìm DailySession của ngày hôm nay. (Nếu chưa có bảng Lesson, hãy hardcode mock data cho lesson_title).

Truy vấn lịch sử học 7 ngày qua (week): Lấy danh sách DailySession của bé trong 7 ngày gần nhất để vẽ biểu đồ.

Response 200:

JSON
{
  "child": { "name": "Bống", "streak_days": 4 },
  "today": {
    "completed": false,
    "lesson_id": "uuid",
    "lesson_title": "Animals - Unit 3"
  },
  "week": [
    { "date": "2025-01-13", "completed": true, "duration_sec": 480 },
    { "date": "2025-01-14", "completed": true, "duration_sec": 600 }
  ]
}
Yêu cầu đầu ra:

Viết ra các file: children.controller.ts, children.service.ts, create-child.dto.ts.

Code viết clean, handle các trường hợp không tìm thấy dữ liệu (throw NotFoundException).

Tận dụng sức mạnh của Prisma (như nested reads/includes hoặc aggregation) để tối ưu query cho API số 2 và số 3.