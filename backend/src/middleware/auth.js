import jwt from "jsonwebtoken";
import User from "../models/User.js";

/**
 * Authentication & Authorization Middleware
 * 
 * Mục đích: Bảo vệ routes - kiểm tra JWT token và phân quyền
 * 
 * @param {Array} roles - Mảng các roles được phép truy cập (optional)
 *                        Ví dụ: ["supervisor"], ["employee"], hoặc [] (cho phép tất cả)
 * 
 * Cách dùng:
 *   router.post("/assessments", requireAuth(["supervisor"]), handler);  // Chỉ supervisor
 *   router.get("/profile", requireAuth(), handler);                     // Ai có token đều được
 * 
 * Flow:
 *   1. Lấy token từ header Authorization
 *   2. Verify token (kiểm tra chữ ký, expiration)
 *   3. Lấy user từ database
 *   4. Check role (nếu có yêu cầu)
 *   5. Pass → next() | Fail → 401/403
 */
export function requireAuth(roles = []) {
  return async (req, res, next) => {
    try {
      // BƯỚC 1: Lấy token từ header Authorization
      // Frontend gửi: "Authorization: Bearer eyJhbGci..."
      // Bỏ "Bearer " để lấy token thuần: "eyJhbGci..."
      const token = (req.headers.authorization || "").replace("Bearer ", "");
      
      // Nếu không có token → 401 Unauthorized
      if (!token) return res.status(401).json({ message: "No token" });
      
      // BƯỚC 2: Verify token (kiểm tra chữ ký và expiration)
      // jwt.verify() sẽ:
      //   - Kiểm tra chữ ký có đúng không (token có bị sửa không?)
      //   - Kiểm tra token có hết hạn không (> 8 giờ?)
      //   - Nếu OK → trả về payload: { id, role, iat, exp }
      //   - Nếu fail → throw error → nhảy vào catch block
      const payload = jwt.verify(token, process.env.JWT_SECRET);
      
      // BƯỚC 3: Lấy user từ database theo ID trong token
      // Tại sao phải query DB?
      //   - User có thể đã bị xóa (token còn hạn nhưng user không còn)
      //   - Role có thể đã bị đổi (cần lấy role mới nhất từ DB)
      // .lean() → Trả về plain object (nhanh hơn Mongoose document)
      req.user = await User.findById(payload.id).lean();
      
      // Nếu không tìm thấy user → 401 Unauthorized
      if (!req.user) return res.status(401).json({ message: "Invalid user" });

      // BƯỚC 4: Check role (phân quyền)
      // roles.length → Có yêu cầu roles cụ thể không?
      // !roles.includes(req.user.role) → User role không nằm trong danh sách?
      // 
      // Ví dụ:
      //   requireAuth(["supervisor"]) + req.user.role = "employee"
      //   → "employee" không có trong ["supervisor"] → 403 Forbidden
      // 
      //   requireAuth([]) + req.user.role = "employee"
      //   → Không check role → Cho phép (ai có token đều được)
      if (roles.length && !roles.includes(req.user.role)) {
        return res.status(403).json({ message: "Forbidden" });
      }
      
      // BƯỚC 5: Tất cả checks đều pass → Cho phép tiếp tục
      // req.user đã được gán → Handler có thể dùng req.user._id, req.user.role...
      next();
      
    } catch (e) {
      // Bắt mọi lỗi:
      //   - Token invalid (chữ ký sai)
      //   - Token expired (hết hạn)
      //   - JWT_SECRET sai
      //   - Database error
      // → Trả về 401 Unauthorized
      res.status(401).json({ message: "Unauthorized" });
    }
  };
}
