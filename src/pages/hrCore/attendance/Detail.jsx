import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { 
  ArrowLeftIcon, 
  PencilIcon, 
  TrashIcon,
  ClockIcon, 
  UserIcon,
  CalendarIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  XCircleIcon,
  ClockIcon as ClockSolidIcon
} from '@heroicons/react/24/outline';
import { fetchAttendanceRecord, deleteAttendanceRecord, clearAttendanceError } from '../../../store/slices/hrSlice';
import { Input, TextArea } from "../../../components/shared";
const AttendanceRecordDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  
  const { current: record, loading, error } = useSelector((state) => state.hr.attendance);
  
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  useEffect(() => {
    if (id) {
      dispatch(fetchAttendanceRecord(id));
    }
  }, [dispatch, id]);

  useEffect(() => {
    if (error) {
      toast.error(error);
      dispatch(clearAttendanceError());
    }
  }, [error, dispatch]);

  const handleDelete = async () => {
    try {
      await dispatch(deleteAttendanceRecord(id)).unwrap();
      toast.success('Attendance record deleted successfully!');
      navigate('/hr-core/attendance');
    } catch (error) {
      console.error('Failed to delete attendance record:', error);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'present':
        return 'bg-green-100 text-green-800';
      case 'absent':
        return 'bg-red-100 text-red-800';
      case 'late':
        return 'bg-yellow-100 text-yellow-800';
      case 'half-day':
        return 'bg-orange-100 text-orange-800';
      case 'leave':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'present':
        return <CheckCircleIcon className="h-4 w-4" />;
      case 'absent':
        return <XCircleIcon className="h-4 w-4" />;
      case 'late':
        return <ExclamationTriangleIcon className="h-4 w-4" />;
      case 'half-day':
        return <ClockIcon className="h-4 w-4" />;
      case 'leave':
        return <CalendarIcon className="h-4 w-4" />;
      default:
        return <ClockIcon className="h-4 w-4" />;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!record) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-900">Attendance record not found</h1>
            <p className="text-gray-600 mt-2">The attendance record you're looking for doesn't exist.</p>
            <button
              onClick={() => navigate('/hr-core/attendance')}
              className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
            >
              Back to Attendance
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => navigate('/hr-core/attendance')}
                className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
              >
                <ArrowLeftIcon className="h-6 w-6" />
              </button>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Attendance Record</h1>
                <p className="text-gray-600 mt-1">Employee attendance details</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <button
                onClick={() => navigate(`/hr-core/attendance/${id}/edit`)}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors flex items-center space-x-2"
              >
                <PencilIcon className="h-4 w-4" />
                <span>Edit</span>
              </button>
              <button
                onClick={() => setShowDeleteConfirm(true)}
                className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors flex items-center space-x-2"
              >
                <TrashIcon className="h-4 w-4" />
                <span>Delete</span>
              </button>
            </div>
          </div>
        </div>

        {/* Attendance Information */}
        <div className="bg-white shadow rounded-lg mb-6">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Basic Information</h2>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-500">Employee</label>
                  <div className="mt-1 flex items-center space-x-2">
                    <UserIcon className="h-4 w-4 text-gray-400" />
                    <span className="text-sm text-gray-900">Employee {record.employeeId}</span>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500">Date</label>
                  <div className="mt-1 flex items-center space-x-2">
                    <CalendarIcon className="h-4 w-4 text-gray-400" />
                    <span className="text-sm text-gray-900">
                      {record.date ? new Date(record.date).toLocaleDateString() : 'Not set'}
                    </span>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500">Status</label>
                  <div className="mt-1">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(record.status)}`}>
                      {getStatusIcon(record.status)}
                      <span className="ml-1 capitalize">{record.status}</span>
                    </span>
                  </div>
                </div>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-500">Shift</label>
                  <div className="mt-1 flex items-center space-x-2">
                    <ClockIcon className="h-4 w-4 text-gray-400" />
                    <span className="text-sm text-gray-900">
                      {record.shiftId ? `Shift ${record.shiftId}` : 'Not assigned'}
                    </span>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500">Roster</label>
                  <div className="mt-1 flex items-center space-x-2">
                    <CalendarIcon className="h-4 w-4 text-gray-400" />
                    <span className="text-sm text-gray-900">
                      {record.rosterId ? `Roster ${record.rosterId}` : 'Not assigned'}
                    </span>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500">Record ID</label>
                  <p className="mt-1 text-sm text-gray-900 font-mono">{record.id}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Time Information */}
        <div className="bg-white shadow rounded-lg mb-6">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Time Information</h2>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-500">Clock In Time</label>
                <div className="mt-1 flex items-center space-x-2">
                  <ClockIcon className="h-4 w-4 text-gray-400" />
                  <span className="text-sm text-gray-900">
                    {record.clockInTime || 'Not recorded'}
                  </span>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-500">Clock Out Time</label>
                <div className="mt-1 flex items-center space-x-2">
                  <ClockIcon className="h-4 w-4 text-gray-400" />
                  <span className="text-sm text-gray-900">
                    {record.clockOutTime || 'Not recorded'}
                  </span>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-500">Total Hours</label>
                <div className="mt-1 flex items-center space-x-2">
                  <ClockSolidIcon className="h-4 w-4 text-gray-400" />
                  <span className="text-sm text-gray-900">
                    {record.actualHours ? `${record.actualHours} hours` : 'Not calculated'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Hours Breakdown */}
        <div className="bg-white shadow rounded-lg mb-6">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Hours Breakdown</h2>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-500">Actual Hours</label>
                <p className="mt-1 text-2xl font-bold text-blue-600">
                  {record.actualHours ? `${record.actualHours} hrs` : '0.00 hrs'}
                </p>
                <p className="text-sm text-gray-500">Total working hours</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-500">Overtime Hours</label>
                <p className="mt-1 text-2xl font-bold text-orange-600">
                  {record.overtimeHours ? `${record.overtimeHours} hrs` : '0.00 hrs'}
                </p>
                <p className="text-sm text-gray-500">Extra hours worked</p>
              </div>
            </div>
          </div>
        </div>

        {/* Notes */}
        {record.notes && (
          <div className="bg-white shadow rounded-lg mb-6">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900">Notes</h2>
            </div>
            <div className="p-6">
              <p className="text-sm text-gray-900">{record.notes}</p>
            </div>
          </div>
        )}

        {/* Delete Confirmation Modal */}
        {showDeleteConfirm && (
          <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
            <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
              <div className="mt-3 text-center">
                <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100">
                  <TrashIcon className="h-6 w-6 text-red-600" />
                </div>
                <h3 className="text-lg font-medium text-gray-900 mt-4">Delete Attendance Record</h3>
                <div className="mt-2 px-7">
                  <p className="text-sm text-gray-500">
                    Are you sure you want to delete this attendance record? This action cannot be undone.
                  </p>
                </div>
                <div className="flex justify-center space-x-4 mt-6">
                  <button
                    onClick={() => setShowDeleteConfirm(false)}
                    className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleDelete}
                    className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AttendanceRecordDetail;
