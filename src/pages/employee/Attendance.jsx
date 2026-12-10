import React, { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { toast } from "react-hot-toast";
import {
  ClockIcon,
  CalendarIcon,
  CheckCircleIcon,
  XCircleIcon,
  ExclamationTriangleIcon,
  UserIcon,
  MapPinIcon,
  DevicePhoneMobileIcon,
} from "@heroicons/react/24/outline";
import {
  fetchEmployeeAttendance,
  markAttendance,
} from "../../store/slices/employeeSlice";
import { employeeAttendanceAPI } from "../../api/hr";
import { Input } from "../../components/shared";

const EmployeeAttendance = () => {
  const dispatch = useDispatch();
  const { attendance } = useSelector((state) => state.employee);
  
  // Ensure attendance.records is always an array
  const attendanceRecords = Array.isArray(attendance?.records) ? attendance.records : [];
  const { user } = useSelector((state) => state.auth);
  
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [attendanceType, setAttendanceType] = useState('check-in');
  const [loading, setLoading] = useState(false);
  const [currentShift, setCurrentShift] = useState(null);
  const [attendanceSummary, setAttendanceSummary] = useState(null);
  const [loadingShift, setLoadingShift] = useState(false);
  const [loadingSummary, setLoadingSummary] = useState(false);
  const [dateRange, setDateRange] = useState({
    startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 30 days ago
    endDate: new Date().toISOString().split('T')[0] // today
  });

  useEffect(() => {
    // Fetch attendance records for the date range
    dispatch(fetchEmployeeAttendance({ 
      startDate: dateRange.startDate, 
      endDate: dateRange.endDate 
    }));
    
    // Fetch current shift and attendance summary
    fetchCurrentShift();
    fetchAttendanceSummary();
  }, [dispatch, dateRange]);

  // Separate effect for marking attendance (only for selected date)
  useEffect(() => {
    // This effect is for refreshing attendance data after marking attendance
    // It only affects the selected date, not the full date range
  }, [selectedDate]);

  const fetchCurrentShift = async () => {
    setLoadingShift(true);
    try {
      const response = await employeeAttendanceAPI.getMyCurrentShift();
      console.log('Current Shift Response:', response); // Debug log
      setCurrentShift(response.data?.data || response.data);
    } catch (error) {
      console.error('Failed to fetch current shift:', error);
    } finally {
      setLoadingShift(false);
    }
  };

  const fetchAttendanceSummary = async () => {
    setLoadingSummary(true);
    try {
      const response = await employeeAttendanceAPI.getMyAttendanceSummary();
      setAttendanceSummary(response.data.data.summary  );
    } catch (error) {
      console.error('Failed to fetch attendance summary:', error);
    } finally {
      setLoadingSummary(false);
    }
  };

  const handleMarkAttendance = async () => {
    if (!attendanceType) {
      toast.error("Please select attendance type");
      return;
    }

    // Check if we already have the attendance type for today
    const todayRecord = attendanceRecords.find(record => 
      record.workDate === selectedDate
    );

    if (attendanceType === 'check-in' && todayRecord?.clockIn) {
      toast.error("You have already checked in for today");
      return;
    }

    if (attendanceType === 'check-out') {
      if (!todayRecord?.clockIn) {
        toast.error("You must check in before checking out");
        return;
      }
      if (todayRecord?.clockOut) {
        toast.error("You have already checked out for today");
        return;
      }
    }

    setLoading(true);
    try {
      const attendanceData = {
        type: attendanceType,  // Send the type directly (check-in, check-out)
        location: "Office",    // TODO: Get actual location
        notes: "",
      };

      await dispatch(markAttendance(attendanceData)).unwrap();
      toast.success(`${attendanceType === 'check-in' ? 'Check-in' : 'Check-out'} successful!`);
      
      // Refresh attendance data for the full date range
      dispatch(fetchEmployeeAttendance({ 
        startDate: dateRange.startDate, 
        endDate: dateRange.endDate 
      }));
    } catch (error) {
      toast.error(error || "Failed to mark attendance");
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'present':
      case 'approved':
        return 'text-green-600 bg-green-100';
      case 'absent':
      case 'rejected':
        return 'text-red-600 bg-red-100';
      case 'late':
        return 'text-orange-600 bg-orange-100';
      case 'early_departure':
        return 'text-purple-600 bg-purple-100';
      case 'half_day':
        return 'text-blue-600 bg-blue-100';
      case 'overtime':
        return 'text-indigo-600 bg-indigo-100';
      case 'leave':
        return 'text-pink-600 bg-pink-100';
      case 'holiday':
        return 'text-cyan-600 bg-cyan-100';
      case 'weekend':
        return 'text-gray-600 bg-gray-100';
      case 'on_break':
        return 'text-yellow-600 bg-yellow-100';
      case 'completed':
        return 'text-green-600 bg-green-100';
      case 'pending':
        return 'text-yellow-600 bg-yellow-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  const getStatusIcon = (status) => {
    switch (status?.toLowerCase()) {
      case 'present':
      case 'approved':
      case 'completed':
        return <CheckCircleIcon className="h-5 w-5 text-green-500" />;
      case 'absent':
      case 'rejected':
        return <XCircleIcon className="h-5 w-5 text-red-500" />;
      case 'late':
        return <ExclamationTriangleIcon className="h-5 w-5 text-orange-500" />;
      case 'early_departure':
        return <ExclamationTriangleIcon className="h-5 w-5 text-purple-500" />;
      case 'half_day':
        return <ClockIcon className="h-5 w-5 text-blue-500" />;
      case 'overtime':
        return <ClockIcon className="h-5 w-5 text-indigo-500" />;
      case 'leave':
        return <UserIcon className="h-5 w-5 text-pink-500" />;
      case 'holiday':
        return <CalendarIcon className="h-5 w-5 text-cyan-500" />;
      case 'weekend':
        return <CalendarIcon className="h-5 w-5 text-gray-500" />;
      case 'on_break':
        return <ClockIcon className="h-5 w-5 text-yellow-500" />;
      case 'pending':
        return <ExclamationTriangleIcon className="h-5 w-5 text-yellow-500" />;
      default:
        return <ClockIcon className="h-5 w-5 text-gray-500" />;
    }
  };

  const formatTime = (timeString) => {
    if (!timeString) return 'N/A';
    return new Date(timeString).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-lg p-6 text-white">
        <h1 className="text-2xl font-bold mb-2">Attendance Management</h1>
        <p className="text-blue-100">
          Track your daily attendance and view your attendance history
        </p>
      </div>

      {/* Current Shift Information */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-lg font-semibold mb-4 flex items-center">
          <ClockIcon className="h-5 w-5 mr-2 text-blue-600" />
          Current Shift Information
        </h2>
        
        {loadingShift ? (
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
            <span className="ml-2 text-gray-500">Loading shift information...</span>
          </div>
        ) : currentShift ? (
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg p-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-blue-50 rounded-lg p-4">
                <div className="flex items-center mb-2">
                  <UserIcon className="h-5 w-5 text-blue-600 mr-2" />
                  <span className="text-sm font-medium text-blue-800">Shift</span>
                </div>
                <div className="text-lg font-semibold text-blue-900">
                  {currentShift.shift?.name || 'No Shift'}
                </div>
                <div className="text-sm text-blue-600">
                  {currentShift.shift?.code || ''}
                </div>
                {currentShift.shift?.type && (
                  <div className="text-xs text-blue-500 mt-1">
                    Type: {currentShift.shift.type}
                  </div>
                )}
              </div>
              
              <div className="bg-green-50 rounded-lg p-4">
                <div className="flex items-center mb-2">
                  <ClockIcon className="h-5 w-5 text-green-600 mr-2" />
                  <span className="text-sm font-medium text-green-800">Schedule</span>
                </div>
                <div className="text-sm text-green-900">
                  <div>Start: {currentShift.shift?.startTime || 'N/A'}</div>
                  <div>End: {currentShift.shift?.endTime || 'N/A'}</div>
                </div>
                {currentShift.shift?.startTime && currentShift.shift?.endTime && (
                  <div className="text-xs text-green-600 mt-2">
                    Duration: {(() => {
                      const start = currentShift.shift.startTime;
                      const end = currentShift.shift.endTime;
                      if (start && end) {
                        const startHour = parseInt(start.split(':')[0]);
                        const endHour = parseInt(end.split(':')[0]);
                        return Math.abs(endHour - startHour) + ' hours';
                      }
                      return '';
                    })()}
                  </div>
                )}
              </div>
              
              <div className="bg-purple-50 rounded-lg p-4">
                <div className="flex items-center mb-2">
                  <CalendarIcon className="h-5 w-5 text-purple-600 mr-2" />
                  <span className="text-sm font-medium text-purple-800">Roster</span>
                </div>
                <div className="text-sm text-purple-900">
                  <div className="font-medium">{currentShift.roster?.name || 'No Roster'}</div>
                  <div className="text-xs text-purple-600">
                    {currentShift.roster?.type || ''} • {currentShift.roster?.status || ''}
                  </div>
                </div>
                {currentShift.roster?.description && (
                  <div className="text-xs text-purple-600 mt-1">
                    {currentShift.roster.description}
                  </div>
                )}
              </div>
            </div>
            
            {/* Shift Details */}
            {currentShift.shift && (
              <div className="mt-4 p-4 bg-white rounded-lg border border-blue-200">
                <h4 className="text-sm font-medium text-blue-800 mb-2">Shift Details</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600">Location: </span>
                    <span className="font-medium">{currentShift.shift.location || 'Main Office'}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Status: </span>
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                      currentShift.shift.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                    }`}>
                      {currentShift.shift.status || 'Unknown'}
                    </span>
                  </div>
                  {currentShift.shift.description && (
                    <div className="md:col-span-2">
                      <span className="text-gray-600">Description: </span>
                      <span className="font-medium">{currentShift.shift.description}</span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500">
            <ClockIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-lg font-medium text-gray-900 mb-2">No Active Shift</p>
            <p className="text-sm">You don't have an assigned shift for today</p>
          </div>
        )}
      </div>

      {/* Intelligent Attendance Rules */}
      <div className="bg-gradient-to-r from-green-50 to-blue-50 border border-green-200 rounded-lg p-4">
        <h3 className="text-sm font-semibold text-green-800 mb-2 flex items-center">
          <ClockIcon className="h-4 w-4 mr-2" />
          Intelligent Attendance System
        </h3>
        <div className="text-xs text-green-700 space-y-1">
          <div>• <strong>Late Detection:</strong> Automatically marked as "late" if check-in is after shift start time</div>
          <div>• <strong>Auto Absence:</strong> Marked as "absent" if no check-in by shift end time</div>
          <div>• <strong>Auto Check-out:</strong> Automatically checked out at shift end time if no manual check-out</div>
          <div>• <strong>Grace Time:</strong> {currentShift?.graceTime || 0} minutes grace period for late arrivals</div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-lg font-semibold mb-4">Mark Attendance</h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Date
            </label>
            <Input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Type
            </label>
            <select
              value={attendanceType}
              onChange={(e) => setAttendanceType(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="check-in">Check In</option>
              <option value="check-out">Check Out</option>
            </select>
          </div>

          <div className="flex items-end">
            <button
              onClick={handleMarkAttendance}
              disabled={loading || (() => {
                const todayRecord = attendanceRecords.find(record => 
                  record.workDate === selectedDate
                );
                if (attendanceType === 'check-in') {
                  return todayRecord?.clockIn;
                }
                if (attendanceType === 'check-out') {
                  return !todayRecord?.clockIn || todayRecord?.clockOut;
                }
                return false;
              })()}
              className="w-full bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
            >
              {loading ? (
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
              ) : (
                <>
                  <ClockIcon className="h-5 w-5 mr-2" />
                  {attendanceType === 'check-in' ? 'Check In' : 'Check Out'}
                </>
              )}
            </button>
          </div>

          <div className="flex items-end">
            <div className="w-full text-center">
              <div className="text-2xl font-bold text-gray-900">
                {formatTime(new Date())}
              </div>
              <div className="text-sm text-gray-500">
                Current Time
              </div>
              {/* Attendance Status for Selected Date */}
              {(() => {
                const todayRecord = attendanceRecords.find(record => 
                  record.workDate === selectedDate
                );
                if (todayRecord) {
                  const statusText = todayRecord.status || (todayRecord.clockIn && todayRecord.clockOut 
                    ? 'present' 
                    : todayRecord.clockIn 
                    ? 'Checked In' 
                    : 'Not Started');
                  
                  return (
                    <div className="mt-2">
                      <div className={`text-xs px-2 py-1 rounded-full ${getStatusColor(todayRecord.status)}`}>
                        {statusText}
                      </div>
                      {todayRecord.status === 'late' && (
                        <div className="text-xs text-orange-600 mt-1">
                          ⚠️ Late arrival detected
                        </div>
                      )}
                      {todayRecord.notes && todayRecord.notes.includes('Auto check-out') && (
                        <div className="text-xs text-blue-600 mt-1">
                          🤖 Auto check-out applied
                        </div>
                      )}
                      {todayRecord.notes && todayRecord.notes.includes('Automatically marked absent') && (
                        <div className="text-xs text-red-600 mt-1">
                          ❌ Auto marked absent
                        </div>
                      )}
                    </div>
                  );
                }
                return null;
              })()}
            </div>
          </div>
        </div>
      </div>

      {/* Attendance Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg shadow p-6 text-center">
          <div className="text-3xl font-bold text-green-600">
            {loadingSummary ? (
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600 mx-auto"></div>
            ) : (
              attendanceSummary?.presentDays || attendance.stats?.presentDays || 0
            )}
          </div>
          <div className="text-sm text-gray-500">Present Days</div>
        </div>
        
        <div className="bg-white rounded-lg shadow p-6 text-center">
          <div className="text-3xl font-bold text-red-600">
            {loadingSummary ? (
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-600 mx-auto"></div>
            ) : (
              attendanceSummary?.absentDays || attendance.stats?.absentDays || 0
            )}
          </div>
          <div className="text-sm text-gray-500">Absent Days</div>
        </div>
        
        <div className="bg-white rounded-lg shadow p-6 text-center">
          <div className="text-3xl font-bold text-blue-600">
            {loadingSummary ? (
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
            ) : (
              attendanceSummary?.totalWorkingHours || attendance.stats?.totalWorkingHours || 0
            )}
          </div>
          <div className="text-sm text-gray-500">Total Hours</div>
        </div>
        
        <div className="bg-white rounded-lg shadow p-6 text-center">
          <div className="text-3xl font-bold text-purple-600">
            {loadingSummary ? (
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600 mx-auto"></div>
            ) : (
              attendanceSummary?.totalOvertimeHours || attendance.stats?.totalOvertimeHours || 0
            )}
          </div>
          <div className="text-sm text-gray-500">Overtime Hours</div>
        </div>
      </div>

      {/* Attendance Records */}
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <h2 className="text-lg font-semibold">Attendance Records</h2>
            
            {/* Date Range Filter */}
            <div className="flex flex-col sm:flex-row gap-2">
              <div className="flex items-center gap-2">
                <label className="text-sm font-medium text-gray-700">From:</label>
                <Input
                  type="date"
                  value={dateRange.startDate}
                  onChange={(e) => setDateRange(prev => ({ ...prev, startDate: e.target.value }))}
                  className="px-3 py-1 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                />
              </div>
              <div className="flex items-center gap-2">
                <label className="text-sm font-medium text-gray-700">To:</label>
                <Input
                  type="date"
                  value={dateRange.endDate}
                  onChange={(e) => setDateRange(prev => ({ ...prev, endDate: e.target.value }))}
                  className="px-3 py-1 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                />
              </div>
              <div className="flex gap-1">
                <button
                  onClick={() => setDateRange({
                    startDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                    endDate: new Date().toISOString().split('T')[0]
                  })}
                  className="px-2 py-1 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 text-xs"
                >
                  7D
                </button>
                <button
                  onClick={() => setDateRange({
                    startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                    endDate: new Date().toISOString().split('T')[0]
                  })}
                  className="px-2 py-1 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 text-xs"
                >
                  30D
                </button>
                <button
                  onClick={() => setDateRange({
                    startDate: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                    endDate: new Date().toISOString().split('T')[0]
                  })}
                  className="px-2 py-1 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 text-xs"
                >
                  90D
                </button>
              </div>
            </div>
          </div>
        </div>
        
        {attendance.loading ? (
          <div className="p-6 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-2 text-gray-500">Loading attendance records...</p>
          </div>
        ) : attendance.error ? (
          <div className="p-6 text-center text-red-500">
            <p>Error loading attendance records: {attendance.error}</p>
          </div>
        ) : attendanceRecords.length === 0 ? (
          <div className="p-6 text-center text-gray-500">
            <p>No attendance records found for the selected date range</p>
            <p className="text-sm mt-1">
              {dateRange.startDate} to {dateRange.endDate}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Check In
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Check Out
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Total Hours
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Notes
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {attendanceRecords.map((record) => (
                  <tr key={record.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatDate(record.workDate)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatTime(record.clockIn)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatTime(record.clockOut)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {record.totalHours || 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(record.status)}`}>
                        {getStatusIcon(record.status)}
                        <span className="ml-1">
                          {record.status ? 
                            record.status.charAt(0).toUpperCase() + record.status.slice(1).replace('_', ' ') 
                            : 'Unknown'
                          }
                        </span>
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">
                      {record.notes || '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default EmployeeAttendance;
