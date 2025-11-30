# 📖 Hướng dẫn sử dụng nhanh

## 🚀 Khởi động ứng dụng

### Bước 1: Chạy Backend
```bash
cd backend
npm install
npm run dev
```
✅ Backend chạy tại: http://localhost:4000

### Bước 2: Chạy Frontend
```bash
cd frontend
npm install
npm run dev
```
✅ Frontend chạy tại: http://localhost:5173

## 🔑 Đăng nhập

Truy cập: http://localhost:5173/login

### Tài khoản Quản lý (Supervisor):
- **Tên đăng nhập:** admin
- **Mật khẩu:** 123456

### Tài khoản Nhân viên (Employee):
- **Tên đăng nhập:** sarah.johnson
- **Mật khẩu:** 123456

## 📱 Chức năng theo vai trò

### 👔 Supervisor (Quản lý)

#### 1. Xem Dashboard
- Sau khi đăng nhập, bạn sẽ thấy dashboard với:
  - Tổng số nhân viên
  - Tổng số đánh giá
  - Điểm trung bình
  - Danh sách đánh giá gần đây

#### 2. Quản lý nhân viên
- Click "Quản lý nhân viên" hoặc truy cập `/employees`
- Xem danh sách tất cả nhân viên với:
  - Điểm gần nhất
  - Tổng số đánh giá
  - Xu hướng (tăng/giảm/ổn định)
- Tìm kiếm nhân viên theo tên, vị trí, phòng ban

#### 3. Xem chi tiết nhân viên
- Click vào card nhân viên để xem chi tiết
- Thông tin hiển thị:
  - Điểm hiện tại và so sánh với lần trước
  - Tổng số đánh giá
  - Điểm trung bình
  - Biểu đồ xu hướng hiệu suất
  - Lịch sử đánh giá chi tiết

#### 4. Tạo đánh giá mới
- Click "Tạo đánh giá" hoặc truy cập `/assessment/new`
- Điền thông tin:
  1. **Chọn nhân viên** từ dropdown
  2. **Chọn chu kỳ đánh giá:**
     - 2 tuần (biweekly)
     - Tháng (monthly)
     - Quý (quarterly)
     - Năm (yearly)
  3. **Nhập nhãn chu kỳ:** VD: "Q4 2024", "Tháng 11/2024"
  4. **Đánh giá theo tiêu chí** (thang điểm 1-5):
     - Kỹ năng chuyên môn
     - Kỹ năng giao tiếp
     - Làm việc nhóm
     - Chủ động sáng tạo
     - Quản lý thời gian
  5. **Nhận xét chi tiết** (tùy chọn)
  6. **Mục tiêu kỳ tiếp theo** (tùy chọn)
- Click "Lưu đánh giá"

### 👤 Employee (Nhân viên)

#### 1. Xem Dashboard
- Sau khi đăng nhập, bạn sẽ thấy:
  - Lịch sử đánh giá của mình
  - Điểm số từng kỳ
  - Nhận xét từ quản lý

#### 2. Xem chi tiết đánh giá
- Mỗi đánh giá hiển thị:
  - Chu kỳ và thời gian
  - Điểm tổng thể
  - Điểm từng tiêu chí
  - Nhận xét từ quản lý
  - Mục tiêu cho kỳ tiếp theo

## 💡 Mẹo sử dụng

### Tìm kiếm nhân viên
- Gõ tên, vị trí hoặc phòng ban vào ô tìm kiếm
- Kết quả lọc ngay lập tức

### Đọc biểu đồ
- Trục Y: Điểm số (0-5)
- Trục X: Thời gian
- Đường màu xanh: Xu hướng điểm số

### Hiểu xu hướng
- ⬆️ Mũi tên lên: Điểm tăng so với lần trước
- ⬇️ Mũi tên xuống: Điểm giảm so với lần trước
- ➖ Gạch ngang: Điểm ổn định

## ⚠️ Lưu ý quan trọng

1. **Token hết hạn:** JWT token hết hạn sau 8 giờ. Nếu bị đăng xuất tự động, hãy đăng nhập lại.

2. **Quyền truy cập:**
   - Supervisor: Có thể xem và tạo đánh giá cho tất cả nhân viên
   - Employee: Chỉ xem được đánh giá của chính mình

3. **Dữ liệu mẫu:**
   - Chạy `npm run seed` trong thư mục backend để tạo dữ liệu mẫu
   - Dữ liệu mẫu bao gồm 1 supervisor và nhiều employees

4. **Đăng xuất:**
   - Click nút "Đăng xuất" ở góc trên bên phải
   - Token sẽ bị xóa khỏi trình duyệt

## 🐛 Xử lý lỗi thường gặp

### "Không thể kết nối tới server"
- ✅ Kiểm tra backend đang chạy tại port 4000
- ✅ Kiểm tra MongoDB đang chạy

### "Unauthorized" hoặc tự động đăng xuất
- ✅ Token đã hết hạn, đăng nhập lại
- ✅ Kiểm tra username/password đúng

### "Chỉ supervisor mới có quyền..."
- ✅ Đăng nhập bằng tài khoản supervisor (manager)
- ✅ Kiểm tra role trong localStorage

### Không thấy dữ liệu
- ✅ Chạy `npm run seed` trong backend để tạo dữ liệu mẫu
- ✅ Kiểm tra MongoDB có dữ liệu

## 📞 Hỗ trợ

Nếu gặp vấn đề:
1. Kiểm tra console của trình duyệt (F12)
2. Kiểm tra terminal backend có lỗi không
3. Đọc file `backend/API_DOCUMENTATION.md` để hiểu rõ hơn về API

## 🎯 Workflow điển hình

### Supervisor tạo đánh giá cho nhân viên:
1. Đăng nhập với tài khoản manager
2. Vào "Quản lý nhân viên"
3. Click vào nhân viên cần đánh giá
4. Click "Tạo đánh giá"
5. Điền thông tin và lưu
6. Quay lại trang chi tiết nhân viên để xem đánh giá vừa tạo

### Employee xem đánh giá:
1. Đăng nhập với tài khoản nhân viên
2. Xem dashboard
3. Đọc các đánh giá và nhận xét từ quản lý
4. Lưu ý mục tiêu cho kỳ tiếp theo

---

**Chúc bạn sử dụng ứng dụng hiệu quả! 🎉**
