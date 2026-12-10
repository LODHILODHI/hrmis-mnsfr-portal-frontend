import React, { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { toast } from "react-hot-toast";
import {
  CalendarIcon,
  ClockIcon,
  MapPinIcon,
  UserIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
} from "@heroicons/react/24/outline";
import { employeeAttendanceAPI } from "../../api/hr";
import { Input } from "../../components/shared";
const EmployeeShiftRoster = () => {
  const { user } = useSelector((state) => state.auth);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [rosterData, setRosterData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [viewMode, setViewMode] = useState("week"); // week, month

  useEffect(() => {
    fetchShiftRoster();
  }, [currentDate, viewMode]);

  const fetchShiftRoster = async () => {
    try {
      setLoading(true);
      setError(null);

      const year = currentDate.getFullYear();
      const month = currentDate.getMonth() + 1;
      
      // Fetch shift roster data for the current period
      const response = await employeeAttendanceAPI.getMyShiftRoster(year, month);
      console.log('Shift Roster Response:', response);
      
      const shifts = response.data.data?.shifts || [];
      console.log('Raw shifts data:', shifts);
      
      // Convert shifts to roster format for display
      const rosterData = [];
      
      shifts.forEach(shift => {
        // Generate dates for the assignment period
        const startDate = new Date(shift.startDate);
        const endDate = shift.endDate ? new Date(shift.endDate) : new Date();
        
        // Create a roster entry for each day in the assignment period
        const current = new Date(startDate);
        while (current <= endDate) {
          rosterData.push({
            id: `${shift.id}-${current.toISOString().split('T')[0]}`,
            shiftName: shift.name,
            name: shift.name,
            code: shift.code,
            startTime: shift.startTime,
            endTime: shift.endTime,
            type: shift.type,
            status: 'upcoming', // Default status for roster display
            description: shift.description,
            assignmentType: shift.assignmentType,
            startDate: shift.startDate,
            endDate: shift.endDate,
            notes: shift.notes,
            date: current.toISOString().split('T')[0]
          });
          current.setDate(current.getDate() + 1);
        }
      });
      
      console.log('Processed roster data:', rosterData);
      
      setRosterData(rosterData);
    } catch (error) {
      console.error('Failed to fetch shift roster:', error);
      setError('Failed to load shift roster');
      setRosterData([]);
    } finally {
      setLoading(false);
    }
  };

  const getShiftTypeColor = (type) => {
    switch (type) {
      case 'regular': return 'bg-blue-100 text-blue-800';
      case 'overtime': return 'bg-orange-100 text-orange-800';
      case 'night': return 'bg-purple-100 text-purple-800';
      case 'weekend': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getShiftStatusColor = (status) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800';
      case 'in_progress': return 'bg-blue-100 text-blue-800';
      case 'upcoming': return 'bg-yellow-100 text-yellow-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatTime = (timeString) => {
    if (!timeString) return 'N/A';
    return new Date(`2000-01-01T${timeString}`).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  const navigatePeriod = (direction) => {
    const newDate = new Date(currentDate);
    if (viewMode === 'week') {
      newDate.setDate(newDate.getDate() + (direction * 7));
    } else {
      newDate.setMonth(newDate.getMonth() + direction);
    }
    setCurrentDate(newDate);
  };

  const getWeekDates = () => {
    const startOfWeek = new Date(currentDate);
    startOfWeek.setDate(currentDate.getDate() - currentDate.getDay());
    
    const dates = [];
    for (let i = 0; i < 7; i++) {
      const date = new Date(startOfWeek);
      date.setDate(startOfWeek.getDate() + i);
      dates.push(date);
    }
    return dates;
  };

  const getMonthDates = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    
    const dates = [];
    for (let day = 1; day <= lastDay.getDate(); day++) {
      dates.push(new Date(year, month, day));
    }
    return dates;
  };


  const getShiftsForDate = (date) => {
    const dateString = date.toISOString().split('T')[0];
    console.log('Looking for shifts on date:', dateString);
    console.log('Available roster data:', rosterData);
    
    const shiftsForDate = rosterData.filter(shift => {
      console.log('Checking shift date:', shift.date, 'against:', dateString);
      return shift.date === dateString;
    });
    
    console.log('Found shifts for date:', shiftsForDate);
    return shiftsForDate;
  };

  const renderWeekView = () => {
    const weekDates = getWeekDates();
    
    return (
      <div className="grid grid-cols-7 gap-2">
        {weekDates.map((date, index) => {
          const shifts = getShiftsForDate(date);
          const isToday = date.toDateString() === new Date().toDateString();
          
          return (
            <div key={index} className={`border rounded-lg p-3 ${isToday ? 'bg-blue-50 border-blue-200' : 'bg-white border-gray-200'}`}>
              <div className="text-center mb-2">
                <div className="text-sm font-medium text-gray-900">
                  {date.toLocaleDateString('en-US', { weekday: 'short' })}
                </div>
                <div className="text-xs text-gray-500">
                  {date.getDate()}
                </div>
              </div>
              
              <div className="space-y-1">
                {shifts.length > 0 ? (
                  shifts.map((shift, shiftIndex) => (
                    <div key={shiftIndex} className="text-xs p-1 rounded bg-gray-100">
                      <div className="font-medium">{shift.shiftName || 'Shift'}</div>
                      <div className="text-gray-600">
                        {formatTime(shift.startTime)} - {formatTime(shift.endTime)}
                      </div>
                      <div className={`inline-block px-1 py-0.5 rounded text-xs ${getShiftStatusColor(shift.status)}`}>
                        {shift.status}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-xs text-gray-400 text-center py-2">
                    No shifts
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  const renderMonthView = () => {
    const monthDates = getMonthDates();
    const firstDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
    const startingDayOfWeek = firstDayOfMonth.getDay();
    
    return (
      <div className="grid grid-cols-7 gap-1">
        {/* Day headers */}
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
          <div key={day} className="p-2 text-center text-sm font-medium text-gray-500 bg-gray-50">
            {day}
          </div>
        ))}
        
        {/* Empty cells for days before the first day of the month */}
        {Array.from({ length: startingDayOfWeek }).map((_, index) => (
          <div key={`empty-${index}`} className="h-20 border border-gray-200"></div>
        ))}
        
        {/* Days of the month */}
        {monthDates.map((date, index) => {
          const shifts = getShiftsForDate(date);
          const isToday = date.toDateString() === new Date().toDateString();
          
          return (
            <div key={index} className={`h-20 border border-gray-200 p-1 ${isToday ? 'bg-blue-50' : 'bg-white'}`}>
              <div className="flex justify-between items-start mb-1">
                <span className="text-sm font-medium">{date.getDate()}</span>
                {isToday && <div className="w-2 h-2 bg-blue-500 rounded-full"></div>}
              </div>
              
              <div className="space-y-0.5">
                {shifts.slice(0, 2).map((shift, shiftIndex) => (
                  <div key={shiftIndex} className="text-xs p-1 rounded bg-gray-100 truncate">
                    <div className="font-medium truncate">{shift.shiftName || 'Shift'}</div>
                    <div className="text-gray-600 truncate">
                      {formatTime(shift.startTime)} - {formatTime(shift.endTime)}
                    </div>
                  </div>
                ))}
                {shifts.length > 2 && (
                  <div className="text-xs text-gray-500 text-center">
                    +{shifts.length - 2} more
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <ExclamationTriangleIcon className="mx-auto h-12 w-12 text-red-400" />
        <h3 className="mt-2 text-sm font-medium text-gray-900">Error loading shift roster</h3>
        <p className="mt-1 text-sm text-gray-500">{error}</p>
        <button
          onClick={fetchShiftRoster}
          className="mt-4 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-blue-600 bg-blue-100 hover:bg-blue-200"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-lg p-6 text-white">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-2xl font-bold mb-2">My Shift Roster</h1>
            <p className="text-blue-100">
              View your work shift assignments and schedule
            </p>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center space-x-4">
            <div className="flex rounded-md shadow-sm">
              <button
                onClick={() => setViewMode('week')}
                className={`px-3 py-2 text-sm font-medium rounded-l-md ${
                  viewMode === 'week' 
                    ? 'bg-blue-600 text-white' 
                    : 'bg-white text-gray-700 border border-gray-300'
                }`}
              >
                Week View
              </button>
              <button
                onClick={() => setViewMode('month')}
                className={`px-3 py-2 text-sm font-medium rounded-r-md ${
                  viewMode === 'month' 
                    ? 'bg-blue-600 text-white' 
                    : 'bg-white text-gray-700 border border-gray-300'
                }`}
              >
                Month View
              </button>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <button
              onClick={() => navigatePeriod(-1)}
              className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg"
            >
              <ArrowLeftIcon className="h-5 w-5" />
            </button>
            <h2 className="text-lg font-semibold text-gray-900 min-w-[200px] text-center">
              {viewMode === 'week' 
                ? currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
                : currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
              }
            </h2>
            <button
              onClick={() => navigatePeriod(1)}
              className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg"
            >
              <ArrowRightIcon className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Roster Display */}
        <div className="border rounded-lg overflow-hidden">
          {viewMode === 'week' ? renderWeekView() : renderMonthView()}
        </div>
      </div>

      {/* Shift Details */}
      {rosterData.length > 0 && (
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold">Upcoming Shifts</h3>
          </div>
          <div className="divide-y divide-gray-200">
            {rosterData.slice(0, 5).map((shift, index) => (
              <div key={index} className="p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="flex-shrink-0">
                      <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                        <ClockIcon className="h-5 w-5 text-blue-600" />
                      </div>
                    </div>
                    <div>
                      <h4 className="text-sm font-medium text-gray-900">
                        {shift.shiftName || 'Work Shift'}
                      </h4>
                      <p className="text-sm text-gray-500">
                        {formatDate(shift.date || shift.startDate)} • {formatTime(shift.startTime)} - {formatTime(shift.endTime)}
                      </p>
                      {shift.location && (
                        <p className="text-sm text-gray-500 flex items-center">
                          <MapPinIcon className="h-4 w-4 mr-1" />
                          {shift.location}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getShiftTypeColor(shift.type)}`}>
                      {shift.type || 'regular'}
                    </span>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getShiftStatusColor(shift.status)}`}>
                      {shift.status}
                    </span>
                  </div>
                </div>
                {shift.notes && (
                  <div className="mt-3 p-3 bg-gray-50 rounded-md">
                    <p className="text-sm text-gray-700">{shift.notes}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {rosterData.length === 0 && (
        <div className="text-center py-12">
          <CalendarIcon className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">No shift assignments</h3>
          <p className="mt-1 text-sm text-gray-500">
            Your shift roster will appear here when assignments are made.
          </p>
        </div>
      )}
    </div>
  );
};

export default EmployeeShiftRoster;
