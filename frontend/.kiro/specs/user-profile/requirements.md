# Requirements Document

## Introduction

Tính năng trang profile người dùng cho phép người dùng xem và chỉnh sửa thông tin cá nhân của họ trong hệ thống. Trang profile cung cấp giao diện để hiển thị thông tin người dùng, cho phép cập nhật thông tin cá nhân, thay đổi mật khẩu, và quản lý avatar.

## Glossary

- **User Profile System**: Hệ thống quản lý và hiển thị thông tin cá nhân của người dùng
- **Profile Page**: Trang web hiển thị thông tin profile của người dùng
- **Avatar**: Ảnh đại diện của người dùng
- **Authentication Service**: Dịch vụ xác thực người dùng thông qua Supabase
- **Profile Form**: Form cho phép người dùng chỉnh sửa thông tin cá nhân

## Requirements

### Requirement 1

**User Story:** Là một người dùng đã đăng nhập, tôi muốn xem thông tin profile của mình, để tôi có thể kiểm tra thông tin cá nhân hiện tại

#### Acceptance Criteria

1. WHEN người dùng truy cập trang profile, THE Profile Page SHALL hiển thị tên đầy đủ của người dùng
2. WHEN người dùng truy cập trang profile, THE Profile Page SHALL hiển thị email của người dùng
3. WHEN người dùng truy cập trang profile, THE Profile Page SHALL hiển thị avatar của người dùng
4. WHEN người dùng truy cập trang profile, THE Profile Page SHALL hiển thị vai trò (role) của người dùng trong hệ thống
5. IF người dùng chưa đăng nhập, THEN THE Profile Page SHALL chuyển hướng người dùng đến trang login

### Requirement 2

**User Story:** Là một người dùng, tôi muốn chỉnh sửa thông tin cá nhân của mình, để tôi có thể cập nhật thông tin khi cần thiết

#### Acceptance Criteria

1. WHEN người dùng nhấn nút chỉnh sửa, THE Profile Form SHALL hiển thị các trường có thể chỉnh sửa
2. WHEN người dùng nhập tên mới, THE Profile Form SHALL cho phép nhập tối thiểu 2 ký tự và tối đa 100 ký tự
3. WHEN người dùng gửi form với dữ liệu hợp lệ, THE User Profile System SHALL lưu thông tin mới vào database
4. WHEN việc lưu thông tin thành công, THE Profile Page SHALL hiển thị thông báo thành công trong vòng 3 giây
5. IF việc lưu thông tin thất bại, THEN THE Profile Page SHALL hiển thị thông báo lỗi cụ thể

### Requirement 3

**User Story:** Là một người dùng, tôi muốn thay đổi avatar của mình, để tôi có thể cá nhân hóa tài khoản

#### Acceptance Criteria

1. WHEN người dùng nhấn vào avatar, THE Profile Page SHALL hiển thị tùy chọn upload ảnh mới
2. WHEN người dùng chọn file ảnh, THE User Profile System SHALL chỉ chấp nhận file có định dạng JPG, PNG, hoặc WEBP
3. WHEN người dùng upload ảnh, THE User Profile System SHALL giới hạn kích thước file tối đa 5MB
4. WHEN upload ảnh thành công, THE Profile Page SHALL hiển thị ảnh mới ngay lập tức
5. IF file không đúng định dạng hoặc quá lớn, THEN THE Profile Page SHALL hiển thị thông báo lỗi rõ ràng

### Requirement 4

**User Story:** Là một người dùng, tôi muốn thay đổi mật khẩu của mình, để tôi có thể bảo mật tài khoản

#### Acceptance Criteria

1. WHEN người dùng nhấn nút đổi mật khẩu, THE Profile Page SHALL hiển thị form đổi mật khẩu
2. WHEN người dùng nhập mật khẩu mới, THE Profile Form SHALL yêu cầu mật khẩu có tối thiểu 8 ký tự
3. WHEN người dùng nhập mật khẩu mới, THE Profile Form SHALL yêu cầu xác nhận mật khẩu khớp với mật khẩu mới
4. WHEN người dùng gửi form đổi mật khẩu hợp lệ, THE Authentication Service SHALL cập nhật mật khẩu mới
5. WHEN đổi mật khẩu thành công, THE Profile Page SHALL hiển thị thông báo thành công và đóng form

### Requirement 5

**User Story:** Là một người dùng, tôi muốn giao diện profile responsive, để tôi có thể xem và chỉnh sửa profile trên mọi thiết bị

#### Acceptance Criteria

1. WHEN người dùng truy cập từ thiết bị mobile có chiều rộng dưới 768px, THE Profile Page SHALL hiển thị layout một cột
2. WHEN người dùng truy cập từ thiết bị desktop có chiều rộng từ 768px trở lên, THE Profile Page SHALL hiển thị layout tối ưu với sidebar
3. THE Profile Page SHALL hiển thị đầy đủ chức năng trên cả mobile và desktop
4. WHEN người dùng thay đổi kích thước trình duyệt, THE Profile Page SHALL tự động điều chỉnh layout phù hợp
