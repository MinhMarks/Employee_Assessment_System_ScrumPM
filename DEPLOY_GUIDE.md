# 🚀 Hướng dẫn Deploy lên Vercel

## 📋 Tổng quan

- **Frontend:** Deploy lên Vercel
- **Backend:** Deploy lên Vercel (hoặc Railway/Render)
- **Database:** MongoDB Atlas (cloud)

---

## 🗄️ Bước 1: Chuẩn bị MongoDB Atlas

### 1.1. Tạo tài khoản MongoDB Atlas
1. Truy cập: https://www.mongodb.com/cloud/atlas/register
2. Đăng ký tài khoản miễn phí
3. Tạo cluster mới (chọn Free tier)

### 1.2. Lấy Connection String
1. Vào cluster → Click "Connect"
2. Chọn "Connect your application"
3. Copy connection string, ví dụ:
   ```
   mongodb+srv://username:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```
4. Thay `<password>` bằng mật khẩu thật

### 1.3. Whitelist IP
1. Vào "Network Access"
2. Click "Add IP Address"
3. Chọn "Allow Access from Anywhere" (0.0.0.0/0)
4. Confirm

### 1.4. Seed dữ liệu (nếu cần)
```bash
# Cập nhật MONGO_URL trong backend/.env với connection string từ Atlas
cd backend
npm run seed
```

---

## 🔧 Bước 2: Chuẩn bị Backend cho Vercel

### 2.1. Tạo file vercel.json cho backend

Tạo file `backend/vercel.json`:
```json
{
  "version": 2,
  "builds": [
    {
      "src": "server.js",
      "use": "@vercel/node"
    }
  ],
  "routes": [
    {
      "src": "/(.*)",
      "dest": "server.js"
    }
  ],
  "env": {
    "NODE_ENV": "production"
  }
}
```

### 2.2. Cập nhật package.json của backend

Đảm bảo có script start:
```json
{
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js"
  }
}
```

### 2.3. Cập nhật CORS trong server.js

Sửa file `backend/server.js`:
```javascript
// Thay vì:
app.use(cors({ origin: "http://localhost:5173", credentials: true }));

// Dùng:
const allowedOrigins = [
  "http://localhost:5173",
  "https://your-frontend-app.vercel.app" // Thay bằng URL frontend của bạn
];

app.use(cors({
  origin: function(origin, callback) {
    if (!origin || allowedOrigins.indexOf(origin) !== -1) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true
}));
```

---

## 🎨 Bước 3: Chuẩn bị Frontend cho Vercel

### 3.1. Tạo file vercel.json cho frontend

Tạo file `frontend/vercel.json`:
```json
{
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ]
}
```

### 3.2. Cập nhật .env

File `frontend/.env.production`:
```env
VITE_API_URL=https://your-backend-app.vercel.app
```

### 3.3. Cập nhật API helper

Đảm bảo `frontend/src/lib/api.ts` sử dụng biến môi trường:
```typescript
const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";
```

---

## 🚀 Bước 4: Deploy Backend lên Vercel

### 4.1. Cài đặt Vercel CLI (tùy chọn)
```bash
npm install -g vercel
```

### 4.2. Deploy qua Vercel Dashboard

1. Truy cập: https://vercel.com/
2. Đăng nhập với GitHub
3. Click "Add New" → "Project"
4. Import repository của bạn
5. Chọn thư mục `backend`
6. Configure:
   - **Framework Preset:** Other
   - **Root Directory:** backend
   - **Build Command:** (để trống)
   - **Output Directory:** (để trống)
   - **Install Command:** npm install

### 4.3. Thêm Environment Variables

Trong Vercel Dashboard → Settings → Environment Variables, thêm:

```
MONGO_URL=mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/employee-assessment?retryWrites=true&w=majority
JWT_SECRET=your-super-secret-jwt-key-change-this
PORT=4000
NODE_ENV=production
```

⚠️ **Quan trọng:** 
- Thay `username` và `password` bằng thông tin MongoDB Atlas của bạn
- Đổi `JWT_SECRET` thành chuỗi ngẫu nhiên mạnh

### 4.4. Deploy
Click "Deploy" và đợi

### 4.5. Lấy URL Backend
Sau khi deploy xong, copy URL backend, ví dụ:
```
https://employee-assessment-backend.vercel.app
```

---

## 🎨 Bước 5: Deploy Frontend lên Vercel

### 5.1. Deploy qua Vercel Dashboard

1. Vào Vercel Dashboard
2. Click "Add New" → "Project"
3. Import repository (hoặc chọn lại repo)
4. Chọn thư mục `frontend`
5. Configure:
   - **Framework Preset:** Vite
   - **Root Directory:** frontend
   - **Build Command:** npm run build
   - **Output Directory:** dist
   - **Install Command:** npm install

### 5.2. Thêm Environment Variables

Trong Vercel Dashboard → Settings → Environment Variables:

