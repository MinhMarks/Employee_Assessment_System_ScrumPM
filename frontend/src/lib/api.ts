// API helper functions để gọi backend
const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";

interface ApiOptions extends RequestInit {
  requireAuth?: boolean;
}

export async function apiCall<T = any>(
  endpoint: string,
  options: ApiOptions = {}
): Promise<T> {
  const { requireAuth = true, ...fetchOptions } = options;
  const token = localStorage.getItem("token");

  const config: RequestInit = {
    ...fetchOptions,
    headers: {
      "Content-Type": "application/json",
      ...fetchOptions.headers,
    },
  };

  if (requireAuth && token) {
    config.headers = {
      ...config.headers,
      Authorization: `Bearer ${token}`,
    };
  }

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, config);

    // Handle 401 - Unauthorized
    if (response.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/login";
      throw new Error("Unauthorized");
    }

    // Handle other errors
    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: "Request failed" }));
      throw new Error(error.message || `HTTP ${response.status}`);
    }

    return response.json();
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error("Network error");
  }
}

// Auth APIs
export const authApi = {
  login: (username: string, password: string) =>
    apiCall("/api/auth/login", {
      method: "POST",
      requireAuth: false,
      body: JSON.stringify({ username, password }),
    }),
};

// Employee APIs
export const employeeApi = {
  getAll: () => apiCall("/api/employees"),
  
  getById: (id: string) => apiCall(`/api/employees/${id}`),
};

// Assessment APIs
export const assessmentApi = {
  create: (data: {
    employee: string;
    period: string;
    cycleLabel: string;
    criteria?: Array<{ key: string; label: string; score: number }>;
    comment?: string;
    nextGoals?: string;
    overall?: number;
  }) =>
    apiCall("/api/assessments", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  getMyAssessments: () => apiCall("/api/assessments/me"),

  getEmployeeAssessments: (employeeId: string) =>
    apiCall(`/api/assessments/employee/${employeeId}`),
};
