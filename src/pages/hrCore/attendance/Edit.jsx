import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { 
  ArrowLeftIcon, 
  ClockIcon, 
  UserIcon,
  CalendarIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline';
import { updateAttendanceRecord, fetchAttendanceRecord, clearAttendanceError } from '../../../store/slices/hrSlice';
import { Input, TextArea } from "../../../components/shared";
const AttendanceRecordEdit = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  
  const { current: record, loading, error } = useSelector((state) => state.hr.attendance);
  
  const [formData, setFormData] = useState({
    employeeId: '',
    shiftId: '',
    rosterId: '',
    date: '',
    clockInTime: '',
    clockOutTime: '',
    actualHours: '',
    overtimeHours: '',
    status: 'present',
    notes: ''
  });

  const [employees] = useState([
    { id: 1, name: 'John Doe', employeeId: 'EMP001' },
    { id: 2, name: 'Jane Smith', employeeId: 'EMP002' },
    { id: 3, name: 'Bob Johnson', employeeId: 'EMP003' }
  ]);

  const [shifts] = useState([
    { id: 1, name: 'Morning Shift', startTime: '08:00', endTime: '16:00' },
    { id: 2, name: 'Evening Shift', startTime: '16:00', endTime: '00:00' },
    { id: 3, name: 'Night Shift', startTime: '00:00', endTime: '08:00' },
    { id: 4, name: 'Fire Department Shift', startTime: '06:00', endTime: '00:00' }
  ]);

  const [rosters] = useState([
    { id: 1, name: 'Daily Roster', code: 'ROST-001' },
    { id: 2, name: 'Weekly Roster', code: 'ROST-002' },
    { id: 3, name: 'Monthly Roster', code: 'ROST-003' }
  ]);

  useEffect(() => {
    if (id) {
      dispatch(fetchAttendanceRecord(id));
    }
  }, [dispatch, id]);

  useEffect(() => {
    if (record) {
      setFormData({
        employeeId: record.employeeId || '',
        shiftId: record.shiftId || '',
        rosterId: record.rosterId || '',
        date: record.date ? new Date(record.date).toISOString().split('T')[0] : '',
        clockInTime: record.clockInTime || '',
        clockOutTime: record.clockOutTime || '',
        actualHours: record.actualHours || '',
        overtimeHours: record.overtimeHours || '',
        status: record.status || 'present',
        notes: record.notes || ''
      });
    }
  }, [record]);

  useEffect(() => {
    if (error) {
      toast.error(error);
      dispatch(clearAttendanceError());
    }
  }, [error, dispatch]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const calculateActualHours = () => {
    if (formData.clockInTime && formData.clockOutTime) {
      const clockIn = new Date(`2000-01-01T${formData.clockInTime}`);
      const clockOut = new Date(`2000-01-01T${formData.clockOutTime}`);
      
      if (clockOut < clockIn) {
        // Handle overnight shifts
        clockOut.setDate(clockOut.getDate() + 1);
      }
      
      const diffMs = clockOut - clockIn;
      const diffHours = diffMs / (1000 * 60 * 60);
      
      setFormData(prev => ({
        ...prev,
        actualHours: diffHours.toFixed(2)
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      await dispatch(updateAttendanceRecord({ id, data: formData })).unwrap();
      toast.success('Attendance record updated successfully!');
      navigate(`/hr-core/attendance/${id}`);
    } catch (error) {
      console.error('Failed to update attendance record:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => navigate(`/hr-core/attendance/${id}`)}
              className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
            >
              <ArrowLeftIcon className="h-6 w-6" />
            </button>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Edit Attendance Record</h1>
              <p className="text-gray-600 mt-1">Update employee attendance and working hours</p>
            </div>
          </div>
        </div>

        {/* Form */}
        <div className="bg-white shadow rounded-lg">
          <form onSubmit={handleSubmit} className="p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Employee */}
              <div>
                <label htmlFor="employeeId" className="block text-sm font-medium text-gray-700 mb-2">
                  Employee *
                </label>
                <select
                  id="employeeId"
                  name="employeeId"
                  value={formData.employeeId}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">Select Employee</option>
                  {employees.map(emp => (
                    <option key={emp.id} value={emp.id}>
                      {emp.name} ({emp.employeeId})
                    </option>
                  ))}
                </select>
              </div>

              {/* Date */}
              <div>
                <label htmlFor="date" className="block text-sm font-medium text-gray-700 mb-2">
                  Date *
                </label>
                <Input
                  type="date"
                  id="date"
                  name="date"
                  value={formData.date}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              {/* Shift */}
              <div>
                <label htmlFor="shiftId" className="block text-sm font-medium text-gray-700 mb-2">
                  Shift
                </label>
                <select
                  id="shiftId"
                  name="shiftId"
                  value={formData.shiftId}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">Select Shift</option>
                  {shifts.map(shift => (
                    <option key={shift.id} value={shift.id}>
                      {shift.name} ({shift.startTime} - {shift.endTime})
                    </option>
                  ))}
                </select>
              </div>

              {/* Roster */}
              <div>
                <label htmlFor="rosterId" className="block text-sm font-medium text-gray-700 mb-2">
                  Roster
                </label>
                <select
                  id="rosterId"
                  name="rosterId"
                  value={formData.rosterId}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">Select Roster</option>
                  {rosters.map(roster => (
                    <option key={roster.id} value={roster.id}>
                      {roster.name} ({roster.code})
                    </option>
                  ))}
                </select>
              </div>

              {/* Clock In Time */}
              <div>
                <label htmlFor="clockInTime" className="block text-sm font-medium text-gray-700 mb-2">
                  Clock In Time *
                </label>
                <Input
                  type="time"
                  id="clockInTime"
                  name="clockInTime"
                  value={formData.clockInTime}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              {/* Clock Out Time */}
              <div>
                <label htmlFor="clockOutTime" className="block text-sm font-medium text-gray-700 mb-2">
                  Clock Out Time
                </label>
                <Input
                  type="time"
                  id="clockOutTime"
                  name="clockOutTime"
                  value={formData.clockOutTime}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              {/* Status */}
              <div>
                <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-2">
                  Status *
                </label>
                <select
                  id="status"
                  name="status"
                  value={formData.status}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="present">Present</option>
                  <option value="absent">Absent</option>
                  <option value="late">Late</option>
                  <option value="half-day">Half Day</option>
                  <option value="leave">On Leave</option>
                </select>
              </div>
            </div>

            {/* Hours Calculation */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Actual Hours */}
              <div>
                <label htmlFor="actualHours" className="block text-sm font-medium text-gray-700 mb-2">
                  Actual Hours
                </label>
                <div className="flex space-x-2">
                  <Input
                    type="number"
                    id="actualHours"
                    name="actualHours"
                    value={formData.actualHours}
                    onChange={handleInputChange}
                    step="0.25"
                    min="0"
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="0.00"
                  />
                  <button
                    type="button"
                    onClick={calculateActualHours}
                    className="px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 transition-colors"
                  >
                    Calculate
                  </button>
                </div>
              </div>

              {/* Overtime Hours */}
              <div>
                <label htmlFor="overtimeHours" className="block text-sm font-medium text-gray-700 mb-2">
                  Overtime Hours
                </label>
                <Input
                  type="number"
                  id="overtimeHours"
                  name="overtimeHours"
                  value={formData.overtimeHours}
                  onChange={handleInputChange}
                  step="0.25"
                  min="0"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="0.00"
                />
              </div>
            </div>

            {/* Notes */}
            <div>
              <label htmlFor="notes" className="block text-sm font-medium text-gray-700 mb-2">
                Notes
              </label>
              <TextArea
                id="notes"
                name="notes"
                value={formData.notes}
                onChange={handleInputChange}
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Enter any additional notes or comments"
              />
            </div>

            {/* Action Buttons */}
            <div className="flex justify-end space-x-4 pt-6 border-t border-gray-200">
              <button
                type="button"
                onClick={() => navigate(`/hr-core/attendance/${id}`)}
                className="px-6 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors disabled:opacity-50"
              >
                {loading ? 'Updating...' : 'Update Record'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AttendanceRecordEdit;
