# ✅ Checklist Deploy Vercel - Nhanh

## 🎯 Tóm tắt các bước

### 1️⃣ MongoDB Atlas (5 phút)
- [ ] Đăng ký tài khoản: https://www.mongodb.com/cloud/atlas/register
- [ ] Tạo cluster miễn phí
- [ ] Lấy connection string
- [ ] Whitelist IP: 0.0.0.0/0
- [ ] Copy connection string để dùng sau

### 2️⃣ Deploy Backend (10 phút)
- [ ] Vào https://vercel.com/ và đăng nhập
- [ ] Click "Add New" → "Project"
- [ ] Import repository
- [ ] Chọn thư mục: **backend**
- [ ] Framework: **Other**
- [ ] Thêm Environment Variables:
  ```
  MONGO_URL=mongodb+srv://user:pass@cluster.mongodb.net/employee-assessment
  JWT_SECRET=your-random-secret-key-here
  PORT=4000
  NODE_ENV=production
  ```
- [ ] Click Deploy
- [ ] Copy URL backend (vd: https://xxx-backend.vercel.app)

### 3️⃣ Deploy Frontend (10 phút)
- [ ] Vào Vercel Dashboard
- [ ] Click "Add New" → "Project"
- [ ] Import repository (hoặc chọn lại)
- [ ] Chọn thư mục: **frontend**
- [ ] Framework: **Vite**
- [ ] Thêm Environment Variables:
  ```
  VITE_API_URL=https://xxx-backend.vercel.app
  VITE_SUPABASE_URL=https://placeholder.supabase.co
  VITE_SUPABASE_PUBLISHABLE_KEY=placeholder-key
  ```
- [ ] Click Deploy
- [ ] Copy URL frontend (vd: https://xxx-frontend.vercel.app)

### 4️⃣ Cập nhật CORS Backend (5 phút)
- [ ] Vào Backend project trong Vercel
- [ ] Settings → Environment Variables
- [ ] Thêm:
  ```
  FRONTEND_URL=https://xxx-frontend.vercel.app
  ```
- [ ] Click "Redeploy" trong Deployments tab

### 5️⃣ Seed dữ liệu (5 phút)
```bash
# Cập nhật backend/.env với MongoDB Atlas URL
cd backend
npm run seed
```

### 6️⃣ Test (5 phút)
- [ ] Truy cập frontend URL
- [ ] Đăng nhập: manager / 123456
- [ ] Kiểm tra các chức năng hoạt động

---

## 🔑 Tạo JWT Secret mạnh

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Copy kết quả và dùng làm JWT_SECRET

---

## 📝 Lưu ý quan trọng

1. **MongoDB Connection String format:**
   ```
   mongodb+srv://username:password@cluster.mongodb.net/database-name?retryWrites=true&w=majority
   ```
   - Thay `username`, `password`, `cluster`, `database-name`
   - Nếu password có ký tự đặc biệt, encode nó

2. **CORS:** Phải thêm FRONTEND_URL vào backend environment variables

3. **Environment Variables:** 
   - Backend: MONGO_URL, JWT_SECRET, PORT, NODE_ENV, FRONTEND_URL
   - Frontend: VITE_API_URL, VITE_SUPABASE_URL, VITE_SUPABASE_PUBLISHABLE_KEY

4. **Vercel Free Tier:**
   - 100GB bandwidth/tháng
   - Đủ cho demo/testing

---

## 🐛 Lỗi thường gặp

### "CORS policy error"
→ Kiểm tra FRONTEND_URL trong backend environment variables

### "Cannot connect to database"
→ Kiểm tra MONGO_URL và whitelist IP trong MongoDB Atlas

### "Unauthorized"
→ Clear localStorage và đăng nhập lại

### Build failed
→ Xem logs trong Vercel Dashboard

---

## 📞 Cần trợ giúp?

Xem hướng dẫn chi tiết trong file `DEPLOY_GUIDE.md`
