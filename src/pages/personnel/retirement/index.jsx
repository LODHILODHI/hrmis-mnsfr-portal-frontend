import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-hot-toast";
import { usePermissions } from "../../../hooks/usePermissions";
import {
  PlusIcon,
  MagnifyingGlassIcon,
  FunnelIcon,
  EyeIcon,
  PencilIcon,
  TrashIcon,
  CheckCircleIcon,
  XCircleIcon,
  ClockIcon,
  UserGroupIcon,
  ExclamationTriangleIcon,
  DocumentTextIcon,
  UserIcon,
} from "@heroicons/react/24/outline";
import { retirementAPI } from "../../../api/retirement";
import { LoadingSpinner, ConfirmDialog , Input, TextArea } from "../../../components/shared";

const RetirementManagement = () => {
  const { hasPermission } = usePermissions();
  const [retirements, setRetirements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState({});
  const [searchTerm, setSearchTerm] = useState("");
  const [filters, setFilters] = useState({
    employee: "",
    retirementType: "",
    approvalStatus: "",
  });
  const [showFilters, setShowFilters] = useState(false);
  const [deleteDialog, setDeleteDialog] = useState({
    show: false,
    retirement: null,
  });
  const [approvalDialog, setApprovalDialog] = useState({
    show: false,
    retirement: null,
    action: "",
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      await Promise.all([fetchRetirements(), fetchStats()]);
    } catch (error) {
      console.error("Error fetching retirement data:", error);
      setError("Failed to load retirement data. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const fetchRetirements = async () => {
    try {
      const response = await retirementAPI.getAllRetirements({
        search: searchTerm,
        ...filters,
      });
      setRetirements(response.data?.retirements || []);
    } catch (error) {
      console.error("Error fetching retirements:", error);
      setError("Failed to load retirement records. Please try again.");
      setRetirements([]);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await retirementAPI.getRetirementStats();
      setStats(response.data || {});
    } catch (error) {
      console.error("Error fetching stats:", error);
      setStats({});
    }
  };

  const handleDelete = async () => {
    if (!deleteDialog.retirement) return;

    try {
      await retirementAPI.deleteRetirement(deleteDialog.retirement.id);
      toast.success("Retirement record deleted successfully");
      fetchData();
    } catch (error) {
      console.error("Error deleting retirement:", error);
      if (error.response?.data?.message) {
        toast.error(error.response.data.message);
      } else {
        toast.error("Failed to delete retirement record. Please try again.");
      }
    } finally {
      setDeleteDialog({ show: false, retirement: null });
    }
  };

  const handleApproval = async () => {
    if (!approvalDialog.retirement) return;

    try {
      await retirementAPI.updateRetirementStatus(
        approvalDialog.retirement.id,
        {
          approvalStatus: approvalDialog.action,
        }
      );
      toast.success(`Retirement record ${approvalDialog.action} successfully`);
      fetchData();
    } catch (error) {
      console.error("Error updating retirement status:", error);
      if (error.response?.data?.message) {
        toast.error(error.response.data.message);
      } else {
        toast.error("Failed to update retirement status. Please try again.");
      }
    } finally {
      setApprovalDialog({ show: false, retirement: null, action: "" });
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchRetirements();
  };

  const clearFilters = () => {
    setFilters({
      employee: "",
      retirementType: "",
      approvalStatus: "",
    });
    setSearchTerm("");
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      pending: { color: "bg-yellow-100 text-yellow-800", label: "Pending" },
      approved: { color: "bg-green-100 text-green-800", label: "Approved" },
      rejected: { color: "bg-red-100 text-red-800", label: "Rejected" },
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

  const getRetirementTypeBadge = (type) => {
    const typeConfig = {
      voluntary: { color: "bg-blue-100 text-blue-800", label: "Voluntary" },
      mandatory: { color: "bg-purple-100 text-purple-800", label: "Mandatory" },
      medical: { color: "bg-red-100 text-red-800", label: "Medical" },
      disciplinary: { color: "bg-orange-100 text-orange-800", label: "Disciplinary" },
    };
    const config = typeConfig[type] || typeConfig.voluntary;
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

  if (loading && retirements.length === 0) {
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
                Retirement Management
              </h1>
              <p className="mt-2 text-gray-600">
                Manage employee retirement records and approvals
              </p>
            </div>
            {hasPermission('personnel_management', 'create') && (
              <Link
                to="/personnel/retirement/create"
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700"
              >
                <PlusIcon className="h-4 w-4 mr-2" />
                Add Retirement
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
                      Total Retirements
                    </dt>
                    <dd className="text-lg font-medium text-gray-900">
                      {stats.totalRetirements || 0}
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
                  <ClockIcon className="h-6 w-6 text-gray-400" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">
                      Pending
                    </dt>
                    <dd className="text-lg font-medium text-gray-900">
                      {stats.pendingRetirements || 0}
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
                      {stats.approvedRetirements || 0}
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
                  <XCircleIcon className="h-6 w-6 text-gray-400" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">
                      Rejected
                    </dt>
                    <dd className="text-lg font-medium text-gray-900">
                      {stats.rejectedRetirements || 0}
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
                    placeholder="Search retirement records..."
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
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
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
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Retirement Type
                  </label>
                  <select
                    value={filters.retirementType}
                    onChange={(e) =>
                      setFilters({ ...filters, retirementType: e.target.value })
                    }
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="">All Types</option>
                    <option value="voluntary">Voluntary</option>
                    <option value="mandatory">Mandatory</option>
                    <option value="medical">Medical</option>
                    <option value="disciplinary">Disciplinary</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Status
                  </label>
                  <select
                    value={filters.approvalStatus}
                    onChange={(e) =>
                      setFilters({ ...filters, approvalStatus: e.target.value })
                    }
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="">All Statuses</option>
                    <option value="pending">Pending</option>
                    <option value="approved">Approved</option>
                    <option value="rejected">Rejected</option>
                  </select>
                </div>
                <div className="flex items-end sm:col-span-3">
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
                  Error loading retirement data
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

        {/* Retirement Table */}
        <div className="bg-white shadow rounded-lg">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">
              Retirement Records ({retirements.length})
            </h3>
          </div>

          {loading ? (
            <div className="flex justify-center items-center py-12">
              <LoadingSpinner />
            </div>
          ) : retirements.length === 0 ? (
            <div className="text-center py-12">
              <DocumentTextIcon className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">
                {error ? "No retirement records found" : "No retirement records"}
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                {error
                  ? "There was an error loading retirement records."
                  : "Get started by creating a retirement record."}
              </p>
              {!error && (
                <div className="mt-6">
                  {hasPermission('personnel_management', 'create') && (
                    <Link
                      to="/personnel/retirement/create"
                      className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
                    >
                      <PlusIcon className="h-4 w-4 mr-2" />
                      Add Retirement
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
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Employee
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Type
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Retirement Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Last Working Date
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
                  {retirements.map((retirement) => (
                    <tr key={retirement.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-10 w-10">
                            <div className="h-10 w-10 rounded-full bg-gray-300 flex items-center justify-center">
                              <span className="text-sm font-medium text-gray-700">
                                {retirement.employee?.firstName?.charAt(0)}
                                {retirement.employee?.lastName?.charAt(0)}
                              </span>
                            </div>
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">
                              {retirement.employee?.firstName}{" "}
                              {retirement.employee?.lastName}
                            </div>
                            <div className="text-sm text-gray-500">
                              {retirement.employee?.employeeId || "N/A"}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {getRetirementTypeBadge(retirement.retirementType)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {formatDate(retirement.retirementDate)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {formatDate(retirement.lastWorkingDate)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {getStatusBadge(retirement.approvalStatus)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex items-center justify-end space-x-2">
                          {hasPermission('personnel_management', 'read') && (
                            <Link
                              to={`/personnel/retirement/${retirement.id}`}
                              className="text-blue-600 hover:text-blue-900"
                            >
                              <EyeIcon className="h-4 w-4" />
                            </Link>
                          )}
                          {retirement.approvalStatus === "pending" && hasPermission('personnel_management', 'action') && (
                            <>
                              <button
                                onClick={() =>
                                  setApprovalDialog({
                                    show: true,
                                    retirement,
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
                                    retirement,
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
                              to={`/personnel/retirement/${retirement.id}/edit`}
                              className="text-indigo-600 hover:text-indigo-900"
                            >
                              <PencilIcon className="h-4 w-4" />
                            </Link>
                          )}
                          {hasPermission('personnel_management', 'delete') && (
                            <button
                              onClick={() =>
                                setDeleteDialog({ show: true, retirement })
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
          onClose={() => setDeleteDialog({ show: false, retirement: null })}
          onConfirm={handleDelete}
          title="Delete Retirement Record"
          message={`Are you sure you want to delete this retirement record? This action cannot be undone.`}
          confirmText="Delete"
          confirmColor="red"
        />

        {/* Approval Confirmation Dialog */}
        <ConfirmDialog
          isOpen={approvalDialog.show}
          onClose={() =>
            setApprovalDialog({ show: false, retirement: null, action: "" })
          }
          onConfirm={handleApproval}
          title={`${
            approvalDialog.action === "approved" ? "Approve" : "Reject"
          } Retirement Record`}
          message={`Are you sure you want to ${approvalDialog.action} this retirement record?`}
          confirmText={
            approvalDialog.action === "approved" ? "Approve" : "Reject"
          }
          confirmColor={approvalDialog.action === "approved" ? "green" : "red"}
        />
      </div>
    </div>
  );
};

export default RetirementManagement;
