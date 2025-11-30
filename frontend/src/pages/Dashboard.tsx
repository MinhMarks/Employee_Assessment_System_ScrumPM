import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, Users, TrendingUp, Calendar, LogOut } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { employeeApi, assessmentApi } from "@/lib/api";
import { Employee, Assessment, User } from "@/types";
import { toast } from "sonner";

const Dashboard = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [recentAssessments, setRecentAssessments] = useState<Assessment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const userData = localStorage.getItem("user");
    if (!userData) {
      navigate("/login");
      return;
    }

    const parsedUser = JSON.parse(userData);
    setUser(parsedUser);
    fetchDashboardData(parsedUser);
  }, [navigate]);

  const fetchDashboardData = async (currentUser: User) => {
    try {
      setLoading(true);

      if (currentUser.role === "supervisor") {
        // Supervisor: fetch employees and all assessments
        const [employeesData, assessmentsData] = await Promise.all([
          employeeApi.getAll(),
          // Get assessments for all employees
          employeeApi.getAll().then(async (emps) => {
            const allAssessments: Assessment[] = [];
            for (const emp of emps) {
              try {
                const empAssessments = await assessmentApi.getEmployeeAssessments(emp._id);
                allAssessments.push(...empAssessments);
              } catch {}
            }
            return allAssessments;
          }),
        ]);

        setEmployees(employeesData);
        setRecentAssessments(
          assessmentsData
            .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
            .slice(0, 5)
        );
      } else {
        // Employee: fetch only their assessments
        const myAssessments = await assessmentApi.getMyAssessments();
        setRecentAssessments(myAssessments.slice(0, 5));
      }
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
      toast.error("Không thể tải dữ liệu");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    toast.success("Đã đăng xuất");
    navigate("/login");
  };

  const getEmployeeName = (assessment: Assessment): string => {
    if (typeof assessment.employee === "string") {
      return "Unknown";
    }
    return assessment.employee.fullName;
  };

  const getPeriodLabel = (period: string): string => {
    const labels: Record<string, string> = {
      biweekly: "2 tuần",
      monthly: "Tháng",
      quarterly: "Quý",
      yearly: "Năm",
    };
    return labels[period] || period;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">Đang tải...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b bg-card">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-foreground">Hệ thống đánh giá nhân viên</h1>
              <p className="text-sm text-muted-foreground">
                Xin chào, {user?.fullName} ({user?.role === "supervisor" ? "Quản lý" : "Nhân viên"})
              </p>
            </div>
            <div className="flex gap-2">
              {user?.role === "supervisor" && (
                <Link to="/assessment/new">
                  <Button className="gap-2">
                    <Plus className="h-4 w-4" />
                    Tạo đánh giá
                  </Button>
                </Link>
              )}
              <Button variant="outline" onClick={handleLogout} className="gap-2">
                <LogOut className="h-4 w-4" />
                Đăng xuất
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 py-8">
        {user?.role === "supervisor" && (
          <div className="grid gap-6 md:grid-cols-3 mb-8">
            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Tổng nhân viên
                </CardTitle>
                <Users className="h-4 w-4 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-foreground">{employees.length}</div>
                <p className="text-xs text-muted-foreground mt-1">Đang quản lý</p>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Tổng đánh giá
                </CardTitle>
                <Calendar className="h-4 w-4 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-foreground">{recentAssessments.length}</div>
                <p className="text-xs text-muted-foreground mt-1">Đã tạo</p>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Điểm trung bình
                </CardTitle>
                <TrendingUp className="h-4 w-4 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-foreground">
                  {recentAssessments.length > 0
                    ? (
                        recentAssessments.reduce((sum, a) => sum + a.overall, 0) /
                        recentAssessments.length
                      ).toFixed(1)
                    : "N/A"}
                </div>
                <p className="text-xs text-muted-foreground mt-1">Tất cả đánh giá</p>
              </CardContent>
            </Card>
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>
                {user?.role === "supervisor" ? "Đánh giá gần đây" : "Đánh giá của tôi"}
              </CardTitle>
              <CardDescription>
                {user?.role === "supervisor"
                  ? "Các đánh giá mới nhất đã tạo"
                  : "Lịch sử đánh giá hiệu suất của bạn"}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentAssessments.length === 0 ? (
                  <p className="text-center text-muted-foreground py-8">Chưa có đánh giá nào</p>
                ) : (
                  recentAssessments.map((assessment) => (
                    <div
                      key={assessment._id}
                      className="flex items-center justify-between p-4 rounded-lg bg-muted/50 hover:bg-muted transition-colors"
                    >
                      <div>
                        {user?.role === "supervisor" && (
                          <p className="font-medium text-foreground">{getEmployeeName(assessment)}</p>
                        )}
                        <p className="text-sm text-muted-foreground">
                          {new Date(assessment.createdAt).toLocaleDateString("vi-VN")} ·{" "}
                          {getPeriodLabel(assessment.period)}
                        </p>
                        <p className="text-xs text-muted-foreground">{assessment.cycleLabel}</p>
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-bold text-primary">
                          {assessment.overall.toFixed(1)}
                        </div>
                        <div className="text-xs text-muted-foreground">Điểm</div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Thao tác nhanh</CardTitle>
              <CardDescription>Các chức năng thường dùng</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {user?.role === "supervisor" ? (
                <>
                  <Link to="/assessment/new">
                    <Button variant="outline" className="w-full justify-start gap-2">
                      <Plus className="h-4 w-4" />
                      Tạo đánh giá mới
                    </Button>
                  </Link>
                  <Link to="/employees">
                    <Button variant="outline" className="w-full justify-start gap-2">
                      <Users className="h-4 w-4" />
                      Quản lý nhân viên
                    </Button>
                  </Link>
                  <Link to="/reports">
                    <Button variant="outline" className="w-full justify-start gap-2">
                      <TrendingUp className="h-4 w-4" />
                      Xem báo cáo
                    </Button>
                  </Link>
                </>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <p>Bạn có thể xem lịch sử đánh giá của mình ở bên trái</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
