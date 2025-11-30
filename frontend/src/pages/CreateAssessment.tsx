import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, Save } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { employeeApi, assessmentApi } from "@/lib/api";
import { Employee } from "@/types";

const CreateAssessment = () => {
  const navigate = useNavigate();
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState("");
  const [period, setPeriod] = useState("");
  const [cycleLabel, setCycleLabel] = useState("");
  const [comment, setComment] = useState("");
  const [nextGoals, setNextGoals] = useState("");
  
  const [criteria, setCriteria] = useState([
    { key: "technical", name: "Kỹ năng chuyên môn", score: 3 },
    { key: "communication", name: "Kỹ năng giao tiếp", score: 3 },
    { key: "teamwork", name: "Làm việc nhóm", score: 3 },
    { key: "initiative", name: "Chủ động sáng tạo", score: 3 },
    { key: "time_management", name: "Quản lý thời gian", score: 3 },
  ]);

  useEffect(() => {
    const user = localStorage.getItem("user");
    if (!user) {
      navigate("/login");
      return;
    }

    const userData = JSON.parse(user);
    if (userData.role !== "supervisor") {
      toast.error("Chỉ supervisor mới có quyền tạo đánh giá");
      navigate("/");
      return;
    }

    fetchEmployees();
  }, [navigate]);

  const fetchEmployees = async () => {
    try {
      const data = await employeeApi.getAll();
      setEmployees(data.filter((emp) => emp.role === "employee"));
    } catch (error) {
      toast.error("Không thể tải danh sách nhân viên");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedEmployee || !period || !cycleLabel) {
      toast.error("Vui lòng điền đầy đủ thông tin");
      return;
    }

    setLoading(true);

    try {
      const assessmentData = {
        employee: selectedEmployee,
        period: period as "biweekly" | "monthly" | "quarterly" | "yearly",
        cycleLabel,
        criteria: criteria.map((c) => ({
          key: c.key,
          label: c.name,
          score: c.score,
        })),
        comment: comment || undefined,
        nextGoals: nextGoals || undefined,
        overall: parseFloat(averageScore),
      };

      await assessmentApi.create(assessmentData);
      toast.success("Đánh giá đã được tạo thành công!");
      navigate("/");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Không thể tạo đánh giá");
    } finally {
      setLoading(false);
    }
  };

  const updateScore = (index: number, score: number) => {
    const newCriteria = [...criteria];
    newCriteria[index].score = score;
    setCriteria(newCriteria);
  };

  const averageScore = (criteria.reduce((sum, c) => sum + c.score, 0) / criteria.length).toFixed(1);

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
            <div>
              <h1 className="text-2xl font-bold text-foreground">Tạo đánh giá mới</h1>
              <p className="text-sm text-muted-foreground">Đánh giá hiệu suất làm việc của nhân viên</p>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 py-8 max-w-4xl">
        <form onSubmit={handleSubmit}>
          <div className="grid gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Thông tin nhân viên</CardTitle>
                <CardDescription>Chọn nhân viên và chu kỳ đánh giá</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-2">
                  <Label htmlFor="employee">Nhân viên</Label>
                  <Select value={selectedEmployee} onValueChange={setSelectedEmployee} required>
                    <SelectTrigger id="employee">
                      <SelectValue placeholder="Chọn nhân viên" />
                    </SelectTrigger>
                    <SelectContent>
                      {employees.map((emp) => (
                        <SelectItem key={emp._id} value={emp._id}>
                          {emp.fullName} - {emp.position}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="period">Chu kỳ đánh giá</Label>
                  <Select value={period} onValueChange={setPeriod} required>
                    <SelectTrigger id="period">
                      <SelectValue placeholder="Chọn chu kỳ" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="biweekly">2 tuần</SelectItem>
                      <SelectItem value="monthly">Tháng</SelectItem>
                      <SelectItem value="quarterly">Quý</SelectItem>
                      <SelectItem value="yearly">Năm</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="cycleLabel">Nhãn chu kỳ</Label>
                  <Input
                    id="cycleLabel"
                    placeholder="VD: Q4 2024, Tháng 11/2024"
                    value={cycleLabel}
                    onChange={(e) => setCycleLabel(e.target.value)}
                    required
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Tiêu chí đánh giá</CardTitle>
                <CardDescription>Đánh giá nhân viên theo từng tiêu chí (thang điểm 1-5)</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {criteria.map((criterion, index) => (
                  <div key={index} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label>{criterion.name}</Label>
                      <span className="text-sm font-medium text-primary">{criterion.score}/5</span>
                    </div>
                    <div className="flex gap-2">
                      {[1, 2, 3, 4, 5].map((score) => (
                        <button
                          key={score}
                          type="button"
                          onClick={() => updateScore(index, score)}
                          className={`flex-1 py-3 rounded-md border-2 transition-all font-medium ${
                            criterion.score === score
                              ? "bg-primary text-primary-foreground border-primary"
                              : "bg-card border-border hover:border-primary/50"
                          }`}
                        >
                          {score}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}

                <div className="pt-4 border-t">
                  <div className="flex items-center justify-between">
                    <span className="text-lg font-semibold">Điểm trung bình</span>
                    <span className="text-2xl font-bold text-primary">{averageScore}/5</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Nhận xét chi tiết</CardTitle>
                <CardDescription>Ghi chú về hiệu suất và đề xuất cải thiện</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="comment">Nhận xét</Label>
                  <Textarea
                    id="comment"
                    placeholder="Nhập nhận xét về hiệu suất làm việc, thành tích đạt được..."
                    className="min-h-[100px]"
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="nextGoals">Mục tiêu kỳ tiếp theo</Label>
                  <Textarea
                    id="nextGoals"
                    placeholder="Đề xuất mục tiêu và hướng phát triển cho kỳ tiếp theo..."
                    className="min-h-[100px]"
                    value={nextGoals}
                    onChange={(e) => setNextGoals(e.target.value)}
                  />
                </div>
              </CardContent>
            </Card>

            <div className="flex gap-3">
              <Button type="submit" className="flex-1 gap-2" disabled={loading}>
                <Save className="h-4 w-4" />
                {loading ? "Đang lưu..." : "Lưu đánh giá"}
              </Button>
              <Link to="/" className="flex-1">
                <Button type="button" variant="outline" className="w-full">
                  Hủy
                </Button>
              </Link>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateAssessment;
