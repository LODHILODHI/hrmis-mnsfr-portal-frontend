import React, { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { toast } from "react-hot-toast";
import {
  ArrowLeftIcon,
  ClockIcon,
  UserIcon,
  CalendarIcon,
  DocumentTextIcon,
} from "@heroicons/react/24/outline";
import { attendanceAPI } from "../../../api/attendance";
import { employeeAPI } from "../../../api/employees";
import { LoadingSpinner, Input, TextArea } from "../../../components/shared";

const AttendanceForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const isEditMode = Boolean(id);

  const [loading, setLoading] = useState(false);
  const [employees, setEmployees] = useState([]);
  const [formData, setFormData] = useState({
    employeeId: "",
    workDate: "",
    clockIn: "",
    clockOut: "",
    breakStart: "",
    breakEnd: "",
    status: "present",
    location: "",
    device: "",
    ipAddress: "",
    notes: "",
    isManual: true,
  });

  useEffect(() => {
    fetchEmployees();
    if (isEditMode) {
      fetchAttendance();
    } else {
      // Set default date to today for new records
      setFormData((prev) => ({
        ...prev,
        workDate: new Date().toISOString().split("T")[0],
      }));
    }
  }, [id]);

  const fetchEmployees = async () => {
    try {
      const response = await employeeAPI.getAllEmployees();
      setEmployees(
        response.data?.data?.employees || response.data?.employees || []
      );
    } catch (error) {
      console.error("Error fetching employees:", error);
    }
  };

  const fetchAttendance = async () => {
    try {
      setLoading(true);
      const response = await attendanceAPI.getAttendance(id);
      const attendance = response.data?.attendance || response.data;

      setFormData({
        employeeId: attendance.employeeId || "",
        workDate: attendance.workDate ? attendance.workDate.split("T")[0] : "",
        clockIn: attendance.clockIn
          ? attendance.clockIn.split("T")[1].substring(0, 5)
          : "",
        clockOut: attendance.clockOut
          ? attendance.clockOut.split("T")[1].substring(0, 5)
          : "",
        breakStart: attendance.breakStart
          ? attendance.breakStart.split("T")[1].substring(0, 5)
          : "",
        breakEnd: attendance.breakEnd
          ? attendance.breakEnd.split("T")[1].substring(0, 5)
          : "",
        status: attendance.status || "present",
        location: attendance.location || "",
        device: attendance.device || "",
        ipAddress: attendance.ipAddress || "",
        notes: attendance.notes || "",
        isManual: attendance.isManual || true,
      });
    } catch (error) {
      toast.error("Failed to fetch attendance details");
      console.error("Error fetching attendance:", error);
      navigate("/personnel/attendance");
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
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);

      const submitData = {
        employeeId: parseInt(formData.employeeId),
        workDate: formData.workDate,
        // Convert time strings to full datetime
        clockIn: formData.clockIn
          ? `${formData.workDate}T${formData.clockIn}:00`
          : null,
        clockOut: formData.clockOut
          ? `${formData.workDate}T${formData.clockOut}:00`
          : null,
        breakStart: formData.breakStart
          ? `${formData.workDate}T${formData.breakStart}:00`
          : null,
        breakEnd: formData.breakEnd
          ? `${formData.workDate}T${formData.breakEnd}:00`
          : null,
        status: formData.status,
        location: formData.location || null,
        device: formData.device || null,
        ipAddress: formData.ipAddress || null,
        notes: formData.notes || null,
        isManual: true,
      };

      if (isEditMode) {
        await attendanceAPI.updateAttendance(id, submitData);
        toast.success("Attendance record updated successfully");
      } else {
        await attendanceAPI.createAttendance(submitData);
        toast.success("Attendance record created successfully");
      }

      navigate("/personnel/attendance");
    } catch (error) {
      const message = isEditMode
        ? "Failed to update attendance record"
        : "Failed to create attendance record";
      toast.error(message);
      console.error("Error saving attendance:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading && isEditMode) {
    return (
      <div className="flex justify-center items-center py-12">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center">
            <Link
              to="/personnel/attendance"
              className="mr-4 p-2 text-gray-400 hover:text-gray-600"
            >
              <ArrowLeftIcon className="h-5 w-5" />
            </Link>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                {isEditMode
                  ? "Edit Attendance Record"
                  : "Add New Attendance Record"}
              </h1>
              <p className="mt-2 text-gray-600">
                {isEditMode
                  ? "Update attendance information"
                  : "Create a new attendance record"}
              </p>
            </div>
          </div>
        </div>

        {/* Form */}
        <div className="bg-white shadow rounded-lg">
          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Employee Information */}
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900 flex items-center">
                <UserIcon className="h-5 w-5 mr-2" />
                Employee Information
              </h3>
            </div>
            <div className="px-6 py-4">
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Employee *
                  </label>
                  <select
                    name="employeeId"
                    value={formData.employeeId}
                    onChange={handleInputChange}
                    required
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="">Select Employee</option>
                    {employees.map((employee) => (
                      <option key={employee.id} value={employee.id}>
                        {employee.firstName} {employee.lastName} -{" "}
                        {employee.position}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Date *
                  </label>
                  <Input
                    type="date"
                    name="workDate"
                    value={formData.workDate}
                    onChange={handleInputChange}
                    required
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              </div>
            </div>

            {/* Time Information */}
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900 flex items-center">
                <ClockIcon className="h-5 w-5 mr-2" />
                Time Information
              </h3>
            </div>
            <div className="px-6 py-4">
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Clock In Time
                  </label>
                  <Input
                    type="time"
                    name="clockIn"
                    value={formData.clockIn}
                    onChange={handleInputChange}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Clock Out Time
                  </label>
                  <Input
                    type="time"
                    name="clockOut"
                    value={formData.clockOut}
                    onChange={handleInputChange}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Status *
                  </label>
                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleInputChange}
                    required
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="present">Present</option>
                    <option value="absent">Absent</option>
                    <option value="late">Late</option>
                    <option value="early_departure">Early Departure</option>
                    <option value="half_day">Half Day</option>
                    <option value="overtime">Overtime</option>
                    <option value="leave">Leave</option>
                    <option value="holiday">Holiday</option>
                    <option value="weekend">Weekend</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Break Start Time
                  </label>
                  <Input
                    type="time"
                    name="breakStart"
                    value={formData.breakStart}
                    onChange={handleInputChange}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Break End Time
                  </label>
                  <Input
                    type="time"
                    name="breakEnd"
                    value={formData.breakEnd}
                    onChange={handleInputChange}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Location
                  </label>
                  <Input
                    type="text"
                    name="location"
                    value={formData.location}
                    onChange={handleInputChange}
                    placeholder="e.g., Office, Remote, Field"
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Device
                  </label>
                  <Input
                    type="text"
                    name="device"
                    value={formData.device}
                    onChange={handleInputChange}
                    placeholder="e.g., Desktop, Mobile, Tablet"
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    IP Address
                  </label>
                  <Input
                    type="text"
                    name="ipAddress"
                    value={formData.ipAddress}
                    onChange={handleInputChange}
                    placeholder="e.g., 192.168.1.1"
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              </div>
            </div>

            {/* Additional Information */}
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900 flex items-center">
                <DocumentTextIcon className="h-5 w-5 mr-2" />
                Additional Information
              </h3>
            </div>
            <div className="px-6 py-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Notes
                </label>
                <TextArea
                  name="notes"
                  value={formData.notes}
                  onChange={handleInputChange}
                  rows={4}
                  className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Any additional notes about the attendance..."
                />
              </div>
            </div>

            {/* Form Actions */}
            <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 rounded-b-lg">
              <div className="flex justify-end space-x-3">
                <Link
                  to="/personnel/attendance"
                  className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  Cancel
                </Link>
                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <LoadingSpinner size="sm" />
                  ) : isEditMode ? (
                    "Update Attendance"
                  ) : (
                    "Create Attendance"
                  )}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AttendanceForm;
