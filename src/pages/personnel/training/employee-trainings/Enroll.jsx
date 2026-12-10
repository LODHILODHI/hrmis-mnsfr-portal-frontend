import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { toast } from "react-hot-toast";
import { usePermissions } from "../../../../hooks/usePermissions";
import {
  ArrowLeftIcon,
  UserGroupIcon,
  CheckIcon,
  XMarkIcon,
  MagnifyingGlassIcon,
} from "@heroicons/react/24/outline";
import { trainingAPI } from "../../../../api/training";
import { employeeAPI } from "../../../../api/employees";
import { LoadingSpinner, Input, TextArea } from "../../../../components/shared";

const EnrollEmployee = () => {
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const { hasPermission } = usePermissions();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [employees, setEmployees] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [selectedSession, setSelectedSession] = useState(null);
  const [employeeSearch, setEmployeeSearch] = useState("");
  const [sessionSearch, setSessionSearch] = useState("");
  const [formData, setFormData] = useState({
    employeeId: "",
    sessionId: "",
    notes: "",
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [employeesRes, sessionsRes] = await Promise.all([
        employeeAPI.getAllEmployees({ is_active: true }),
        trainingAPI.getAllSessions({ status: "active" }),
      ]);

      setEmployees(employeesRes.data?.employees || []);
      setSessions(sessionsRes.data?.sessions || []);
    } catch (error) {
      console.error("Error fetching data:", error);
      toast.error("Failed to load data");
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (name === "employeeId") {
      const employee = employees.find((emp) => emp.id == value);
      setSelectedEmployee(employee);
    }

    if (name === "sessionId") {
      const session = sessions.find((sess) => sess.id == value);
      setSelectedSession(session);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      await trainingAPI.enrollEmployee(formData);
      toast.success("Employee enrolled successfully");
      navigate("/personnel/training/employee-trainings");
    } catch (error) {
      console.error("Error enrolling employee:", error);
      toast.error(error.response?.data?.message || "Failed to enroll employee");
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    navigate("/personnel/training/employee-trainings");
  };

  // Check if user has permission to enroll employees
  if (!hasPermission('personnel_management', 'create')) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <XMarkIcon className="mx-auto h-12 w-12 text-red-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">Access Denied</h3>
          <p className="mt-1 text-sm text-gray-500">
            You don't have permission to enroll employees in training.
          </p>
          <div className="mt-6">
            <button
              onClick={() => navigate("/personnel/training")}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
            >
              <ArrowLeftIcon className="h-4 w-4 mr-2" />
              Back to Training
            </button>
          </div>
        </div>
      </div>
    );
  }

  const filteredEmployees = employees.filter(
    (employee) =>
      employee.firstName?.toLowerCase().includes(employeeSearch.toLowerCase()) ||
      employee.lastName?.toLowerCase().includes(employeeSearch.toLowerCase()) ||
      employee.employeeId?.toLowerCase().includes(employeeSearch.toLowerCase())
  );

  const filteredSessions = sessions.filter(
    (session) =>
      session.title?.toLowerCase().includes(sessionSearch.toLowerCase()) ||
      session.sessionCode?.toLowerCase().includes(sessionSearch.toLowerCase()) ||
      session.course?.title?.toLowerCase().includes(sessionSearch.toLowerCase())
  );

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <button
            onClick={handleCancel}
            className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ArrowLeftIcon className="h-5 w-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Enroll Employee in Training
            </h1>
            <p className="text-gray-600">Enroll an employee in a training session</p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <UserGroupIcon className="h-6 w-6 text-blue-600" />
        </div>
      </div>

      {/* Form */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Employee Selection */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Select Employee
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Search Employee
                </label>
                <div className="relative">
                  <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    type="text"
                    value={employeeSearch}
                    onChange={(e) => setEmployeeSearch(e.target.value)}
                    placeholder="Search by name or employee ID..."
                    className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Employee *
                </label>
                <select
                  name="employeeId"
                  value={formData.employeeId}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Select employee</option>
                  {filteredEmployees.map((employee) => (
                    <option key={employee.id} value={employee.id}>
                      {employee.firstName} {employee.lastName} ({employee.employeeId})
                    </option>
                  ))}
                </select>
              </div>

              {selectedEmployee && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h4 className="text-sm font-medium text-blue-900 mb-2">
                    Selected Employee Information
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                    <div>
                      <span className="text-blue-700 font-medium">Name:</span>
                      <span className="text-blue-900 ml-1">
                        {selectedEmployee.firstName} {selectedEmployee.lastName}
                      </span>
                    </div>
                    <div>
                      <span className="text-blue-700 font-medium">Employee ID:</span>
                      <span className="text-blue-900 ml-1">
                        {selectedEmployee.employeeId}
                      </span>
                    </div>
                    <div>
                      <span className="text-blue-700 font-medium">Department:</span>
                      <span className="text-blue-900 ml-1">
                        {selectedEmployee.department?.name || "N/A"}
                      </span>
                    </div>
                    <div>
                      <span className="text-blue-700 font-medium">Position:</span>
                      <span className="text-blue-900 ml-1">
                        {selectedEmployee.position?.title || "N/A"}
                      </span>
                    </div>
                    <div>
                      <span className="text-blue-700 font-medium">Email:</span>
                      <span className="text-blue-900 ml-1">
                        {selectedEmployee.email || "N/A"}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Session Selection */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Select Training Session
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Search Session
                </label>
                <div className="relative">
                  <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    type="text"
                    value={sessionSearch}
                    onChange={(e) => setSessionSearch(e.target.value)}
                    placeholder="Search by session title or course..."
                    className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Training Session *
                </label>
                <select
                  name="sessionId"
                  value={formData.sessionId}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Select training session</option>
                  {filteredSessions.map((session) => (
                    <option key={session.id} value={session.id}>
                      {session.title} - {session.course?.title} ({session.sessionCode})
                    </option>
                  ))}
                </select>
              </div>

              {selectedSession && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <h4 className="text-sm font-medium text-green-900 mb-2">
                    Selected Session Information
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-green-700 font-medium">Session:</span>
                      <span className="text-green-900 ml-1">
                        {selectedSession.title}
                      </span>
                    </div>
                    <div>
                      <span className="text-green-700 font-medium">Course:</span>
                      <span className="text-green-900 ml-1">
                        {selectedSession.course?.title}
                      </span>
                    </div>
                    <div>
                      <span className="text-green-700 font-medium">Start Date:</span>
                      <span className="text-green-900 ml-1">
                        {selectedSession.startDate
                          ? new Date(selectedSession.startDate).toLocaleDateString()
                          : "N/A"}
                      </span>
                    </div>
                    <div>
                      <span className="text-green-700 font-medium">Location:</span>
                      <span className="text-green-900 ml-1">
                        {selectedSession.location || "N/A"}
                      </span>
                    </div>
                    <div>
                      <span className="text-green-700 font-medium">Max Participants:</span>
                      <span className="text-green-900 ml-1">
                        {selectedSession.maxParticipants || "Unlimited"}
                      </span>
                    </div>
                    <div>
                      <span className="text-green-700 font-medium">Status:</span>
                      <span className="text-green-900 ml-1">
                        {selectedSession.status}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Additional Notes */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Additional Information
            </h3>
            <div>
              <label
                htmlFor="notes"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Notes
              </label>
              <TextArea
                id="notes"
                name="notes"
                value={formData.notes}
                onChange={handleInputChange}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Enter any additional notes for this enrollment..."
              />
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex items-center justify-end space-x-4 pt-6 border-t border-gray-200">
            <button
              type="button"
              onClick={handleCancel}
              className="flex items-center px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              <XMarkIcon className="h-4 w-4 mr-2" />
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex items-center px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {saving ? (
                <LoadingSpinner size="sm" />
              ) : (
                <CheckIcon className="h-4 w-4 mr-2" />
              )}
              Enroll Employee
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EnrollEmployee;
