import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { authApi } from "@/lib/api";
import { toast } from "sonner";
import { LoginResponse } from "@/types";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    try {
      const data: LoginResponse = await authApi.login(username, password);
      
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      
      toast.success(`Chào mừng, ${data.user.fullName}!`);
      navigate("/");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Đăng nhập thất bại");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex h-screen items-center justify-center bg-gray-100">
      <form
        onSubmit={handleSubmit}
        className="bg-white shadow-md rounded p-8 w-96 space-y-4"
      >
        <h2 className="text-xl font-bold text-center">Đăng nhập</h2>
        <p className="text-sm text-gray-600 text-center">
          Hệ thống đánh giá nhân viên
        </p>

        <div className="space-y-2">
          <label className="text-sm font-medium">Tên đăng nhập</label>
          <input
            className="w-full border p-2 rounded"
            placeholder="manager hoặc sarah.johnson"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">Mật khẩu</label>
          <input
            className="w-full border p-2 rounded"
            placeholder="Nhập mật khẩu"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 text-white p-2 rounded hover:bg-blue-700 disabled:opacity-50"
        >
          {loading ? "Đang đăng nhập..." : "Đăng nhập"}
        </button>

        <div className="text-xs text-gray-500 mt-4 p-3 bg-gray-50 rounded">
          <p className="font-semibold mb-1">Tài khoản test:</p>
          <p>• Supervisor: admin / 123456</p>
        </div>
      </form>
    </div>
  );
}
