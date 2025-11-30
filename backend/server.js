import "dotenv/config";
import express from "express";
import cors from "cors";
import morgan from "morgan";
import { connectDB } from "./src/db.js";
import authRoutes from "./src/routes/auth.js";
import employeeRoutes from "./src/routes/employees.js";
import assessmentRoutes from "./src/routes/assessments.js";

const app = express();

// CORS Configuration
// origin: Chỉ cho phép frontend từ localhost:5173 (Vite dev server) gọi API
//         - Khác port = khác origin → cần CORS để bypass Same-Origin Policy
//         - Production: nên dùng process.env.FRONTEND_URL
// credentials: true - Cho phép gửi/nhận cookies, authentication headers
//         - Frontend phải dùng credentials: 'include' trong fetch
//         - Cần thiết cho JWT cookies, session cookies
//         ⚠️ KHÔNG BAO GIỜ dùng origin: "*" + credentials: true (security risk)

const allowedOrigins = [
  "http://localhost:5173",
  process.env.FRONTEND_URL,
  "https://scrumappfe.vercel.app", // Hardcode để đảm bảo
].filter(Boolean);

// Debug log
console.log("🔧 Allowed origins:", allowedOrigins);
console.log("🔧 FRONTEND_URL env:", process.env.FRONTEND_URL);

app.use(cors({
  origin: function(origin, callback) {
    console.log("📨 Request from origin:", origin);
    
    // Allow requests with no origin (mobile apps, Postman, etc.)
    if (!origin) {
      console.log("✅ Allowing request with no origin");
      return callback(null, true);
    }
    
    if (allowedOrigins.indexOf(origin) !== -1) {
      console.log("✅ Origin allowed:", origin);
      callback(null, true);
    } else {
      console.log("❌ Origin blocked:", origin);
      console.log("❌ Allowed origins:", allowedOrigins);
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true
}));
app.use(express.json());
app.use(morgan("dev"));

app.get("/", (_, res) => res.send("Employee Assessment API OK"));

app.use("/api/auth", authRoutes);
app.use("/api/employees", employeeRoutes);
app.use("/api/assessments", assessmentRoutes);

const port = process.env.PORT || 4000;

// Connect to MongoDB
connectDB(process.env.MONGO_URL)
  .then(() => {
    console.log("✅ MongoDB connected successfully");
  })
  .catch((e) => {
    console.error("❌ Mongo connection failed:", e.message);
  });

// For local development
if (process.env.NODE_ENV !== 'production') {
  app.listen(port, () => console.log(`🚀 API running at http://localhost:${port}`));
}

// Export for Vercel
export default app; 