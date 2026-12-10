import React, { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { toast } from "react-hot-toast";
import {
  ArrowLeftIcon,
  PencilIcon,
  TrashIcon,
  ClockIcon,
  UserIcon,
  CalendarIcon,
  CheckCircleIcon,
  XCircleIcon,
  ExclamationTriangleIcon,
  DocumentTextIcon,
} from "@heroicons/react/24/outline";
import { attendanceAPI } from "../../../api/attendance";
import { LoadingSpinner, ConfirmDialog , Input, TextArea } from "../../../components/shared";

const AttendanceDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const [attendance, setAttendance] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleteDialog, setDeleteDialog] = useState({
    show: false,
    attendance: null,
  });

  useEffect(() => {
    fetchAttendance();
  }, [id]);

  const fetchAttendance = async () => {
    try {
      setLoading(true);
      const response = await attendanceAPI.getAttendance(id);
      setAttendance(response.data);
    } catch (error) {
      toast.error("Failed to fetch attendance details");
      console.error("Error fetching attendance:", error);
      navigate("/personnel/attendance");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteDialog.attendance) return;

    try {
      await attendanceAPI.deleteAttendance(deleteDialog.attendance.id);
      toast.success("Attendance record deleted successfully");
      navigate("/personnel/attendance");
    } catch (error) {
      toast.error("Failed to delete attendance record");
      console.error("Error deleting attendance:", error);
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      present: {
        color: "bg-green-100 text-green-800",
        label: "Present",
        icon: CheckCircleIcon,
      },
      absent: {
        color: "bg-red-100 text-red-800",
        label: "Absent",
        icon: XCircleIcon,
      },
      late: {
        color: "bg-yellow-100 text-yellow-800",
        label: "Late",
        icon: ExclamationTriangleIcon,
      },
      pending: {
        color: "bg-gray-100 text-gray-800",
        label: "Pending",
        icon: ClockIcon,
      },
    };
    const config = statusConfig[status] || statusConfig.pending;
    const Icon = config.icon;
    return (
      <span
        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.color}`}
      >
        <Icon className="h-4 w-4 mr-1" />
        {config.label}
      </span>
    );
  };

  const formatTime = (timeString) => {
    if (!timeString) return "N/A";
    return new Date(timeString).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const calculateWorkHours = () => {
    if (!attendance.clockIn || !attendance.clockOut) return "N/A";

    const clockIn = new Date(attendance.clockIn);
    const clockOut = new Date(attendance.clockOut);
    const diffMs = clockOut - clockIn;
    const diffHrs = Math.floor(diffMs / (1000 * 60 * 60));
    const diffMins = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));

    return `${diffHrs}h ${diffMins}m`;
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <LoadingSpinner />
      </div>
    );
  }

  if (!attendance) {
    return (
      <div className="text-center py-12">
        <h3 className="text-lg font-medium text-gray-900">
          Attendance record not found
        </h3>
        <p className="mt-2 text-sm text-gray-500">
          The attendance record you're looking for doesn't exist.
        </p>
        <Link
          to="/personnel/attendance"
          className="mt-4 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
        >
          <ArrowLeftIcon className="h-4 w-4 mr-2" />
          Back to Attendance
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <Link
                to="/personnel/attendance"
                className="mr-4 p-2 text-gray-400 hover:text-gray-600"
              >
                <ArrowLeftIcon className="h-5 w-5" />
              </Link>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  Attendance Record
                </h1>
                <p className="mt-2 text-gray-600">
                  {attendance.employee?.firstName}{" "}
                  {attendance.employee?.lastName} -{" "}
                  {new Date(attendance.date).toLocaleDateString()}
                </p>
              </div>
            </div>
            <div className="flex space-x-3">
              <Link
                to={`/personnel/attendance/${attendance.id}/edit`}
                className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                <PencilIcon className="h-4 w-4 mr-2" />
                Edit
              </Link>
              <button
                onClick={() => setDeleteDialog({ show: true, attendance })}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
              >
                <TrashIcon className="h-4 w-4 mr-2" />
                Delete
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Employee Information */}
            <div className="bg-white shadow rounded-lg">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-medium text-gray-900 flex items-center">
                  <UserIcon className="h-5 w-5 mr-2" />
                  Employee Information
                </h3>
              </div>
              <div className="px-6 py-4">
                <dl className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2">
                  <div>
                    <dt className="text-sm font-medium text-gray-500">
                      Employee Name
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      {attendance.employee?.firstName}{" "}
                      {attendance.employee?.lastName}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-500">
                      Employee ID
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      {attendance.employee?.employeeId || "N/A"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-500">
                      Department
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      {attendance.employee?.department?.name || "N/A"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-500">
                      Position
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      {attendance.employee?.position || "N/A"}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>

            {/* Attendance Details */}
            <div className="bg-white shadow rounded-lg">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-medium text-gray-900 flex items-center">
                  <ClockIcon className="h-5 w-5 mr-2" />
                  Attendance Details
                </h3>
              </div>
              <div className="px-6 py-4">
                <dl className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2">
                  <div>
                    <dt className="text-sm font-medium text-gray-500">Date</dt>
                    <dd className="mt-1 text-sm text-gray-900 flex items-center">
                      <CalendarIcon className="h-4 w-4 mr-1" />
                      {new Date(attendance.date).toLocaleDateString()}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-500">
                      Status
                    </dt>
                    <dd className="mt-1">
                      {getStatusBadge(attendance.status)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-500">
                      Clock In Time
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900 flex items-center">
                      <ClockIcon className="h-4 w-4 mr-1" />
                      {formatTime(attendance.clockIn)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-500">
                      Clock Out Time
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900 flex items-center">
                      <ClockIcon className="h-4 w-4 mr-1" />
                      {formatTime(attendance.clockOut)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-500">
                      Work Hours
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      {calculateWorkHours()}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-500">
                      Break Time
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      {attendance.breakTime || "N/A"}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>

            {/* Additional Information */}
            <div className="bg-white shadow rounded-lg">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-medium text-gray-900 flex items-center">
                  <DocumentTextIcon className="h-5 w-5 mr-2" />
                  Additional Information
                </h3>
              </div>
              <div className="px-6 py-4">
                <dl className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2">
                  <div>
                    <dt className="text-sm font-medium text-gray-500">Notes</dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      {attendance.notes || "No notes available"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-500">
                      Approved By
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      {attendance.approvedBy || "N/A"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-500">
                      Created
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      {attendance.createdAt
                        ? new Date(attendance.createdAt).toLocaleString()
                        : "N/A"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-500">
                      Last Updated
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      {attendance.updatedAt
                        ? new Date(attendance.updatedAt).toLocaleString()
                        : "N/A"}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Attendance Summary */}
            <div className="bg-white shadow rounded-lg p-6">
              <div className="flex flex-col items-center">
                <div className="h-16 w-16 rounded-full bg-blue-100 flex items-center justify-center mb-4">
                  <ClockIcon className="h-8 w-8 text-blue-600" />
                </div>
                <h3 className="text-lg font-medium text-gray-900">
                  {attendance.employee?.firstName}{" "}
                  {attendance.employee?.lastName}
                </h3>
                <p className="text-sm text-gray-500">
                  {new Date(attendance.date).toLocaleDateString()}
                </p>
                <div className="mt-2">{getStatusBadge(attendance.status)}</div>
              </div>
            </div>

            {/* Time Summary */}
            <div className="bg-white shadow rounded-lg">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-medium text-gray-900">
                  Time Summary
                </h3>
              </div>
              <div className="px-6 py-4 space-y-4">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-500">Clock In</span>
                  <span className="text-sm font-medium text-gray-900">
                    {formatTime(attendance.clockIn)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-500">Clock Out</span>
                  <span className="text-sm font-medium text-gray-900">
                    {formatTime(attendance.clockOut)}
                  </span>
                </div>
                <div className="border-t border-gray-200 pt-2">
                  <div className="flex justify-between">
                    <span className="text-sm font-medium text-gray-700">
                      Total Hours
                    </span>
                    <span className="text-sm font-medium text-gray-900">
                      {calculateWorkHours()}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-white shadow rounded-lg">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-medium text-gray-900">
                  Quick Actions
                </h3>
              </div>
              <div className="px-6 py-4 space-y-3">
                <Link
                  to={`/personnel/employees/${attendance.employeeId}`}
                  className="flex items-center p-3 text-sm text-gray-700 hover:bg-gray-50 rounded-md"
                >
                  <UserIcon className="h-4 w-4 mr-3" />
                  View Employee Profile
                </Link>
                <Link
                  to={`/personnel/attendance?employee=${attendance.employeeId}`}
                  className="flex items-center p-3 text-sm text-gray-700 hover:bg-gray-50 rounded-md"
                >
                  <ClockIcon className="h-4 w-4 mr-3" />
                  View Employee Attendance
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={deleteDialog.show}
        onClose={() => setDeleteDialog({ show: false, attendance: null })}
        onConfirm={handleDelete}
        title="Delete Attendance Record"
        message={`Are you sure you want to delete this attendance record for ${
          deleteDialog.attendance?.employee?.firstName
        } ${deleteDialog.attendance?.employee?.lastName} on ${
          deleteDialog.attendance?.date
            ? new Date(deleteDialog.attendance.date).toLocaleDateString()
            : "this date"
        }? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        confirmButtonClass="bg-red-600 hover:bg-red-700"
      />
    </div>
  );
};

export default AttendanceDetail;
