import React, { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { ClockIcon, CalendarIcon, MapPinIcon, UserIcon } from "@heroicons/react/24/outline";
import { employeeAttendanceAPI } from "../../api/hr";
import { Input } from "../../components/shared";
const EmployeeShifts = () => {
  const { user } = useSelector((state) => state.auth);
  const [currentShift, setCurrentShift] = useState(null);
  const [upcomingShifts, setUpcomingShifts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchShiftData();
  }, []);

  const fetchShiftData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch current shift
      const currentShiftResponse = await employeeAttendanceAPI.getMyCurrentShift();
      console.log('Current Shift Response:', currentShiftResponse); // Debug log
      const shiftData = currentShiftResponse.data?.data || currentShiftResponse.data;
      setCurrentShift(shiftData);

      // Fetch upcoming shifts (we'll need to implement this API)
      // For now, we'll show the current shift as upcoming if it exists
      if (shiftData) {
        setUpcomingShifts([shiftData]);
      } else {
        setUpcomingShifts([]);
      }
    } catch (error) {
      console.error('Failed to fetch shift data:', error);
      setError('Failed to load shift information');
    } finally {
      setLoading(false);
    }
  };

  const getShiftTypeColor = (type) => {
    switch (type) {
      case 'regular': return 'bg-blue-100 text-blue-800';
      case 'overtime': return 'bg-orange-100 text-orange-800';
      case 'night': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getShiftStatusColor = (status) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'upcoming': return 'bg-blue-100 text-blue-800';
      case 'completed': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const formatTime = (timeString) => {
    if (!timeString) return 'N/A';
    return timeString;
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            <span className="ml-3 text-gray-600">Loading shift information...</span>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="text-center py-8">
            <div className="text-red-500 mb-4">
              <ClockIcon className="h-12 w-12 mx-auto" />
            </div>
            <p className="text-lg font-medium text-gray-900 mb-2">Error Loading Shifts</p>
            <p className="text-sm text-gray-500">{error}</p>
            <button 
              onClick={fetchShiftData}
              className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">My Shifts</h1>
            <p className="text-gray-600">View your current and upcoming work schedules</p>
          </div>
          <div className="text-right">
            <div className="text-3xl font-mono font-bold text-blue-600">
              {new Date().toLocaleTimeString()}
            </div>
            <div className="text-gray-600">
              {new Date().toLocaleDateString('en-US', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Current Shift */}
      {currentShift ? (
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Current Shift</h2>
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="p-3 bg-blue-100 rounded-lg">
                  <ClockIcon className="h-8 w-8 text-blue-600" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-900">
                    {currentShift.shift?.name || 'Assigned Shift'}
                  </h3>
                  <p className="text-gray-600">Currently Active</p>
                </div>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-blue-600">
                  {formatTime(currentShift.shift?.startTime)} - {formatTime(currentShift.shift?.endTime)}
                </div>
                <div className="text-sm text-gray-600">Today</div>
              </div>
            </div>
            <div className="mt-4 flex items-center space-x-6">
              <div className="flex items-center space-x-2">
                <MapPinIcon className="h-5 w-5 text-gray-400" />
                <span className="text-gray-700">{currentShift.shift?.location || 'Main Office'}</span>
              </div>
              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getShiftStatusColor('active')}`}>
                Active
              </span>
            </div>
            {currentShift.roster && (
              <div className="mt-4 p-3 bg-purple-50 rounded-lg">
                <div className="flex items-center space-x-2">
                  <CalendarIcon className="h-5 w-5 text-purple-600" />
                  <span className="text-sm font-medium text-purple-800">Roster: {currentShift.roster.name}</span>
                </div>
                <div className="text-xs text-purple-600 mt-1">
                  {currentShift.roster.type} • {currentShift.roster.status}
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow p-6">
          <div className="text-center py-8 text-gray-500">
            <ClockIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-lg font-medium text-gray-900 mb-2">No Active Shift</p>
            <p className="text-sm">You don't have an assigned shift for today</p>
          </div>
        </div>
      )}

      {/* Upcoming Shifts */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Upcoming Shifts</h2>
        {upcomingShifts.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <CalendarIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-lg font-medium text-gray-900 mb-2">No Upcoming Shifts</p>
            <p className="text-sm">Check back later for your upcoming schedule</p>
          </div>
        ) : (
          <div className="space-y-4">
            {upcomingShifts.map((shiftAssignment, index) => (
              <div key={index} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow duration-200">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="p-2 bg-gray-100 rounded-lg">
                      <CalendarIcon className="h-6 w-6 text-gray-600" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">
                        {shiftAssignment.shift?.name || 'Assigned Shift'}
                      </h3>
                      <p className="text-gray-600">
                        {new Date().toLocaleDateString('en-US', { 
                          weekday: 'long', 
                          month: 'long', 
                          day: 'numeric' 
                        })}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-semibold text-gray-900">
                      {formatTime(shiftAssignment.shift?.startTime)} - {formatTime(shiftAssignment.shift?.endTime)}
                    </div>
                    <div className="flex items-center space-x-2 mt-1">
                      <MapPinIcon className="h-5 w-4 text-gray-400" />
                      <span className="text-sm text-gray-600">
                        {shiftAssignment.shift?.location || 'Main Office'}
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-col items-end space-y-2">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getShiftTypeColor('regular')}`}>
                      Regular
                    </span>
                    {shiftAssignment.roster && (
                      <span className="text-xs text-purple-600 bg-purple-50 px-2 py-1 rounded">
                        {shiftAssignment.roster.name}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Shift Summary */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">This Week's Summary</h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="text-center p-4 bg-blue-50 rounded-lg">
            <div className="text-2xl font-bold text-blue-600">
              {currentShift ? 1 : 0}
            </div>
            <div className="text-sm text-blue-600">Active Shifts</div>
          </div>
          <div className="text-center p-4 bg-green-50 rounded-lg">
            <div className="text-2xl font-bold text-green-600">
              {currentShift?.shift ? 
                (() => {
                  const start = currentShift.shift.startTime;
                  const end = currentShift.shift.endTime;
                  if (start && end) {
                    const startHour = parseInt(start.split(':')[0]);
                    const endHour = parseInt(end.split(':')[0]);
                    return Math.abs(endHour - startHour);
                  }
                  return 0;
                })() : 0
              }
            </div>
            <div className="text-sm text-green-600">Hours per Shift</div>
          </div>
          <div className="text-center p-4 bg-orange-50 rounded-lg">
            <div className="text-2xl font-bold text-orange-600">
              {upcomingShifts.length}
            </div>
            <div className="text-sm text-orange-600">Total Assignments</div>
          </div>
          <div className="text-center p-4 bg-purple-50 rounded-lg">
            <div className="text-2xl font-bold text-purple-600">
              {currentShift?.roster ? 1 : 0}
            </div>
            <div className="text-sm text-purple-600">Active Rosters</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmployeeShifts;
