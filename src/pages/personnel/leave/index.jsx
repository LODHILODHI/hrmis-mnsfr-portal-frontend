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
  CalendarIcon,
  ClockIcon,
  CheckCircleIcon,
  XCircleIcon,
  ExclamationTriangleIcon,
  UserGroupIcon,
  ChartBarIcon,
  DocumentTextIcon,
} from "@heroicons/react/24/outline";
import { leaveAPI } from "../../../api/leave";
import { LoadingSpinner, ConfirmDialog , Input, TextArea } from "../../../components/shared";

const LeaveManagement = () => {
  const { user } = useSelector((state) => state.auth);
  const { hasPermission } = usePermissions();
  const [leaves, setLeaves] = useState([]);
  const [myLeaves, setMyLeaves] = useState([]);
  const [leaveTypes, setLeaveTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState({});
  const [searchTerm, setSearchTerm] = useState("");
  const [filters, setFilters] = useState({
    employee: "",
    leaveType: "",
    status: "",
    dateRange: "",
  });
  const [showFilters, setShowFilters] = useState(false);
  const [deleteDialog, setDeleteDialog] = useState({
    show: false,
    leave: null,
  });
  const [approvalDialog, setApprovalDialog] = useState({
    show: false,
    leave: null,
    action: "",
  });
  const [isEmployee, setIsEmployee] = useState(false);

  useEffect(() => {
    checkUserType();
    fetchData();
  }, []);

  const checkUserType = () => {
    setIsEmployee(user?.role?.type === "employee");
  };

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      await Promise.all([
        fetchLeaveTypes(),
        isEmployee ? fetchMyLeaves() : fetchAllLeaves(),
        fetchStats(),
      ]);
    } catch (error) {
      console.error("Error fetching leave data:", error);
      setError("Failed to load leave data. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const fetchAllLeaves = async () => {
    try {
      const response = await leaveAPI.getAllLeaves({
        search: searchTerm,
        ...filters,
      });
      setLeaves(response.data?.leaves || []);
    } catch (error) {
      console.error("Error fetching leaves:", error);
      setError("Failed to load leave requests. Please try again.");
      setLeaves([]);
    }
  };

  const fetchMyLeaves = async () => {
    try {
      const response = await leaveAPI.getMyLeaves({
        search: searchTerm,
        ...filters,
      });
      setMyLeaves(response.data?.leaves || []);
    } catch (error) {
      console.error("Error fetching my leaves:", error);
      setError("Failed to load your leave requests. Please try again.");
      setMyLeaves([]);
    }
  };

  const fetchLeaveTypes = async () => {
    try {
      const response = await leaveAPI.getLeaveTypes();
      setLeaveTypes(response.data?.leaveTypes || []);
    } catch (error) {
      console.error("Error fetching leave types:", error);
      setLeaveTypes([]);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await leaveAPI.getLeaveStats();
      setStats(response.data || {});
    } catch (error) {
      console.error("Error fetching stats:", error);
      setStats({});
    }
  };

  const handleDelete = async () => {
    if (!deleteDialog.leave) return;

    try {
      await leaveAPI.deleteLeave(deleteDialog.leave.id);
      toast.success("Leave request deleted successfully");
      fetchData();
    } catch (error) {
      console.error("Error deleting leave:", error);
      if (error.response?.data?.message) {
        toast.error(error.response.data.message);
      } else {
        toast.error("Failed to delete leave request. Please try again.");
      }
    } finally {
      setDeleteDialog({ show: false, leave: null });
    }
  };

  const handleApproval = async () => {
    if (!approvalDialog.leave) return;

    try {
      await leaveAPI.updateLeaveStatus(approvalDialog.leave.id, {
        status: approvalDialog.action,
      });
      toast.success(`Leave request ${approvalDialog.action} successfully`);
      fetchData();
    } catch (error) {
      console.error("Error updating leave status:", error);
      if (error.response?.data?.message) {
        toast.error(error.response.data.message);
      } else {
        toast.error("Failed to update leave status. Please try again.");
      }
    } finally {
      setApprovalDialog({ show: false, leave: null, action: "" });
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchData();
  };

  const clearFilters = () => {
    setFilters({
      employee: "",
      leaveType: "",
      status: "",
      dateRange: "",
    });
    setSearchTerm("");
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      pending: { color: "bg-yellow-100 text-yellow-800", label: "Pending" },
      approved: { color: "bg-green-100 text-green-800", label: "Approved" },
      rejected: { color: "bg-red-100 text-red-800", label: "Rejected" },
      cancelled: { color: "bg-gray-100 text-gray-800", label: "Cancelled" },
    };
    const config = statusConfig[status] || statusConfig.pending;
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

  const calculateLeaveDays = (startDate, endDate) => {
    if (!startDate || !endDate) return "N/A";
    try {
      const start = new Date(startDate);
      const end = new Date(endDate);
      const diffTime = Math.abs(end - start);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
      return `${diffDays} day${diffDays !== 1 ? "s" : ""}`;
    } catch (error) {
      return "Invalid";
    }
  };

  const currentData = isEmployee ? myLeaves : leaves;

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
                {isEmployee ? "My Leave Requests" : "Leave Management"}
              </h1>
              <p className="mt-2 text-gray-600">
                {isEmployee
                  ? "Manage your leave requests and track their status"
                  : "Review and manage employee leave requests"}
              </p>
            </div>
            {hasPermission('personnel_management', 'create') && (
              <Link
                to="/personnel/leave/create"
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700"
              >
                <PlusIcon className="h-4 w-4 mr-2" />
                Request Leave
              </Link>
            )}
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 mb-8">
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <DocumentTextIcon className="h-6 w-6 text-gray-400" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">
                      Total Requests
                    </dt>
                    <dd className="text-lg font-medium text-gray-900">
                      {stats.totalRequests || 0}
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
                      Approved
                    </dt>
                    <dd className="text-lg font-medium text-gray-900">
                      {stats.approvedRequests || 0}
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
                  <ExclamationTriangleIcon className="h-6 w-6 text-gray-400" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">
                      Pending
                    </dt>
                    <dd className="text-lg font-medium text-gray-900">
                      {stats.pendingRequests || 0}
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
                  <CalendarIcon className="h-6 w-6 text-gray-400" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">
                      Total Days
                    </dt>
                    <dd className="text-lg font-medium text-gray-900">
                      {stats.totalDays || 0} days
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
                        ? "Search your leave requests..."
                        : "Search leave requests..."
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
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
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
                    Leave Type
                  </label>
                  <select
                    value={filters.leaveType}
                    onChange={(e) =>
                      setFilters({ ...filters, leaveType: e.target.value })
                    }
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="">All Types</option>
                    {leaveTypes.map((type) => (
                      <option key={type.id} value={type.id}>
                        {type.name}
                      </option>
                    ))}
                  </select>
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
                    <option value="pending">Pending</option>
                    <option value="approved">Approved</option>
                    <option value="rejected">Rejected</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
                <div className="flex items-end">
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
                  Error loading leave data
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

        {/* Leave Requests Table */}
        <div className="bg-white shadow rounded-lg">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">
              {isEmployee ? "My Leave Requests" : "Leave Requests"} (
              {currentData.length})
            </h3>
          </div>

          {loading ? (
            <div className="flex justify-center items-center py-12">
              <LoadingSpinner />
            </div>
          ) : currentData.length === 0 ? (
            <div className="text-center py-12">
              <CalendarIcon className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">
                {error ? "No leave requests found" : "No leave requests"}
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                {error
                  ? "There was an error loading leave requests."
                  : "Get started by creating a new leave request."}
              </p>
              {!error && (
                <div className="mt-6">
                  <Link
                    to="/personnel/leave/create"
                    className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
                  >
                    <PlusIcon className="h-4 w-4 mr-2" />
                    Request Leave
                  </Link>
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
                      Leave Type
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Start Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      End Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Duration
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Resumption
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {currentData.map((leave) => (
                    <tr key={leave.id} className="hover:bg-gray-50">
                      {!isEmployee && (
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="flex-shrink-0 h-10 w-10">
                              <div className="h-10 w-10 rounded-full bg-gray-300 flex items-center justify-center">
                                <span className="text-sm font-medium text-gray-700">
                                  {leave.employee?.firstName?.charAt(0)}
                                  {leave.employee?.lastName?.charAt(0)}
                                </span>
                              </div>
                            </div>
                            <div className="ml-4">
                              <div className="text-sm font-medium text-gray-900">
                                {leave.employee?.firstName}{" "}
                                {leave.employee?.lastName}
                              </div>
                              <div className="text-sm text-gray-500">
                                {leave.employee?.position || "Not specified"}
                              </div>
                            </div>
                          </div>
                        </td>
                      )}
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {leave.leaveType?.name || "Not specified"}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {formatDate(leave.startDate)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {formatDate(leave.endDate)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {calculateLeaveDays(leave.startDate, leave.endDate)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {getStatusBadge(leave.status)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {leave.resumption ? (
                          <div className="flex flex-col">
                            <span className="text-xs text-gray-500">
                              Resumed: {formatDate(leave.resumption.resumptionDate)}
                            </span>
                            <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                              leave.resumption.returnType === 'early' ? 'bg-blue-100 text-blue-800' :
                              leave.resumption.returnType === 'late' ? 'bg-red-100 text-red-800' :
                              'bg-green-100 text-green-800'
                            }`}>
                              {leave.resumption.returnType === 'early' ? 'Early Return' :
                               leave.resumption.returnType === 'late' ? 'Late Return' :
                               'On Time'}
                            </span>
                          </div>
                        ) : leave.status === 'approved' ? (
                          <span className="text-xs text-gray-500">No resumption yet</span>
                        ) : (
                          <span className="text-xs text-gray-400">-</span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex items-center justify-end space-x-2">
                          {hasPermission('personnel_management', 'read') && (
                            <Link
                              to={`/personnel/leave/${leave.id}`}
                              className="text-blue-600 hover:text-blue-900"
                            >
                              <EyeIcon className="h-4 w-4" />
                            </Link>
                          )}
                          {leave.status === "pending" && (
                            <>
                              {!isEmployee && hasPermission('personnel_management', 'action') && (
                                <>
                                  <button
                                    onClick={() =>
                                      setApprovalDialog({
                                        show: true,
                                        leave,
                                        action: "approved",
                                      })
                                    }
                                    className="text-green-600 hover:text-green-900"
                                  >
                                    <CheckCircleIcon className="h-4 w-4" />
                                  </button>
                                  <button
                                    onClick={() =>
                                      setApprovalDialog({
                                        show: true,
                                        leave,
                                        action: "rejected",
                                      })
                                    }
                                    className="text-red-600 hover:text-red-900"
                                  >
                                    <XCircleIcon className="h-4 w-4" />
                                  </button>
                                </>
                              )}
                              {hasPermission('personnel_management', 'update') && (
                                <Link
                                  to={`/personnel/leave/${leave.id}/edit`}
                                  className="text-indigo-600 hover:text-indigo-900"
                                >
                                  <PencilIcon className="h-4 w-4" />
                                </Link>
                              )}
                              {hasPermission('personnel_management', 'delete') && (
                                <button
                                  onClick={() =>
                                    setDeleteDialog({ show: true, leave })
                                  }
                                  className="text-red-600 hover:text-red-900"
                                >
                                  <TrashIcon className="h-4 w-4" />
                                </button>
                              )}
                            </>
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
          onClose={() => setDeleteDialog({ show: false, leave: null })}
          onConfirm={handleDelete}
          title="Delete Leave Request"
          message={`Are you sure you want to delete this leave request? This action cannot be undone.`}
          confirmText="Delete"
          confirmColor="red"
        />

        {/* Approval Confirmation Dialog */}
        <ConfirmDialog
          isOpen={approvalDialog.show}
          onClose={() =>
            setApprovalDialog({ show: false, leave: null, action: "" })
          }
          onConfirm={handleApproval}
          title={`${
            approvalDialog.action === "approved" ? "Approve" : "Reject"
          } Leave Request`}
          message={`Are you sure you want to ${approvalDialog.action} this leave request?`}
          confirmText={
            approvalDialog.action === "approved" ? "Approve" : "Reject"
          }
          confirmColor={approvalDialog.action === "approved" ? "green" : "red"}
        />
      </div>
    </div>
  );
};

export default LeaveManagement;
