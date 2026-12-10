import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { toast } from "react-hot-toast";
import { usePermissions } from "../../../hooks/usePermissions";
import {
  PlusIcon,
  MagnifyingGlassIcon,
  FunnelIcon,
  EyeIcon,
  PencilIcon,
  TrashIcon,
  ClockIcon,
  CalendarIcon,
  CheckCircleIcon,
  XCircleIcon,
  PlayIcon,
  StopIcon,
  UserGroupIcon,
  ChartBarIcon,
  ExclamationTriangleIcon,
} from "@heroicons/react/24/outline";
import { attendanceAPI } from "../../../api/attendance";
import { LoadingSpinner, ConfirmDialog , Input, TextArea } from "../../../components/shared";

const Attendance = () => {
  const { user } = useSelector((state) => state.auth);
  const { hasPermission } = usePermissions();
  const [attendances, setAttendances] = useState([]);
  const [myAttendance, setMyAttendance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState({});
  const [searchTerm, setSearchTerm] = useState("");
  const [filters, setFilters] = useState({
    employee: "",
    date: "",
    status: "",
  });
  const [showFilters, setShowFilters] = useState(false);
  const [deleteDialog, setDeleteDialog] = useState({
    show: false,
    attendance: null,
  });
  const [clockInOutDialog, setClockInOutDialog] = useState({
    show: false,
    action: "",
  });
  const [isEmployee, setIsEmployee] = useState(false);

  useEffect(() => {
    checkUserType();
    fetchData();
  }, []);

  const checkUserType = () => {
    // Check if user is an employee (not admin)
    setIsEmployee(user?.role?.type === "employee");
  };

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      if (isEmployee) {
        await fetchMyAttendance();
      } else {
        await fetchAllAttendance();
      }
      await fetchStats();
    } catch (error) {
      console.error("Error fetching attendance:", error);
      setError("Failed to load attendance data. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const fetchAllAttendance = async () => {
    try {
      const response = await attendanceAPI.getAllAttendances({
        search: searchTerm,
        ...filters,
      });
      setAttendances(response.data?.data?.attendanceRecords || response.data?.attendanceRecords || []);
    } catch (error) {
      console.error("Error fetching attendance:", error);
      setError("Failed to load attendance records. Please try again.");
      setAttendances([]);
    }
  };

  const fetchMyAttendance = async () => {
    try {
      const response = await attendanceAPI.getMyAttendance({
        search: searchTerm,
        ...filters,
      });
      setMyAttendance(response.data?.data?.attendanceRecords || response.data?.attendanceRecords || []);
    } catch (error) {
      console.error("Error fetching my attendance:", error);
      setError("Failed to load your attendance records. Please try again.");
      setMyAttendance([]);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await attendanceAPI.getAttendanceStats();
      setStats(response.data || {});
    } catch (error) {
      console.error("Error fetching stats:", error);
      setStats({});
    }
  };

  const handleDelete = async () => {
    if (!deleteDialog.attendance) return;

    try {
      await attendanceAPI.deleteAttendance(deleteDialog.attendance.id);
      toast.success("Attendance record deleted successfully");
      fetchData();
    } catch (error) {
      console.error("Error deleting attendance:", error);
      if (error.response?.data?.message) {
        toast.error(error.response.data.message);
      } else {
        toast.error("Failed to delete attendance record. Please try again.");
      }
    } finally {
      setDeleteDialog({ show: false, attendance: null });
    }
  };

  const handleClockInOut = async () => {
    try {
      if (clockInOutDialog.action === "in") {
        await attendanceAPI.clockIn();
        toast.success("Clocked in successfully");
      } else {
        await attendanceAPI.clockOut();
        toast.success("Clocked out successfully");
      }
      fetchData();
    } catch (error) {
      console.error("Error clocking in/out:", error);
      if (error.response?.data?.message) {
        toast.error(error.response.data.message);
      } else {
        toast.error("Failed to clock in/out. Please try again.");
      }
    } finally {
      setClockInOutDialog({ show: false, action: "" });
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchData();
  };

  const clearFilters = () => {
    setFilters({
      employee: "",
      date: "",
      status: "",
    });
    setSearchTerm("");
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      present: { color: "bg-green-100 text-green-800", label: "Present" },
      absent: { color: "bg-red-100 text-red-800", label: "Absent" },
      late: { color: "bg-yellow-100 text-yellow-800", label: "Late" },
      half_day: { color: "bg-orange-100 text-orange-800", label: "Half Day" },
      on_leave: { color: "bg-blue-100 text-blue-800", label: "On Leave" },
    };
    const config = statusConfig[status] || statusConfig.absent;
    return (
      <span
        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.color}`}
      >
        {config.label}
      </span>
    );
  };

  const formatDate = (dateString) => {
    if (!dateString) return "Not specified";
    try {
      return new Date(dateString).toLocaleDateString();
    } catch (error) {
      return "Invalid date";
    }
  };

  const formatTime = (timeString) => {
    if (!timeString) return "Not specified";
    try {
      // Handle both time strings (HH:MM:SS) and full datetime strings
      if (timeString.includes('T')) {
        // Full datetime string
        return new Date(timeString).toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        });
      } else {
        // Time string only
        return new Date(`2000-01-01T${timeString}`).toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        });
      }
    } catch (error) {
      return "Invalid time";
    }
  };

  const calculateWorkHours = (clockIn, clockOut) => {
    if (!clockIn || !clockOut) return "N/A";
    try {
      // Handle both time strings (HH:MM:SS) and full datetime strings
      let start, end;
      if (clockIn.includes('T')) {
        start = new Date(clockIn);
      } else {
        start = new Date(`2000-01-01T${clockIn}`);
      }
      
      if (clockOut.includes('T')) {
        end = new Date(clockOut);
      } else {
        end = new Date(`2000-01-01T${clockOut}`);
      }
      
      const diffMs = end - start;
      const diffHrs = diffMs / (1000 * 60 * 60);
      return `${diffHrs.toFixed(2)} hrs`;
    } catch (error) {
      return "Invalid";
    }
  };

  const currentData = isEmployee ? myAttendance : attendances;

  if (loading && currentData.length === 0) {
    return (
      <div className="flex justify-center items-center py-12">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                {isEmployee ? "My Attendance" : "Attendance Management"}
              </h1>
              <p className="mt-2 text-gray-600">
                {isEmployee
                  ? "Track your daily attendance and work hours"
                  : "Monitor employee attendance and work hours"}
              </p>
            </div>
            <div className="flex space-x-3">
              {isEmployee && (
                <>
                  <button
                    onClick={() =>
                      setClockInOutDialog({ show: true, action: "in" })
                    }
                    className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700"
                  >
                    <PlayIcon className="h-4 w-4 mr-2" />
                    Clock In
                  </button>
                  <button
                    onClick={() =>
                      setClockInOutDialog({ show: true, action: "out" })
                    }
                    className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-red-600 hover:bg-red-700"
                  >
                    <StopIcon className="h-4 w-4 mr-2" />
                    Clock Out
                  </button>
                </>
              )}
              {!isEmployee && hasPermission('personnel_management', 'create') && (
                <Link
                  to="/personnel/attendance/create"
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700"
                >
                  <PlusIcon className="h-4 w-4 mr-2" />
                  Add Record
                </Link>
              )}
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 mb-8">
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <UserGroupIcon className="h-6 w-6 text-gray-400" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">
                      Total Records
                    </dt>
                    <dd className="text-lg font-medium text-gray-900">
                      {stats.totalRecords || 0}
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <CheckCircleIcon className="h-6 w-6 text-gray-400" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">
                      Present Today
                    </dt>
                    <dd className="text-lg font-medium text-gray-900">
                      {stats.presentToday || 0}
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <XCircleIcon className="h-6 w-6 text-gray-400" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">
                      Absent Today
                    </dt>
                    <dd className="text-lg font-medium text-gray-900">
                      {stats.absentToday || 0}
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <ClockIcon className="h-6 w-6 text-gray-400" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">
                      Avg. Work Hours
                    </dt>
                    <dd className="text-lg font-medium text-gray-900">
                      {stats.averageWorkHours
                        ? `${parseFloat(stats.averageWorkHours).toFixed(1)} hrs`
                        : "N/A"}
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="bg-white shadow rounded-lg mb-6">
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-medium text-gray-900">
                Search & Filters
              </h3>
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
              >
                <FunnelIcon className="h-4 w-4 mr-2" />
                Filters
              </button>
            </div>
          </div>

          <div className="px-6 py-4">
            <form onSubmit={handleSearch} className="flex gap-4">
              <div className="flex-1">
                <div className="relative">
                  <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder={
                      isEmployee
                        ? "Search your attendance records..."
                        : "Search attendance records..."
                    }
                    className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700"
              >
                Search
              </button>
            </form>

            {showFilters && (
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
                {!isEmployee && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Employee
                    </label>
                    <Input
                      type="text"
                      value={filters.employee}
                      onChange={(e) =>
                        setFilters({ ...filters, employee: e.target.value })
                      }
                      placeholder="Search by employee name..."
                      className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                )}
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Date
                  </label>
                  <Input
                    type="date"
                    value={filters.date}
                    onChange={(e) =>
                      setFilters({ ...filters, date: e.target.value })
                    }
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Status
                  </label>
                  <select
                    value={filters.status}
                    onChange={(e) =>
                      setFilters({ ...filters, status: e.target.value })
                    }
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="">All Statuses</option>
                    <option value="present">Present</option>
                    <option value="absent">Absent</option>
                    <option value="late">Late</option>
                    <option value="half_day">Half Day</option>
                    <option value="on_leave">On Leave</option>
                  </select>
                </div>
                <div className="flex items-end sm:col-span-3">
                  <button
                    onClick={clearFilters}
                    className="w-full inline-flex items-center justify-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                  >
                    Clear Filters
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Error State */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-md p-4 mb-6">
            <div className="flex">
              <ExclamationTriangleIcon className="h-5 w-5 text-red-400" />
              <div className="ml-3">
                <h3 className="text-sm font-medium text-red-800">
                  Error loading attendance data
                </h3>
                <div className="mt-2 text-sm text-red-700">
                  <p>{error}</p>
                </div>
                <div className="mt-4">
                  <button
                    onClick={fetchData}
                    className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-red-700 bg-red-100 hover:bg-red-200"
                  >
                    Try Again
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Attendance Table */}
        <div className="bg-white shadow rounded-lg">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">
              {isEmployee ? "My Attendance Records" : "Attendance Records"} (
              {currentData.length})
            </h3>
          </div>

          {loading ? (
            <div className="flex justify-center items-center py-12">
              <LoadingSpinner />
            </div>
          ) : currentData.length === 0 ? (
            <div className="text-center py-12">
              <ClockIcon className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">
                {error
                  ? "No attendance records found"
                  : "No attendance records"}
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                {error
                  ? "There was an error loading attendance records."
                  : isEmployee
                  ? "Your attendance records will appear here."
                  : "Get started by adding attendance records."}
              </p>
              {!error && !isEmployee && (
                <div className="mt-6">
                  {hasPermission('personnel_management', 'create') && (
                    <Link
                      to="/personnel/attendance/create"
                      className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
                    >
                      <PlusIcon className="h-4 w-4 mr-2" />
                      Add Record
                    </Link>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    {!isEmployee && (
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Employee
                      </th>
                    )}
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Clock In
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Clock Out
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Work Hours
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {currentData.map((attendance) => (
                    <tr key={attendance.id} className="hover:bg-gray-50">
                      {!isEmployee && (
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="flex-shrink-0 h-10 w-10">
                              <div className="h-10 w-10 rounded-full bg-gray-300 flex items-center justify-center">
                                <span className="text-sm font-medium text-gray-700">
                                  {attendance.createdByUser?.firstName?.charAt(0)}
                                  {attendance.createdByUser?.lastName?.charAt(0)}
                                </span>
                              </div>
                            </div>
                            <div className="ml-4">
                              <div className="text-sm font-medium text-gray-900">
                                {attendance.createdByUser?.firstName}{" "}
                                {attendance.createdByUser?.lastName}
                              </div>
                              <div className="text-sm text-gray-500">
                                Employee ID: {attendance.employeeId}
                              </div>
                            </div>
                          </div>
                        </td>
                      )}
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {formatDate(attendance.workDate)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {formatTime(attendance.clockIn)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {formatTime(attendance.clockOut)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {calculateWorkHours(
                          attendance.clockIn,
                          attendance.clockOut
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {getStatusBadge(attendance.status)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex items-center justify-end space-x-2">
                          {hasPermission('personnel_management', 'read') && (
                            <Link
                              to={`/personnel/attendance/${attendance.id}`}
                              className="text-blue-600 hover:text-blue-900"
                            >
                              <EyeIcon className="h-4 w-4" />
                            </Link>
                          )}
                          {!isEmployee && hasPermission('personnel_management', 'update') && (
                            <Link
                              to={`/personnel/attendance/${attendance.id}/edit`}
                              className="text-indigo-600 hover:text-indigo-900"
                            >
                              <PencilIcon className="h-4 w-4" />
                            </Link>
                          )}
                          {!isEmployee && hasPermission('personnel_management', 'delete') && (
                            <button
                              onClick={() =>
                                setDeleteDialog({ show: true, attendance })
                              }
                              className="text-red-600 hover:text-red-900"
                            >
                              <TrashIcon className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Delete Confirmation Dialog */}
        <ConfirmDialog
          isOpen={deleteDialog.show}
          onClose={() => setDeleteDialog({ show: false, attendance: null })}
          onConfirm={handleDelete}
          title="Delete Attendance Record"
          message={`Are you sure you want to delete this attendance record? This action cannot be undone.`}
          confirmText="Delete"
          confirmColor="red"
        />

        {/* Clock In/Out Confirmation Dialog */}
        <ConfirmDialog
          isOpen={clockInOutDialog.show}
          onClose={() => setClockInOutDialog({ show: false, action: "" })}
          onConfirm={handleClockInOut}
          title={`Clock ${clockInOutDialog.action === "in" ? "In" : "Out"}`}
          message={`Are you sure you want to clock ${
            clockInOutDialog.action === "in" ? "in" : "out"
          }?`}
          confirmText={`Clock ${
            clockInOutDialog.action === "in" ? "In" : "Out"
          }`}
          confirmColor={clockInOutDialog.action === "in" ? "green" : "red"}
        />
      </div>
    </div>
  );
};

export default Attendance;
