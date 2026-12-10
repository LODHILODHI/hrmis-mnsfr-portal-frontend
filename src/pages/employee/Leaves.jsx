import React, { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { toast } from "react-hot-toast";
import {
  CalendarIcon,
  ClockIcon,
  CheckCircleIcon,
  XCircleIcon,
  ExclamationTriangleIcon,
  PlusIcon,
} from "@heroicons/react/24/outline";
import {
  fetchEmployeeLeaves,
  fetchLeaveTypes,
  requestLeave,
  fetchLeaveBalance,
} from "../../store/slices/employeeSlice";
import { Input, TextArea } from "../../components/shared";
const EmployeeLeaves = () => {
  const dispatch = useDispatch();
  const { leaves } = useSelector((state) => state.employee);
  const { user } = useSelector((state) => state.auth);
  
  const [showRequestForm, setShowRequestForm] = useState(false);
  const [selectedLeaveType, setSelectedLeaveType] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [lastUpdated, setLastUpdated] = useState(null);

  // Define calculateDays function first
  const calculateDays = (start, end) => {
    if (!start || !end) return 0;
    const startDate = new Date(start);
    const endDate = new Date(end);
    const diffTime = Math.abs(endDate - startDate);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays + 1; // Include both start and end dates
  };

  useEffect(() => {
    // Dispatch all actions
    const fetchData = async () => {
      try {
        await dispatch(fetchEmployeeLeaves()).unwrap();
        await dispatch(fetchLeaveTypes()).unwrap();
        await dispatch(fetchLeaveBalance({ year: selectedYear })).unwrap();
        setLastUpdated(new Date());
      } catch (error) {
        console.error('Error fetching data:', error);
      }
    };
    
    fetchData();
  }, [dispatch, selectedYear]);

  // Calculate days when dates change
  const calculatedDays = startDate && endDate ? calculateDays(startDate, endDate) : 0;

  const handleSubmitLeaveRequest = async (e) => {
    e.preventDefault();
    
    if (!selectedLeaveType || !startDate || !endDate || !reason) {
      toast.error("Please fill in all required fields");
      return;
    }

    if (new Date(startDate) > new Date(endDate)) {
      toast.error("Start date cannot be after end date");
      return;
    }

    // Validate that dates are not in the past
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (new Date(startDate) < today) {
      toast.error("Start date cannot be in the past");
      return;
    }

    // Validate that total days is reasonable (e.g., not more than 365 days)
    const totalDays = calculateDays(startDate, endDate);
    if (totalDays > 365) {
      toast.error("Leave request cannot exceed 365 days");
      return;
    }

    setLoading(true);
    try {
      // Calculate total days
      const totalDays = calculateDays(startDate, endDate);
      
      const leaveData = {
        leaveTypeId: selectedLeaveType,
        startDate,
        endDate,
        totalDays,
        reason,
        employeeId: user.id,
      };

      await dispatch(requestLeave(leaveData)).unwrap();
      toast.success("Leave request submitted successfully!");
      
      // Reset form and close modal
      setSelectedLeaveType('');
      setStartDate('');
      setEndDate('');
      setReason('');
      setShowRequestForm(false);
      
      // Refresh leaves data and balance
      dispatch(fetchEmployeeLeaves());
      dispatch(fetchLeaveBalance({ year: selectedYear })).then(() => {
        setLastUpdated(new Date());
      });
    } catch (error) {
      toast.error(error || "Failed to submit leave request");
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'approved':
        return 'text-green-600 bg-green-100';
      case 'rejected':
        return 'text-red-600 bg-red-100';
      case 'pending':
        return 'text-yellow-600 bg-yellow-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  const getStatusIcon = (status) => {
    switch (status?.toLowerCase()) {
      case 'approved':
        return <CheckCircleIcon className="h-5 w-5 text-green-500" />;
      case 'rejected':
        return <XCircleIcon className="h-5 w-5 text-red-500" />;
      case 'pending':
        return <ExclamationTriangleIcon className="h-5 w-5 text-yellow-500" />;
      default:
        return <ClockIcon className="h-5 w-5 text-gray-500" />;
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-green-600 to-green-700 rounded-lg p-6 text-white">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-2xl font-bold mb-2">Leave Management</h1>
            <p className="text-green-100">
              Request leaves and view your leave history
            </p>
          </div>
          <button
            onClick={() => setShowRequestForm(true)}
            className="bg-white text-green-600 px-4 py-2 rounded-lg hover:bg-green-50 flex items-center"
          >
            <PlusIcon className="h-5 w-5 mr-2" />
            Request Leave
          </button>
        </div>
      </div>

      {/* Leave Balance */}
      <div className="flex justify-between items-center mb-4">
        <div>
          <h2 className="text-lg font-semibold text-gray-800">Leave Balance</h2>
          <p className="text-sm text-gray-500">View your remaining leave days for {selectedYear}</p>
          {lastUpdated && (
            <p className="text-xs text-gray-400 mt-1">
              Last updated: {lastUpdated.toLocaleString()}
            </p>
          )}
        </div>
        <div className="flex items-center space-x-3">
          <select
            value={selectedYear}
            onChange={(e) => {
              setSelectedYear(parseInt(e.target.value));
              dispatch(fetchLeaveBalance({ year: parseInt(e.target.value) })).then(() => {
                setLastUpdated(new Date());
              });
            }}
            className="px-3 py-1 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i).map(year => (
              <option key={year} value={year}>{year}</option>
            ))}
          </select>
          <button
            onClick={() => {
              dispatch(fetchLeaveBalance({ year: selectedYear })).then(() => {
                setLastUpdated(new Date());
              });
            }}
            disabled={leaves.loading}
            className="px-3 py-1 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
          >
            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Refresh
          </button>
        </div>
      </div>
      
      {leaves.loading ? (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="bg-white rounded-lg shadow p-6 text-center">
              <div className="animate-pulse">
                <div className="h-8 bg-gray-200 rounded mb-2"></div>
                <div className="h-4 bg-gray-200 rounded"></div>
              </div>
            </div>
          ))}
        </div>
      ) : leaves.balance && Object.keys(leaves.balance).length > 0 ? (
        <>
          {/* Summary Card */}
          {leaves.balance.summary && (
            <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-lg p-6 text-white mb-6">
              <div className="text-center">
                <h3 className="text-xl font-semibold mb-2">Leave Summary for {leaves.balance.summary.year}</h3>
                <div className="grid grid-cols-3 gap-4 mt-4">
                  <div>
                    <div className="text-3xl font-bold">{leaves.balance.summary.totalAvailable}</div>
                    <div className="text-blue-100 text-sm">Total Available</div>
                  </div>
                  <div>
                    <div className="text-3xl font-bold">{leaves.balance.summary.totalUsed}</div>
                    <div className="text-blue-100 text-sm">Total Used</div>
                  </div>
                  <div>
                    <div className="text-3xl font-bold">{leaves.balance.summary.totalRemaining}</div>
                    <div className="text-blue-100 text-sm">Total Remaining</div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Individual Leave Type Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Object.values(leaves.balance).filter(item => typeof item === 'object' && item.id).map((leaveType) => (
              <div key={leaveType.id} className="bg-white rounded-lg shadow p-6">
                <div className="text-center">
                  <h4 className="text-lg font-semibold text-gray-800 mb-2">{leaveType.name}</h4>
                  
                  {/* Progress Bar */}
                  <div className="w-full bg-gray-200 rounded-full h-2 mb-3">
                    <div 
                      className={`h-2 rounded-full transition-all duration-300 ${
                        leaveType.percentageUsed > 80 ? 'bg-red-500' : 
                        leaveType.percentageUsed > 60 ? 'bg-yellow-500' : 'bg-green-500'
                      }`}
                      style={{ width: `${Math.min(leaveType.percentageUsed, 100)}%` }}
                    ></div>
                  </div>
                  
                  {/* Numbers */}
                  <div className="grid grid-cols-3 gap-2 text-sm">
                    <div>
                      <div className="text-2xl font-bold text-green-600">{leaveType.remainingDays}</div>
                      <div className="text-gray-500">Remaining</div>
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-blue-600">{leaveType.usedDays}</div>
                      <div className="text-gray-500">Used</div>
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-gray-600">{leaveType.totalDays}</div>
                      <div className="text-gray-500">Total</div>
                    </div>
                  </div>
                  
                  {/* Percentage */}
                  <div className="mt-3 text-xs text-gray-500">
                    {leaveType.percentageUsed}% used
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
              ) : (
          <div className="bg-white rounded-lg shadow p-6 text-center">
            <div className="text-gray-400 mb-4">
              <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2-2v16a2 2 0 002 2z" />
              </svg>
            </div>
            <p className="text-gray-500 text-lg font-medium mb-2">Leave Balance Not Available</p>
            <p className="text-sm text-gray-400 mb-4">Unable to load your leave balance information</p>
            <button
              onClick={() => {
                dispatch(fetchLeaveBalance({ year: selectedYear })).then(() => {
                  setLastUpdated(new Date());
                });
              }}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
            >
              Try Again
            </button>
          </div>
        )}



      {/* Leave Request Form Modal */}
      {showRequestForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
            <h2 className="text-xl font-semibold mb-4">Request Leave</h2>
            
            <form onSubmit={handleSubmitLeaveRequest} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Leave Type *
                </label>
                <select
                  value={selectedLeaveType}
                  onChange={(e) => setSelectedLeaveType(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                  required
                  disabled={leaves.loading}
                >
                  <option value="">
                    {leaves.loading ? 'Loading leave types...' : 'Select Leave Type'}
                  </option>
                  {leaves.types && leaves.types.length > 0 ? (
                    leaves.types.map((type) => (
                      <option key={type.id} value={type.id}>
                        {type.name} ({type.defaultDays || 0} days)
                      </option>
                    ))
                  ) : leaves.loading ? (
                    <option value="" disabled>Loading...</option>
                  ) : (
                    <option value="" disabled>No leave types available</option>
                  )}
                </select>
                {leaves.loading && (
                  <p className="mt-1 text-sm text-gray-500">Loading leave types...</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Start Date *
                </label>
                <Input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  End Date *
                </label>
                <Input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                  required
                />
                {/* Show calculated days */}
                {startDate && endDate && (
                  <div className="mt-2 p-2 bg-blue-50 rounded-md">
                    <p className="text-sm text-blue-700">
                      <strong>Total Days:</strong> {calculatedDays} days
                    </p>
                    {calculatedDays > 30 && (
                      <p className="text-xs text-orange-600 mt-1">
                        ⚠️ Long leave request - may require additional approval
                      </p>
                    )}
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Reason *
                </label>
                <TextArea
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                  placeholder="Please provide a reason for your leave request..."
                  required
                />
              </div>

              {/* Leave Request Summary */}
              {selectedLeaveType && startDate && endDate && reason && (
                <div className="p-3 bg-gray-50 rounded-md">
                  <h4 className="font-medium text-gray-700 mb-2">Leave Request Summary:</h4>
                  <div className="text-sm text-gray-600 space-y-1">
                    <p><strong>Type:</strong> {leaves.types?.find(t => t.id == selectedLeaveType)?.name || 'Unknown'}</p>
                    <p><strong>Duration:</strong> {startDate} to {endDate}</p>
                    <p><strong>Total Days:</strong> {calculatedDays} days</p>
                    <p><strong>Reason:</strong> {reason}</p>
                  </div>
                </div>
              )}

              <div className="flex space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowRequestForm(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? 'Submitting...' : 'Submit Request'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Leave Records */}
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold">Leave History</h2>
        </div>
        
        {leaves.loading ? (
          <div className="p-6 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600 mx-auto"></div>
            <p className="mt-2 text-gray-500">Loading leave records...</p>
          </div>
        ) : leaves.error ? (
          <div className="p-6 text-center text-red-500">
            <p>Error loading leave records: {leaves.error}</p>
          </div>
        ) : leaves.records.length === 0 ? (
          <div className="p-6 text-center text-gray-500">
            <p>No leave records found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Leave Type
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Start Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    End Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Days
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Reason
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {leaves.records.map((record) => (
                  <tr key={record.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {record.leaveType?.name || 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatDate(record.startDate)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatDate(record.endDate)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {calculateDays(record.startDate, record.endDate)} days
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(record.status)}`}>
                        {getStatusIcon(record.status)}
                        <span className="ml-1">{record.status || 'Unknown'}</span>
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900 max-w-xs truncate">
                      {record.reason || '-'}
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

export default EmployeeLeaves;
