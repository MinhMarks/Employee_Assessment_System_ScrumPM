# 🔐 Cách thêm Environment Variables trong Vercel

## Bước 1: Vào Settings

1. Mở Vercel Dashboard: https://vercel.com/
2. Click vào project **scrumappe** (backend)
3. Click tab **Settings** ở menu trên

## Bước 2: Thêm Environment Variables

1. Scroll xuống phần **Environment Variables**
2. Click **Add New**
3. Thêm từng biến sau:

### Biến 1: MONGO_URL
```
Key: MONGO_URL
Value: mongodb+srv://minhnhat21012005:Minhnhat21012005%21@cluster0.mqshpn8.mongodb.net/employee-assessment?retryWrites=true&w=majority
Environment: Production, Preview, Development (chọn cả 3)
```

### Biến 2: JWT_SECRET
```
Key: JWT_SECRET
Value: super-secret-change-me-in-production
Environment: Production, Preview, Development (chọn cả 3)
```

**⚠️ Nên tạo JWT secret mới:**
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### Biến 3: PORT
```
Key: PORT
Value: 4000
Environment: Production, Preview, Development (chọn cả 3)
```

### Biến 4: NODE_ENV
```
Key: NODE_ENV
Value: production
Environment: Production, Preview, Development (chọn cả 3)
```

## Bước 3: Redeploy

Sau khi thêm xong tất cả biến:

1. Vào tab **Deployments**
2. Click vào deployment mới nhất
3. Click nút **⋯** (3 chấm)
4. Click **Redeploy**
5. Chọn **Use existing Build Cache** (nhanh hơn)
6. Click **Redeploy**

## Bước 4: Kiểm tra

Sau khi redeploy xong (1-2 phút):

1. Click **Visit** để mở URL
2. Bạn sẽ thấy: "Employee Assessment API OK"

## 🐛 Nếu vẫn lỗi:

### Xem Logs:
1. Vào tab **Deployments**
2. Click vào deployment mới nhất
3. Click **View Function Logs**
4. Tìm lỗi màu đỏ

### Lỗi thường gặp:

**"MongooseError: The `uri` parameter to `openUri()` must be a string"**
→ MONGO_URL chưa được set hoặc sai format

**"JsonWebTokenError: secret or public key must be provided"**
→ JWT_SECRET chưa được set

**"Cannot find module"**
→ Thiếu dependency trong package.json

## 📸 Screenshot hướng dẫn:

### Thêm Environment Variable:
```
┌─────────────────────────────────────────┐
│ Add Environment Variable                │
├─────────────────────────────────────────┤
│ Key:   [MONGO_URL                    ]  │
│ Value: [mongodb+srv://...            ]  │
│                                          │
│ ☑ Production                            │
│ ☑ Preview                               │
│ ☑ Development                           │
│                                          │
│         [Cancel]  [Save]                │
└─────────────────────────────────────────┘
```

## ✅ Checklist:

- [ ] Đã thêm MONGO_URL
- [ ] Đã thêm JWT_SECRET
- [ ] Đã thêm PORT
- [ ] Đã thêm NODE_ENV
- [ ] Đã chọn cả 3 environments (Production, Preview, Development)
- [ ] Đã click Save cho mỗi biến
- [ ] Đã Redeploy
- [ ] Đã test URL và thấy "Employee Assessment API OK"

---

**Sau khi hoàn thành, backend sẽ hoạt động bình thường!** 🎉
