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
  ChartBarIcon,
  CalendarIcon,
  CheckCircleIcon,
  XCircleIcon,
  ClockIcon,
  UserGroupIcon,
  StarIcon,
  DocumentTextIcon,
  UserIcon,
  ExclamationTriangleIcon,
} from "@heroicons/react/24/outline";
import { performanceAPI } from "../../../api/performance";
import { LoadingSpinner, ConfirmDialog , Input, TextArea } from "../../../components/shared";

const Performance = () => {
  const { user } = useSelector((state) => state.auth);
  const { hasPermission } = usePermissions();
  const [performances, setPerformances] = useState([]);
  const [myPerformances, setMyPerformances] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState({});
  const [statsLoading, setStatsLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [filters, setFilters] = useState({
    employee: "",
    reviewType: "",
    status: "",
    period: "",
  });
  const [showFilters, setShowFilters] = useState(false);
  const [deleteDialog, setDeleteDialog] = useState({
    show: false,
    performance: null,
  });
  const [approvalDialog, setApprovalDialog] = useState({
    show: false,
    performance: null,
    action: "",
  });
  const [isEmployee, setIsEmployee] = useState(false);

  useEffect(() => {
    checkUserType();
    fetchData();
  }, []);

  useEffect(() => {
    console.log("Stats updated:", stats);
  }, [stats]);

  const checkUserType = () => {
    setIsEmployee(user?.role?.type === "employee");
  };

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      if (isEmployee) {
        await fetchMyPerformances();
      } else {
        await fetchAllPerformances();
      }
      await fetchStats();
    } catch (error) {
      console.error("Error fetching performance data:", error);
      setError("Failed to load performance data. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const fetchAllPerformances = async () => {
    try {
      const response = await performanceAPI.getAllPerformances({
        search: searchTerm,
        ...filters,
      });
      setPerformances(response.data?.performances || []);
    } catch (error) {
      console.error("Error fetching performances:", error);
      setError("Failed to load performance records. Please try again.");
      setPerformances([]);
    }
  };

  const fetchMyPerformances = async () => {
    try {
      const response = await performanceAPI.getMyPerformances({
        search: searchTerm,
        ...filters,
      });
      setMyPerformances(response.data?.performances || []);
    } catch (error) {
      console.error("Error fetching my performances:", error);
      setError("Failed to load your performance records. Please try again.");
      setMyPerformances([]);
    }
  };

  const fetchStats = async () => {
    try {
      setStatsLoading(true);
      const response = await performanceAPI.getPerformanceStats();
      console.log("Performance stats response:", response.data);
      setStats(response.data || {});
    } catch (error) {
      console.error("Error fetching stats:", error);
      setStats({});
    } finally {
      setStatsLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteDialog.performance) return;

    try {
      await performanceAPI.deletePerformance(deleteDialog.performance.id);
      toast.success("Performance record deleted successfully");
      fetchData();
    } catch (error) {
      console.error("Error deleting performance:", error);
      if (error.response?.data?.message) {
        toast.error(error.response.data.message);
      } else {
        toast.error("Failed to delete performance record. Please try again.");
      }
    } finally {
      setDeleteDialog({ show: false, performance: null });
    }
  };

  const handleApproval = async () => {
    if (!approvalDialog.performance) return;

    try {
      await performanceAPI.updatePerformanceStatus(
        approvalDialog.performance.id,
        {
          status: approvalDialog.action,
        }
      );
      toast.success(`Performance record ${approvalDialog.action} successfully`);
      fetchData();
    } catch (error) {
      console.error("Error updating performance status:", error);
      if (error.response?.data?.message) {
        toast.error(error.response.data.message);
      } else {
        toast.error("Failed to update performance status. Please try again.");
      }
    } finally {
      setApprovalDialog({ show: false, performance: null, action: "" });
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchData();
  };

  const clearFilters = () => {
    setFilters({
      employee: "",
      reviewType: "",
      status: "",
      period: "",
    });
    setSearchTerm("");
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      pending: { color: "bg-yellow-100 text-yellow-800", label: "Pending" },
      approved: { color: "bg-green-100 text-green-800", label: "Approved" },
      rejected: { color: "bg-red-100 text-red-800", label: "Rejected" },
      completed: { color: "bg-blue-100 text-blue-800", label: "Completed" },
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

  const formatRating = (rating) => {
    if (!rating) return "N/A";
    
    // If it's already a number
    if (typeof rating === 'number' && !isNaN(rating)) {
      return `${rating.toFixed(1)}/5`;
    }
    
    // If it's a string that can be converted to a number
    const numRating = parseFloat(rating);
    if (!isNaN(numRating)) {
      return `${numRating.toFixed(1)}/5`;
    }
    
    // If it's neither, return as is or N/A
    return typeof rating === 'string' ? rating : "N/A";
  };

  const formatNumericStat = (value) => {
    if (value === null || value === undefined) return 0;
    
    // If it's already a number
    if (typeof value === 'number' && !isNaN(value)) {
      return value;
    }
    
    // If it's a string that can be converted to a number
    const numValue = parseInt(value);
    if (!isNaN(numValue)) {
      return numValue;
    }
    
    // If it's neither, return 0
    return 0;
  };

  const renderStars = (rating) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <StarIcon
          key={i}
          className={`h-4 w-4 ${
            i <= rating ? "text-yellow-400 fill-current" : "text-gray-300"
          }`}
        />
      );
    }
    return <div className="flex">{stars}</div>;
  };

  const currentData = isEmployee ? myPerformances : performances;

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
                {isEmployee
                  ? "My Performance Reviews"
                  : "Performance Management"}
              </h1>
              <p className="mt-2 text-gray-600">
                {isEmployee
                  ? "Track your performance reviews and feedback"
                  : "Manage employee performance reviews and evaluations"}
              </p>
            </div>
            {!isEmployee && hasPermission('personnel_management', 'create') && (
              <Link
                to="/personnel/performance/create"
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700"
              >
                <PlusIcon className="h-4 w-4 mr-2" />
                Add Review
              </Link>
            )}
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 mb-8">
          {statsLoading ? (
            // Loading state for stats
            Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="bg-white overflow-hidden shadow rounded-lg">
                <div className="p-5">
                  <div className="animate-pulse">
                    <div className="flex items-center">
                      <div className="flex-shrink-0">
                        <div className="h-6 w-6 bg-gray-300 rounded"></div>
                      </div>
                      <div className="ml-5 w-0 flex-1">
                        <div className="h-4 bg-gray-300 rounded w-3/4 mb-2"></div>
                        <div className="h-6 bg-gray-300 rounded w-1/2"></div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <>
              <div className="bg-white overflow-hidden shadow rounded-lg">
                <div className="p-5">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <DocumentTextIcon className="h-6 w-6 text-gray-400" />
                    </div>
                    <div className="ml-5 w-0 flex-1">
                      <dl>
                        <dt className="text-sm font-medium text-gray-500 truncate">
                          Total Reviews
                        </dt>
                        <dd className="text-lg font-medium text-gray-900">
                          {stats && formatNumericStat(stats.totalReviews)}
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
                          Completed
                        </dt>
                        <dd className="text-lg font-medium text-gray-900">
                          {stats && formatNumericStat(stats.completedReviews)}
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
                          {stats && formatNumericStat(stats.pendingReviews)}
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
                      <StarIcon className="h-6 w-6 text-gray-400" />
                    </div>
                    <div className="ml-5 w-0 flex-1">
                      <dl>
                        <dt className="text-sm font-medium text-gray-500 truncate">
                          Avg. Rating
                        </dt>
                        <dd className="text-lg font-medium text-gray-900">
                          {stats && formatRating(stats.averageRating)}
                        </dd>
                      </dl>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}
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
                        ? "Search your performance reviews..."
                        : "Search performance reviews..."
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
                    Review Type
                  </label>
                  <select
                    value={filters.reviewType}
                    onChange={(e) =>
                      setFilters({ ...filters, reviewType: e.target.value })
                    }
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="">All Types</option>
                    <option value="annual">Annual Review</option>
                    <option value="quarterly">Quarterly Review</option>
                    <option value="monthly">Monthly Review</option>
                    <option value="probation">Probation Review</option>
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
                    <option value="completed">Completed</option>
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
                  Error loading performance data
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

        {/* Performance Table */}
        <div className="bg-white shadow rounded-lg">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">
              {isEmployee ? "My Performance Reviews" : "Performance Reviews"} (
              {currentData.length})
            </h3>
          </div>

          {loading ? (
            <div className="flex justify-center items-center py-12">
              <LoadingSpinner />
            </div>
          ) : currentData.length === 0 ? (
            <div className="text-center py-12">
              <ChartBarIcon className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">
                {error
                  ? "No performance reviews found"
                  : "No performance reviews"}
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                {error
                  ? "There was an error loading performance reviews."
                  : isEmployee
                  ? "Your performance reviews will appear here."
                  : "Get started by creating performance reviews."}
              </p>
              {!error && !isEmployee && (
                <div className="mt-6">
                  {hasPermission('personnel_management', 'create') && (
                    <Link
                      to="/personnel/performance/create"
                      className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
                    >
                      <PlusIcon className="h-4 w-4 mr-2" />
                      Add Review
                    </Link>
                  )}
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
                      Review Period
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Review Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Overall Rating
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {currentData.map((performance) => (
                    <tr key={performance.id} className="hover:bg-gray-50">
                      {!isEmployee && (
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="flex-shrink-0 h-10 w-10">
                              <div className="h-10 w-10 rounded-full bg-gray-300 flex items-center justify-center">
                                <span className="text-sm font-medium text-gray-700">
                                  {performance.employee?.firstName?.charAt(0)}
                                  {performance.employee?.lastName?.charAt(0)}
                                </span>
                              </div>
                            </div>
                            <div className="ml-4">
                              <div className="text-sm font-medium text-gray-900">
                                {performance.employee?.firstName}{" "}
                                {performance.employee?.lastName}
                              </div>
                              <div className="text-sm text-gray-500">
                                {performance.employee?.position ||
                                  "Not specified"}
                              </div>
                            </div>
                          </div>
                        </td>
                      )}
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {performance.reviewPeriod || "Not specified"}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {formatDate(performance.reviewDate)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          {renderStars(performance.overallRating || 0)}
                          <span className="ml-2 text-sm text-gray-900">
                            {performance.overallRating || 0}/5
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {getStatusBadge(performance.status)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex items-center justify-end space-x-2">
                          {hasPermission('personnel_management', 'read') && (
                            <Link
                              to={`/personnel/performance/${performance.id}`}
                              className="text-blue-600 hover:text-blue-900"
                            >
                              <EyeIcon className="h-4 w-4" />
                            </Link>
                          )}
                          {performance.status === "pending" && !isEmployee && hasPermission('personnel_management', 'action') && (
                            <>
                              <button
                                onClick={() =>
                                  setApprovalDialog({
                                    show: true,
                                    performance,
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
                                    performance,
                                    action: "rejected",
                                  })
                                }
                                className="text-red-600 hover:text-red-900"
                              >
                                <XCircleIcon className="h-4 w-4" />
                              </button>
                            </>
                          )}
                          {!isEmployee && hasPermission('personnel_management', 'update') && (
                            <Link
                              to={`/personnel/performance/${performance.id}/edit`}
                              className="text-indigo-600 hover:text-indigo-900"
                            >
                              <PencilIcon className="h-4 w-4" />
                            </Link>
                          )}
                          {!isEmployee && hasPermission('personnel_management', 'delete') && (
                            <button
                              onClick={() =>
                                setDeleteDialog({ show: true, performance })
                              }
                              className="text-red-600 hover:text-red-900"
                            >
                              <TrashIcon className="h-4 w-4" />
                            </button>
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
          onClose={() => setDeleteDialog({ show: false, performance: null })}
          onConfirm={handleDelete}
          title="Delete Performance Review"
          message={`Are you sure you want to delete this performance review? This action cannot be undone.`}
          confirmText="Delete"
          confirmColor="red"
        />

        {/* Approval Confirmation Dialog */}
        <ConfirmDialog
          isOpen={approvalDialog.show}
          onClose={() =>
            setApprovalDialog({ show: false, performance: null, action: "" })
          }
          onConfirm={handleApproval}
          title={`${
            approvalDialog.action === "approved" ? "Approve" : "Reject"
          } Performance Review`}
          message={`Are you sure you want to ${approvalDialog.action} this performance review?`}
          confirmText={
            approvalDialog.action === "approved" ? "Approve" : "Reject"
          }
          confirmColor={approvalDialog.action === "approved" ? "green" : "red"}
        />
      </div>
    </div>
  );
};

export default Performance;