```
VITE_API_URL=https://employee-assessment-backend.vercel.app
VITE_SUPABASE_URL=https://placeholder.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=placeholder-key
```

⚠️ **Thay URL backend** bằng URL thật từ bước 4.5

### 5.3. Deploy
Click "Deploy"

### 5.4. Lấy URL Frontend
Sau khi deploy xong, copy URL, ví dụ:
```
https://employee-assessment.vercel.app
```

---

## 🔄 Bước 6: Cập nhật CORS Backend

### 6.1. Quay lại Backend
1. Vào Vercel Dashboard → Backend project
2. Vào Settings → Environment Variables
3. Thêm biến mới:
```
FRONTEND_URL=https://employee-assessment.vercel.app
```

### 6.2. Cập nhật server.js

Sửa `backend/server.js`:
```javascript
const allowedOrigins = [
  "http://localhost:5173",
  process.env.FRONTEND_URL
].filter(Boolean);

app.use(cors({
  origin: function(origin, callback) {
    if (!origin || allowedOrigins.indexOf(origin) !== -1) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true
}));
```

### 6.3. Redeploy Backend
1. Commit và push code
2. Vercel sẽ tự động redeploy
3. Hoặc click "Redeploy" trong Vercel Dashboard

---

## ✅ Bước 7: Kiểm tra

### 7.1. Test Backend API
```bash
curl https://your-backend-app.vercel.app/
# Kết quả: "Employee Assessment API OK"
```

### 7.2. Test Frontend
1. Truy cập: https://your-frontend-app.vercel.app/login
2. Đăng nhập với:
   - Username: `manager`
   - Password: `123456`
3. Kiểm tra các chức năng

---

## 🐛 Troubleshooting

### Lỗi: "CORS policy"
- Kiểm tra `FRONTEND_URL` trong backend environment variables
- Đảm bảo CORS config đúng trong `server.js`
- Redeploy backend

### Lỗi: "Cannot connect to database"
- Kiểm tra `MONGO_URL` đúng format
- Kiểm tra MongoDB Atlas whitelist IP (0.0.0.0/0)
- Kiểm tra username/password không có ký tự đặc biệt (hoặc encode)

### Lỗi: "Unauthorized" hoặc "Invalid token"
- Kiểm tra `JWT_SECRET` giống nhau giữa các lần deploy
- Clear localStorage trong trình duyệt và đăng nhập lại

### Frontend không gọi được API
- Kiểm tra `VITE_API_URL` trong frontend environment variables
- Mở DevTools → Network tab để xem request
- Kiểm tra backend có đang chạy không

### Build failed
- Kiểm tra `package.json` có đầy đủ dependencies
- Kiểm tra không có lỗi TypeScript
- Xem logs trong Vercel Dashboard

---

## 📝 Checklist Deploy

### Backend:
- [ ] MongoDB Atlas đã setup và có connection string
- [ ] Đã seed dữ liệu (nếu cần)
- [ ] File `backend/vercel.json` đã tạo
- [ ] Environment variables đã thêm trong Vercel
- [ ] CORS đã cấu hình đúng
- [ ] Deploy thành công và API hoạt động

### Frontend:
- [ ] File `frontend/vercel.json` đã tạo
- [ ] Environment variables đã thêm trong Vercel
- [ ] `VITE_API_URL` trỏ đúng backend URL
- [ ] Deploy thành công
- [ ] Có thể đăng nhập và sử dụng

### Tích hợp:
- [ ] Frontend gọi được backend API
- [ ] CORS không bị lỗi
- [ ] Đăng nhập thành công
- [ ] Tất cả chức năng hoạt động

---

## 🔐 Bảo mật Production

### 1. JWT Secret
Tạo JWT secret mạnh:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### 2. MongoDB
- Không dùng user admin
- Tạo user riêng cho app với quyền readWrite
- Whitelist chỉ IP cần thiết (nếu có thể)

### 3. Environment Variables
- Không commit file `.env` vào Git
- Dùng Vercel Environment Variables
- Khác nhau giữa development và production

---

## 🔄 Auto Deploy

Vercel tự động deploy khi:
- Push code lên branch `main` (hoặc branch đã config)
- Merge pull request

Để tắt auto deploy:
1. Vào Settings → Git
2. Tắt "Production Branch"

---

## 💰 Chi phí

- **Vercel Free tier:**
  - 100GB bandwidth/tháng
  - Unlimited deployments
  - Đủ cho dự án nhỏ/demo

- **MongoDB Atlas Free tier:**
  - 512MB storage
  - Shared cluster
  - Đủ cho development/testing

---

## 📚 Tài liệu tham khảo

- [Vercel Documentation](https://vercel.com/docs)
- [MongoDB Atlas Documentation](https://docs.atlas.mongodb.com/)
- [Vite Deployment](https://vitejs.dev/guide/static-deploy.html)

---

**Chúc bạn deploy thành công! 🎉**

Nếu gặp vấn đề, hãy kiểm tra logs trong Vercel Dashboard hoặc MongoDB Atlas.
