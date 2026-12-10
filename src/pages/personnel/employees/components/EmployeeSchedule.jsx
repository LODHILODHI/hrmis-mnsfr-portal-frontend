import React, { useState, useEffect } from "react";
import { 
  CalendarIcon,
  ClockIcon,
  UserIcon,
  BuildingOfficeIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon
} from "@heroicons/react/24/outline";
import { rostersAPI, shiftsAPI } from "../../../../api/hrCore";
import { Input } from "../../../../components/shared";

const EmployeeSchedule = ({ employeeId }) => {
  const [shifts, setShifts] = useState([]);
  const [rosters, setRosters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

  useEffect(() => {
    if (employeeId) {
      fetchEmployeeSchedule();
    }
  }, [employeeId, selectedDate]);

  const fetchEmployeeSchedule = async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch both shift and roster assignments for the employee
      const [shiftsResponse, rostersResponse] = await Promise.all([
        shiftsAPI.getEmployeeAssignments(employeeId, { date: selectedDate, status: 'active' }),
        rostersAPI.getEmployeeAssignments(employeeId, { date: selectedDate, status: 'active' })
      ]);

      // Extract data from responses
      const shiftsData = shiftsResponse.data?.data?.shifts || [];
      const rostersData = rostersResponse.data?.data?.roster || [];

      setShifts(shiftsData);
      setRosters(rostersData);

    } catch (error) {
      console.error("Error fetching employee schedule:", error);
      setError("Failed to fetch schedule. Please try again.");
      setShifts([]);
      setRosters([]);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const statusClasses = {
      active: "bg-green-100 text-green-800",
      inactive: "bg-red-100 text-red-800",
      pending: "bg-yellow-100 text-yellow-800"
    };
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusClasses[status] || statusClasses.inactive}`}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatTime = (timeString) => {
    if (!timeString) return 'N/A';
    return timeString;
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-md p-4">
        <div className="flex">
          <div className="text-red-400">
            <ExclamationTriangleIcon className="h-5 w-5" />
          </div>
          <div className="ml-3">
            <h3 className="text-sm font-medium text-red-800">Error loading schedule</h3>
            <div className="mt-2 text-sm text-red-700">{error}</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white shadow rounded-lg p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Work Schedule</h2>
            <p className="mt-1 text-sm text-gray-600">
              View your assigned shifts and rosters
            </p>
          </div>
          <div className="flex items-center space-x-4">
            <label className="text-sm font-medium text-gray-700">Date:</label>
            <Input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="block rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
            />
            <button
              onClick={fetchEmployeeSchedule}
              className="px-3 py-2 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              Refresh
            </button>
          </div>
        </div>
      </div>

      {/* Schedule Content */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Shifts */}
        <div className="bg-white shadow rounded-lg">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900 flex items-center">
              <ClockIcon className="h-5 w-5 text-blue-600 mr-2" />
              Shift Assignments ({shifts.length})
            </h3>
          </div>
          <div className="px-6 py-4">
            {shifts.length > 0 ? (
              <div className="space-y-4">
                {shifts.map((assignment) => (
                  <div key={assignment.id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium text-gray-900">{assignment.shift?.name}</h4>
                      {getStatusBadge(assignment.status)}
                    </div>
                    <div className="text-sm text-gray-600 space-y-1">
                      <p><span className="font-medium">Code:</span> {assignment.shift?.code}</p>
                      <p><span className="font-medium">Time:</span> {formatTime(assignment.shift?.startTime)} - {formatTime(assignment.shift?.endTime)}</p>
                      <p><span className="font-medium">Type:</span> {assignment.shift?.type || 'N/A'}</p>
                      <p><span className="font-medium">Period:</span> {formatDate(assignment.startDate)} - {formatDate(assignment.endDate)}</p>
                      {assignment.notes && (
                        <p><span className="font-medium">Notes:</span> {assignment.notes}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center text-gray-500 py-8">
                <ClockIcon className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                <p className="text-sm text-gray-500">No shift assignments found</p>
                <p className="text-xs text-gray-400 mt-1">No shifts assigned for the selected date</p>
              </div>
            )}
          </div>
        </div>

        {/* Rosters */}
        <div className="bg-white shadow rounded-lg">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900 flex items-center">
              <CalendarIcon className="h-5 w-5 text-green-600 mr-2" />
              Roster Assignments ({rosters.length})
            </h3>
          </div>
          <div className="px-6 py-4">
            {rosters.length > 0 ? (
              <div className="space-y-4">
                {rosters.map((assignment) => (
                  <div key={assignment.id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium text-gray-900">{assignment.roster?.name}</h4>
                      {getStatusBadge(assignment.status)}
                    </div>
                    <div className="text-sm text-gray-600 space-y-1">
                      <p><span className="font-medium">Code:</span> {assignment.roster?.code}</p>
                      <p><span className="font-medium">Type:</span> {assignment.roster?.type}</p>
                      <p><span className="font-medium">Period:</span> {formatDate(assignment.startDate)} - {formatDate(assignment.endDate)}</p>
                      {assignment.notes && (
                        <p><span className="font-medium">Notes:</span> {assignment.notes}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center text-gray-500 py-8">
                <CalendarIcon className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                <p className="text-sm text-gray-500">No roster assignments found</p>
                <p className="text-xs text-gray-400 mt-1">No rosters assigned for the selected date</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Summary */}
      <div className="bg-gray-50 rounded-lg p-4">
        <div className="text-sm text-gray-600">
          <p><span className="font-medium">Total Active Assignments:</span> {shifts.length + rosters.length}</p>
          <p><span className="font-medium">Shifts:</span> {shifts.length} | <span className="font-medium">Rosters:</span> {rosters.length}</p>
          <p><span className="font-medium">Selected Date:</span> {formatDate(selectedDate)}</p>
        </div>
      </div>
    </div>
  );
};

export default EmployeeSchedule;
