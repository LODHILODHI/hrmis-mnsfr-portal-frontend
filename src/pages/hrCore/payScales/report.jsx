import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { payScalesAPI, gradesAPI } from "../../../api/hrCore";
import { Button, Card, Select, Alert, Badge } from "../../../components/shared";
import {
  ArrowLeftIcon,
  CurrencyDollarIcon,
  UserGroupIcon,
  ChartBarIcon,
  DocumentArrowDownIcon,
} from "@heroicons/react/24/outline";

const PayScaleReport = () => {
  const navigate = useNavigate();
  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({
    gradeId: "",
    status: "active",
  });
  const [grades, setGrades] = useState([]);

  useEffect(() => {
    fetchReport();
  }, [filters]);

  useEffect(() => {
    fetchGrades();
  }, []);

  const fetchGrades = async () => {
    try {
      const response = await gradesAPI.getActive();
      const gradesData = response.data.data.grades || response.data.data || [];
      setGrades(gradesData);
    } catch (error) {
      console.error("Error fetching grades:", error);
      setGrades([]);
    }
  };

  const fetchReport = async () => {
    try {
      setLoading(true);
      const response = await payScalesAPI.getReport(filters);
      setReportData(response.data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch report");
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-GY", {
      style: "currency",
      currency: "GYD",
    }).format(amount);
  };

  const exportReport = () => {
    // Implementation for exporting report
    console.log("Exporting report...");
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      active: { color: "green", text: "Active" },
      inactive: { color: "gray", text: "Inactive" },
      archived: { color: "red", text: "Archived" },
    };
    const config = statusConfig[status] || { color: "gray", text: status };
    return <Badge color={config.color}>{config.text}</Badge>;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div className="flex items-center space-x-4">
          <Button
            variant="outline"
            onClick={() => navigate("/hr-core/pay-scales")}
          >
            <ArrowLeftIcon className="h-5 w-5 mr-2" />
            Back
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Pay Scale Report
            </h1>
            <p className="text-gray-600 mt-1">
              Comprehensive overview of pay scales and employee distribution
            </p>
          </div>
        </div>
        <Button onClick={exportReport}>
          <DocumentArrowDownIcon className="h-5 w-5 mr-2" />
          Export Report
        </Button>
      </div>

      {error && (
        <Alert color="red" onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {/* Filters */}
      <Card>
        <div className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Filters</h3>
          <div className="flex gap-4">
            <div className="w-64">
              <Select
                placeholder="Grade"
                value={filters.gradeId}
                onChange={(value) =>
                  setFilters((prev) => ({ ...prev, gradeId: value }))
                }
                options={[
                  { value: "", label: "All Grades" },
                  ...grades.map((grade) => ({
                    value: grade.id.toString(),
                    label: grade.level
                      ? `${grade.name} (Level ${grade.level})`
                      : grade.name,
                  })),
                ]}
              />
            </div>
            <div className="w-48">
              <Select
                placeholder="Status"
                value={filters.status}
                onChange={(value) =>
                  setFilters((prev) => ({ ...prev, status: value }))
                }
                options={[
                  { value: "active", label: "Active" },
                  { value: "inactive", label: "Inactive" },
                  { value: "archived", label: "Archived" },
                ]}
              />
            </div>
          </div>
        </div>
      </Card>

      {/* Statistics */}
      {reportData && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <div className="p-6">
              <div className="flex items-center">
                <div className="p-3 bg-blue-100 rounded-lg">
                  <CurrencyDollarIcon className="h-6 w-6 text-blue-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">
                    Total Pay Scales
                  </p>
                  <p className="text-2xl font-bold text-gray-900">
                    {reportData.statistics.totalPayScales}
                  </p>
                </div>
              </div>
            </div>
          </Card>

          <Card>
            <div className="p-6">
              <div className="flex items-center">
                <div className="p-3 bg-green-100 rounded-lg">
                  <UserGroupIcon className="h-6 w-6 text-green-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">
                    Total Employees
                  </p>
                  <p className="text-2xl font-bold text-gray-900">
                    {reportData.statistics.totalEmployees}
                  </p>
                </div>
              </div>
            </div>
          </Card>

          <Card>
            <div className="p-6">
              <div className="flex items-center">
                <div className="p-3 bg-yellow-100 rounded-lg">
                  <ChartBarIcon className="h-6 w-6 text-yellow-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">
                    Average Basic Salary
                  </p>
                  <p className="text-2xl font-bold text-gray-900">
                    {formatCurrency(reportData.statistics.avgBasicSalary)}
                  </p>
                </div>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Pay Scales Table */}
      {reportData && (
        <Card>
          <div className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Pay Scales Details
            </h3>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Pay Scale
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Grade
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Basic Salary
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Employees
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Effective Date
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {reportData.payScales.map((payScale) => (
                    <tr key={payScale.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {payScale.name}
                          </div>
                          <div className="text-sm text-gray-500">
                            {payScale.code}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {payScale.grade?.name}
                          </div>
                          <div className="text-sm text-gray-500">
                            Level {payScale.grade?.level}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-green-600">
                          {formatCurrency(payScale.basicSalary)}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {payScale.employees?.length || 0} employees
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {getStatusBadge(payScale.status)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {new Date(payScale.effectiveDate).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </Card>
      )}

      {/* Employee Distribution Chart */}
      {reportData && (
        <Card>
          <div className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Employee Distribution by Pay Scale
            </h3>
            <div className="space-y-4">
              {reportData.payScales
                .filter((ps) => ps.employees?.length > 0)
                .map((payScale) => (
                  <div key={payScale.id} className="flex items-center">
                    <div className="w-48 text-sm font-medium text-gray-900">
                      {payScale.name}
                    </div>
                    <div className="flex-1 ml-4">
                      <div className="bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-blue-600 h-2 rounded-full"
                          style={{
                            width: `${
                              (payScale.employees.length /
                                reportData.statistics.totalEmployees) *
                              100
                            }%`,
                          }}
                        ></div>
                      </div>
                    </div>
                    <div className="ml-4 text-sm text-gray-500 w-20 text-right">
                      {payScale.employees.length}
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </Card>
      )}
    </div>
  );
};

export default PayScaleReport;
