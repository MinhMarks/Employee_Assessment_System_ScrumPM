import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowLeft, Search, TrendingUp, TrendingDown, Minus } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { employeeApi, assessmentApi } from "@/lib/api";
import { Employee, Assessment } from "@/types";
import { toast } from "sonner";

interface EmployeeWithStats extends Employee {
  lastScore: number;
  trend: "up" | "down" | "stable";
  assessmentCount: number;
}

const Employees = () => {
  const [employees, setEmployees] = useState<EmployeeWithStats[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const user = localStorage.getItem("user");
    if (!user) {
      navigate("/login");
      return;
    }

    const userData = JSON.parse(user);
    if (userData.role !== "supervisor") {
      toast.error("Chỉ supervisor mới có quyền xem danh sách nhân viên");
      navigate("/");
      return;
    }

    fetchEmployees();
  }, [navigate]);

  const fetchEmployees = async () => {
    try {
      setLoading(true);
      const data: Employee[] = await employeeApi.getAll();

      // Fetch assessments for each employee
      const employeesWithStats = await Promise.all(
        data.map(async (emp) => {
          try {
            const assessments: Assessment[] = await assessmentApi.getEmployeeAssessments(emp._id);
            
            const lastScore = assessments.length > 0 ? assessments[0].overall : 0;
            const prevScore = assessments.length > 1 ? assessments[1].overall : lastScore;

            let trend: "up" | "down" | "stable" = "stable";
            if (lastScore > prevScore) trend = "up";
            else if (lastScore < prevScore) trend = "down";

            return {
              ...emp,
              lastScore,
              trend,
              assessmentCount: assessments.length,
            };
          } catch {
            return {
              ...emp,
              lastScore: 0,
              trend: "stable" as const,
              assessmentCount: 0,
            };
          }
        })
      );

      setEmployees(employeesWithStats);
    } catch (error) {
      toast.error("Không thể tải danh sách nhân viên");
      console.error("Error fetching employees:", error);
    } finally {
      setLoading(false);
    }
  };

  const filteredEmployees = employees.filter(
    (emp) =>
      emp.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      emp.position.toLowerCase().includes(searchQuery.toLowerCase()) ||
      emp.department.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getTrendIcon = (trend: string) => {
    if (trend === "up") return <TrendingUp className="h-4 w-4 text-accent" />;
    if (trend === "down") return <TrendingDown className="h-4 w-4 text-destructive" />;
    return <Minus className="h-4 w-4 text-muted-foreground" />;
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
          <div className="flex items-center gap-4">
            <Link to="/">
              <Button variant="ghost" size="icon">
                <ArrowLeft className="h-4 w-4" />
              </Button>
            </Link>
            <div className="flex-1">
              <h1 className="text-2xl font-bold text-foreground">Danh sách nhân viên</h1>
              <p className="text-sm text-muted-foreground">Xem và quản lý nhân viên</p>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 py-8 max-w-6xl">
        <div className="mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Tìm kiếm nhân viên..."
              className="pl-10"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredEmployees.length === 0 ? (
            <div className="col-span-full text-center py-12">
              <p className="text-muted-foreground">Không tìm thấy nhân viên</p>
            </div>
          ) : (
            filteredEmployees.map((employee) => (
              <Link key={employee._id} to={`/employee/${employee._id}`}>
                <Card className="hover:shadow-lg transition-all cursor-pointer h-full">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-lg">{employee.fullName}</CardTitle>
                        <CardDescription>{employee.position}</CardDescription>
                        <p className="text-xs text-muted-foreground mt-1">{employee.department}</p>
                      </div>
                      {getTrendIcon(employee.trend)}
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-muted-foreground">Điểm gần nhất</span>
                        <span className="text-xl font-bold text-primary">
                          {employee.lastScore > 0 ? employee.lastScore.toFixed(1) : "N/A"}
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-muted-foreground">Tổng đánh giá</span>
                        <span className="text-sm font-medium">{employee.assessmentCount}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default Employees;
