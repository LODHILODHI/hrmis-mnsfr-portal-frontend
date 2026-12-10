import React, { useEffect } from "react";
import { useState } from "react";
import {
  ChartBarIcon,
  DocumentTextIcon,
  UserGroupIcon,
  ShieldCheckIcon,
  ExclamationTriangleIcon,
  ClockIcon,
  FolderIcon,
  ArrowUpIcon,
  CurrencyDollarIcon,
  ClipboardDocumentListIcon,
  ExclamationCircleIcon,
  BriefcaseIcon,
  AcademicCapIcon,
  UserIcon,
  CalendarIcon,
  BookOpenIcon,
  ArrowTrendingUpIcon,
  ArrowTrendingDownIcon,
  CheckCircleIcon,
  XCircleIcon,
} from "@heroicons/react/24/outline";
import { Card, Badge, Tooltip } from "../../components/shared";
import { Line, Bar, Pie, Doughnut } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip as ChartTooltip,
  Legend,
} from "chart.js";
import { analyticsAPI } from "../../api";
import { toast } from "react-hot-toast";

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  ChartTooltip,
  Legend
);

const Dashboard = () => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const response = await analyticsAPI.getDashboardAnalytics();
        setAnalytics(response.data);
        setLoading(false);
      } catch (err) {
        const errorMessage =
          err.response?.data?.message || "Failed to fetch analytics data";
        setError(errorMessage);
        toast.error(errorMessage);
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error || !analytics) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <ExclamationTriangleIcon className="h-16 w-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Error Loading Dashboard</h2>
          <p className="text-gray-600">{error || "No data available"}</p>
        </div>
      </div>
    );
  }

  const { overview, metrics, recentHires, leaveStats, trainingStats, recruitmentStats, departmentStats, trends } = analytics;

  // Main stats cards
  const mainStats = [
    {
      name: "Total Employees",
      value: overview.totalEmployees,
      icon: UserGroupIcon,
      change: "+12%",
      changeType: "increase",
      color: "from-blue-500 to-blue-600",
      bgColor: "from-blue-50 to-blue-100",
      description: "Active employees in the system"
    },
    {
      name: "Active Job Postings",
      value: overview.activeJobs,
      icon: BriefcaseIcon,
      change: "+8%",
      changeType: "increase",
      color: "from-green-500 to-green-600",
      bgColor: "from-green-50 to-green-100",
      description: "Currently open positions"
    },
    {
      name: "Pending Applications",
      value: overview.pendingApplications,
      icon: ClipboardDocumentListIcon,
      change: "+15%",
      changeType: "increase",
      color: "from-purple-500 to-purple-600",
      bgColor: "from-purple-50 to-purple-100",
      description: "Applications awaiting review"
    },
    {
      name: "Active Leaves",
      value: overview.activeLeaves,
      icon: CalendarIcon,
      change: "+5%",
      changeType: "increase",
      color: "from-orange-500 to-orange-600",
      bgColor: "from-orange-50 to-orange-100",
      description: "Employees currently on leave"
    },
  ];

  // Performance metrics
  const performanceMetrics = [
    {
      name: "Leave Utilization Rate",
      value: `${metrics.leaveUtilizationRate}%`,
      icon: ArrowTrendingUpIcon,
      color: metrics.leaveUtilizationRate > 70 ? "text-green-600" : metrics.leaveUtilizationRate > 50 ? "text-yellow-600" : "text-red-600",
      description: "Percentage of available leave days used"
    },
    {
      name: "Training Completion Rate",
      value: `${metrics.trainingCompletionRate}%`,
      icon: BookOpenIcon,
      color: metrics.trainingCompletionRate > 80 ? "text-green-600" : metrics.trainingCompletionRate > 60 ? "text-yellow-600" : "text-red-600",
      description: "Percentage of training sessions completed"
    },
    {
      name: "Average Time to Hire",
      value: `${metrics.averageTimeToHire} days`,
      icon: ClockIcon,
      color: metrics.averageTimeToHire < 30 ? "text-green-600" : metrics.averageTimeToHire < 60 ? "text-yellow-600" : "text-red-600",
      description: "Average days from application to hire"
    },
    {
      name: "Employee Retention Rate",
      value: `${metrics.employeeRetentionRate}%`,
      icon: ShieldCheckIcon,
      color: metrics.employeeRetentionRate > 90 ? "text-green-600" : metrics.employeeRetentionRate > 80 ? "text-yellow-600" : "text-red-600",
      description: "Percentage of employees retained this year"
    },
  ];

  // Chart data
  const hiringTrendData = {
    labels: trends.monthlyHires.map(item => item.month),
    datasets: [
      {
        label: "New Hires",
        data: trends.monthlyHires.map(item => item.hires),
        borderColor: "rgb(59, 130, 246)",
        backgroundColor: "rgba(59, 130, 246, 0.1)",
        tension: 0.4,
        fill: true,
      },
    ],
  };

  const applicationTrendData = {
    labels: trends.applicationTrends.map(item => item.month),
    datasets: [
      {
        label: "Applications",
        data: trends.applicationTrends.map(item => item.applications),
        borderColor: "rgb(34, 197, 94)",
        backgroundColor: "rgba(34, 197, 94, 0.1)",
        tension: 0.4,
        fill: true,
      },
    ],
  };

  const leaveTrendData = {
    labels: trends.leaveTrends.map(item => item.month),
    datasets: [
      {
        label: "Leave Requests",
        data: trends.leaveTrends.map(item => item.leaves),
        borderColor: "rgb(245, 158, 11)",
        backgroundColor: "rgba(245, 158, 11, 0.1)",
        tension: 0.4,
        fill: true,
      },
    ],
  };

  const departmentStatsData = {
    labels: departmentStats.map(dept => dept.name),
    datasets: [
      {
        label: "Employees per Department",
        data: departmentStats.map(dept => dept.employeeCount),
        backgroundColor: [
          "rgba(59, 130, 246, 0.8)",
          "rgba(34, 197, 94, 0.8)",
          "rgba(245, 158, 11, 0.8)",
          "rgba(239, 68, 68, 0.8)",
          "rgba(168, 85, 247, 0.8)",
          "rgba(236, 72, 153, 0.8)",
        ],
        borderRadius: 8,
      },
    ],
  };

  const recruitmentStatsData = {
    labels: ["Hired", "Pending", "Rejected"],
    datasets: [
      {
        data: [
          recruitmentStats.hiredApplications,
          recruitmentStats.pendingApplications,
          recruitmentStats.rejectedApplications
        ],
        backgroundColor: [
          "rgb(34, 197, 94)",
          "rgb(245, 158, 11)",
          "rgb(239, 68, 68)",
        ],
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "bottom",
        labels: {
          usePointStyle: true,
          padding: 20,
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: {
          color: "rgba(0, 0, 0, 0.05)",
        },
      },
      x: {
        grid: {
          color: "rgba(0, 0, 0, 0.05)",
        },
      },
    },
  };

  return (
    <div className="space-y-8 p-6 bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            MNFSR Personnel Analytics Dashboard
          </h1>
          <p className="text-gray-600 mt-1">
            Comprehensive insights for MNFSR personnel management
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Tooltip content="System is running normally with all services operational">
            <Badge variant="success" size="lg">
              <ArrowUpIcon className="w-4 h-4 mr-1" />
              System Online
            </Badge>
          </Tooltip>
        </div>
      </div>

      {/* Main Stats Grid */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {mainStats.map((stat) => (
          <Tooltip
            key={stat.name}
            content={stat.description}
            position="top"
          >
            <Card
              variant="elevated"
              className="overflow-hidden cursor-pointer hover:shadow-lg transition-shadow duration-200"
            >
              <div className="p-1">
                <div className="flex items-center">
                  <div
                    className={`flex-shrink-0 p-3 rounded-xl bg-gradient-to-r ${stat.bgColor}`}
                  >
                    <stat.icon
                      className={`h-8 w-8 text-white`}
                      aria-hidden="true"
                    />
                  </div>
                  <div className="ml-4 flex-1">
                    <h3 className="text-sm font-medium text-gray-600">
                      {stat.name}
                    </h3>
                    <div className="flex items-baseline">
                      <p className="text-2xl font-bold text-gray-900">
                        {stat.value}
                      </p>
                      <span
                        className={`ml-2 text-sm font-medium ${
                          stat.changeType === "increase"
                            ? "text-green-600"
                            : "text-red-600"
                        }`}
                      >
                        {stat.change}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          </Tooltip>
        ))}
      </div>

      {/* Performance Metrics */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {performanceMetrics.map((metric) => (
          <Tooltip
            key={metric.name}
            content={metric.description}
            position="top"
          >
            <Card
              variant="elevated"
              className="overflow-hidden cursor-pointer hover:shadow-lg transition-shadow duration-200"
            >
              <div className="p-1">
                <div className="flex items-center">
                  <div className="flex-shrink-0 p-3 rounded-xl bg-gray-100">
                    <metric.icon
                      className={`h-8 w-8 ${metric.color}`}
                      aria-hidden="true"
                    />
                  </div>
                  <div className="ml-4 flex-1">
                    <h3 className="text-sm font-medium text-gray-600">
                      {metric.name}
                    </h3>
                    <p className={`text-2xl font-bold ${metric.color}`}>
                      {metric.value}
                    </p>
                  </div>
                </div>
              </div>
            </Card>
          </Tooltip>
        ))}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        {/* Hiring Trends */}
        <Tooltip content="Shows the hiring trend over the past 12 months">
          <Card
            variant="elevated"
            title="Hiring Trends"
            subtitle="Monthly new hires"
            className="cursor-pointer hover:shadow-lg transition-shadow duration-200"
          >
            <div className="h-80">
              <Line data={hiringTrendData} options={chartOptions} />
            </div>
          </Card>
        </Tooltip>

        {/* Application Trends */}
        <Tooltip content="Shows application trends over the past 12 months">
          <Card
            variant="elevated"
            title="Application Trends"
            subtitle="Monthly job applications"
            className="cursor-pointer hover:shadow-lg transition-shadow duration-200"
          >
            <div className="h-80">
              <Line data={applicationTrendData} options={chartOptions} />
            </div>
          </Card>
        </Tooltip>

        {/* Department Statistics */}
        <Tooltip content="Shows employee distribution across different departments">
          <Card
            variant="elevated"
            title="Department Statistics"
            subtitle="Employees by department"
            className="cursor-pointer hover:shadow-lg transition-shadow duration-200"
          >
            <div className="h-80">
              <Bar data={departmentStatsData} options={chartOptions} />
            </div>
          </Card>
        </Tooltip>

        {/* Recruitment Status */}
        <Tooltip content="Shows the distribution of applications by status">
          <Card
            variant="elevated"
            title="Recruitment Status"
            subtitle="Application status breakdown"
            className="cursor-pointer hover:shadow-lg transition-shadow duration-200"
          >
            <div className="h-80">
              <Doughnut data={recruitmentStatsData} options={chartOptions} />
            </div>
          </Card>
        </Tooltip>

        {/* Leave Trends */}
        <Tooltip content="Shows leave request trends over the past 12 months">
          <Card
            variant="elevated"
            title="Leave Trends"
            subtitle="Monthly leave requests"
            className="cursor-pointer hover:shadow-lg transition-shadow duration-200"
          >
            <div className="h-80">
              <Line data={leaveTrendData} options={chartOptions} />
            </div>
          </Card>
        </Tooltip>

        {/* Recent Hires */}
        <Tooltip content="Displays the most recent employee hires">
          <Card
            variant="elevated"
            title="Recent Hires"
            subtitle="Latest employee additions"
            className="cursor-pointer hover:shadow-lg transition-shadow duration-200"
          >
            <div className="space-y-4">
              {recentHires.slice(0, 5).map((hire) => (
                <div
                  key={hire.id}
                  className="flex items-start space-x-4 p-3 rounded-lg hover:bg-gray-50 transition-colors duration-200"
                >
                  <div className="flex-shrink-0">
                    <div className="p-2 rounded-lg bg-green-100">
                      <UserIcon className="h-5 w-5 text-green-600" />
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900">
                      {hire.firstName} {hire.lastName}
                    </p>
                    <div className="flex items-center mt-1 space-x-2">
                      <p className="text-sm text-gray-500">{hire.position}</p>
                      <span className="text-gray-300">•</span>
                      <p className="text-sm text-gray-500">
                        {hire.department?.name || 'No Department'}
                      </p>
                      <span className="text-gray-300">•</span>
                      <p className="text-sm text-gray-500">
                        {new Date(hire.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </Tooltip>
      </div>

      {/* Detailed Statistics */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Leave Statistics */}
        <Card
          variant="elevated"
          title="Leave Statistics"
          subtitle="Annual leave usage by type"
          className="cursor-pointer hover:shadow-lg transition-shadow duration-200"
        >
          <div className="space-y-4">
            {leaveStats.map((stat) => (
              <div key={stat.leaveType} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="text-sm font-medium text-gray-900">{stat.leaveType}</p>
                  <p className="text-xs text-gray-500">{stat.totalRequests} requests</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-gray-900">{stat.totalDays} days</p>
                  <p className="text-xs text-gray-500">of {stat.defaultDays * overview.totalEmployees} total</p>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Training Statistics */}
        <Card
          variant="elevated"
          title="Training Statistics"
          subtitle="Training completion metrics"
          className="cursor-pointer hover:shadow-lg transition-shadow duration-200"
        >
          <div className="space-y-4">
            <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
              <div>
                <p className="text-sm font-medium text-gray-900">Total Sessions</p>
                <p className="text-xs text-gray-500">This year</p>
              </div>
              <p className="text-lg font-bold text-blue-600">{trainingStats.totalSessions}</p>
            </div>
            <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
              <div>
                <p className="text-sm font-medium text-gray-900">Completed Sessions</p>
                <p className="text-xs text-gray-500">This year</p>
              </div>
              <p className="text-lg font-bold text-green-600">{trainingStats.completedSessions}</p>
            </div>
            <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
              <div>
                <p className="text-sm font-medium text-gray-900">Total Enrollments</p>
                <p className="text-xs text-gray-500">This year</p>
              </div>
              <p className="text-lg font-bold text-purple-600">{trainingStats.totalEnrollments}</p>
            </div>
            <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
              <div>
                <p className="text-sm font-medium text-gray-900">Completion Rate</p>
                <p className="text-xs text-gray-500">Overall</p>
              </div>
              <p className="text-lg font-bold text-orange-600">{trainingStats.completionRate}%</p>
            </div>
          </div>
        </Card>

        {/* Recruitment Statistics */}
        <Card
          variant="elevated"
          title="Recruitment Statistics"
          subtitle="Hiring performance metrics"
          className="cursor-pointer hover:shadow-lg transition-shadow duration-200"
        >
          <div className="space-y-4">
            <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
              <div>
                <p className="text-sm font-medium text-gray-900">Total Applications</p>
                <p className="text-xs text-gray-500">This year</p>
              </div>
              <p className="text-lg font-bold text-blue-600">{recruitmentStats.totalApplications}</p>
            </div>
            <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
              <div>
                <p className="text-sm font-medium text-gray-900">Hired</p>
                <p className="text-xs text-gray-500">This year</p>
              </div>
              <p className="text-lg font-bold text-green-600">{recruitmentStats.hiredApplications}</p>
            </div>
            <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
              <div>
                <p className="text-sm font-medium text-gray-900">Pending</p>
                <p className="text-xs text-gray-500">Awaiting review</p>
              </div>
              <p className="text-lg font-bold text-yellow-600">{recruitmentStats.pendingApplications}</p>
            </div>
            <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
              <div>
                <p className="text-sm font-medium text-gray-900">Hire Rate</p>
                <p className="text-xs text-gray-500">Success rate</p>
              </div>
              <p className="text-lg font-bold text-purple-600">{recruitmentStats.hireRate}%</p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;
