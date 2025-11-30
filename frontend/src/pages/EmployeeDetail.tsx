import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, TrendingUp, Calendar, Award } from "lucide-react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { useEffect, useState } from "react";
import { employeeApi, assessmentApi } from "@/lib/api";
import { Employee, Assessment } from "@/types";
import { toast } from "sonner";

const EmployeeDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [employee, setEmployee] = useState<Employee | null>(null);
  const [assessments, setAssessments] = useState<Assessment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const user = localStorage.getItem("user");
    if (!user) {
      navigate("/login");
      return;
    }

    const userData = JSON.parse(user);
    if (userData.role !== "supervisor") {
      toast.error("Chỉ supervisor mới có quyền xem chi tiết nhân viên");
      navigate("/");
      return;
    }

    if (id) {
      fetchEmployeeDetail(id);
    }
  }, [id, navigate]);

  const fetchEmployeeDetail = async (employeeId: string) => {
    try {
      setLoading(true);
      const [employeeData, assessmentsData] = await Promise.all([
        employeeApi.getById(employeeId),
        assessmentApi.getEmployeeAssessments(employeeId),
      ]);

      setEmployee(employeeData);
      setAssessments(assessmentsData.sort((a, b) => 
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      ));
    } catch (error) {
      toast.error("Không thể tải thông tin nhân viên");
      console.error("Error fetching employee detail:", error);
    } finally {
      setLoading(false);
    }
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

  const performanceData = assessments
    .slice(0, 6)
    .reverse()
    .map((assessment) => ({
      date: new Date(assessment.createdAt).toLocaleDateString("vi-VN", { month: "short" }),
      score: assessment.overall,
    }));

  const currentScore = assessments.length > 0 ? assessments[0].overall : 0;
  const previousScore = assessments.length > 1 ? assessments[1].overall : currentScore;
  const scoreDiff = currentScore - previousScore;
  const averageScore = assessments.length > 0
    ? assessments.reduce((sum, a) => sum + a.overall, 0) / assessments.length
    : 0;

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">Đang tải...</p>
      </div>
    );
  }

  if (!employee) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">Không tìm thấy nhân viên</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b bg-card">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center gap-4">
            <Link to="/employees">
              <Button variant="ghost" size="icon">
                <ArrowLeft className="h-4 w-4" />
              </Button>
            </Link>
            <div className="flex-1">
              <h1 className="text-2xl font-bold text-foreground">{employee.fullName}</h1>
              <p className="text-sm text-muted-foreground">
                {employee.position} · {employee.department}
              </p>
            </div>
            <Link to="/assessment/new">
              <Button>Tạo đánh giá</Button>
            </Link>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 py-8 max-w-6xl">
        <div className="grid gap-6 md:grid-cols-3 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Điểm hiện tại
              </CardTitle>
              <Award className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">
                {currentScore > 0 ? currentScore.toFixed(1) : "N/A"}
              </div>
              {scoreDiff !== 0 && (
                <p className={`text-xs flex items-center gap-1 mt-1 ${
                  scoreDiff > 0 ? "text-accent" : "text-destructive"
                }`}>
                  <TrendingUp className="h-3 w-3" />
                  {scoreDiff > 0 ? "+" : ""}{scoreDiff.toFixed(1)} so với lần trước
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Tổng đánh giá
              </CardTitle>
              <Calendar className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">{assessments.length}</div>
              <p className="text-xs text-muted-foreground mt-1">
                Từ khi tham gia
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Điểm trung bình
              </CardTitle>
              <TrendingUp className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">
                {averageScore > 0 ? averageScore.toFixed(1) : "N/A"}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Tất cả đánh giá
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Xu hướng hiệu suất</CardTitle>
              <CardDescription>Biểu đồ điểm theo thời gian</CardDescription>
            </CardHeader>
            <CardContent>
              {performanceData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={performanceData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" />
                    <YAxis domain={[0, 5]} stroke="hsl(var(--muted-foreground))" />
                    <Tooltip 
                      contentStyle={{
                        backgroundColor: "hsl(var(--card))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "8px",
                      }}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="score" 
                      stroke="hsl(var(--primary))" 
                      strokeWidth={3}
                      dot={{ fill: "hsl(var(--primary))", r: 5 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                  Chưa có dữ liệu đánh giá
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Lịch sử đánh giá</CardTitle>
              <CardDescription>Các đánh giá gần đây</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {assessments.length === 0 ? (
                  <p className="text-center text-muted-foreground py-8">Chưa có đánh giá nào</p>
                ) : (
                  assessments.slice(0, 5).map((assessment) => (
                    <div
                      key={assessment._id}
                      className="p-4 rounded-lg bg-muted/50 space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium text-foreground">
                            {getPeriodLabel(assessment.period)} - {assessment.cycleLabel}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {new Date(assessment.createdAt).toLocaleDateString("vi-VN")}
                          </p>
                        </div>
                        <div className="text-right">
                          <div className="text-xl font-bold text-primary">
                            {assessment.overall.toFixed(1)}
                          </div>
                        </div>
                      </div>
                      {assessment.comment && (
                        <p className="text-sm text-muted-foreground">{assessment.comment}</p>
                      )}
                      {assessment.criteria.length > 0 && (
                        <div className="text-xs text-muted-foreground">
                          {assessment.criteria.map((c) => `${c.label}: ${c.score}`).join(", ")}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default EmployeeDetail;
