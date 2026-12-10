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
  ExclamationTriangleIcon,
  UserGroupIcon,
  CheckCircleIcon,
  XCircleIcon,
  ClockIcon,
  DocumentTextIcon,
  ScaleIcon,
  UserIcon,
  BuildingOfficeIcon,
  ShieldExclamationIcon,
} from "@heroicons/react/24/outline";
import { disciplinaryAPI } from "../../../api/disciplinary";
import { LoadingSpinner, ConfirmDialog , Input, TextArea } from "../../../components/shared";

const DisciplinaryManagement = () => {
  const { user } = useSelector((state) => state.auth);
  const { hasPermission } = usePermissions();
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState({});
  const [searchTerm, setSearchTerm] = useState("");
  const [filters, setFilters] = useState({
    category: "",
    severity: "",
    status: "",
  });
  const [showFilters, setShowFilters] = useState(false);
  const [deleteDialog, setDeleteDialog] = useState({ show: false, item: null });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      await Promise.all([fetchCases(), fetchStats()]);
    } catch (error) {
      console.error("Error fetching disciplinary data:", error);
      setError("Failed to load disciplinary data. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const fetchCases = async () => {
    try {
      const response = await disciplinaryAPI.getAllCases({
        search: searchTerm,
        ...filters,
      });
      setCases(response.data?.data?.cases || []);
    } catch (error) {
      console.error("Error fetching cases:", error);
      setError("Failed to load disciplinary cases. Please try again.");
      setCases([]);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await disciplinaryAPI.getDisciplinaryStats();
      setStats(response?.data || {});
    } catch (error) {
      console.error("Error fetching stats:", error);
      setStats({});
    }
  };

  const handleDelete = async () => {
    if (!deleteDialog.item) return;

    try {
      await disciplinaryAPI.deleteCase(deleteDialog.item.id);
      toast.success("Disciplinary case deleted successfully");
      fetchData();
    } catch (error) {
      console.error("Error deleting case:", error);
      if (error.response?.data?.message) {
        toast.error(error.response.data.message);
      } else {
        toast.error("Failed to delete disciplinary case. Please try again.");
      }
    } finally {
      setDeleteDialog({ show: false, item: null });
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchCases();
  };

  const clearFilters = () => {
    setFilters({
      category: "",
      severity: "",
      status: "",
    });
    setSearchTerm("");
    fetchCases();
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      open: { color: "bg-red-100 text-red-800", label: "Open" },
      under_investigation: {
        color: "bg-yellow-100 text-yellow-800",
        label: "Under Investigation",
      },
      pending_hearing: {
        color: "bg-blue-100 text-blue-800",
        label: "Pending Hearing",
      },
      pending_decision: {
        color: "bg-purple-100 text-purple-800",
        label: "Pending Decision",
      },
      closed: { color: "bg-green-100 text-green-800", label: "Closed" },
      appealed: { color: "bg-orange-100 text-orange-800", label: "Appealed" },
    };
    const config = statusConfig[status] || statusConfig.open;
    return (
      <span
        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.color}`}
      >
        {config.label}
      </span>
    );
  };

  const getCategoryBadge = (category) => {
    const categoryConfig = {
      misconduct: { color: "bg-red-100 text-red-800", label: "Misconduct" },
      insubordination: {
        color: "bg-orange-100 text-orange-800",
        label: "Insubordination",
      },
      attendance: {
        color: "bg-yellow-100 text-yellow-800",
        label: "Attendance",
      },
      performance: { color: "bg-blue-100 text-blue-800", label: "Performance" },
      harassment: {
        color: "bg-purple-100 text-purple-800",
        label: "Harassment",
      },
      theft: { color: "bg-red-100 text-red-800", label: "Theft" },
      violence: { color: "bg-red-100 text-red-800", label: "Violence" },
      corruption: { color: "bg-red-100 text-red-800", label: "Corruption" },
      other: { color: "bg-gray-100 text-gray-800", label: "Other" },
    };
    const config = categoryConfig[category] || categoryConfig.other;
    return (
      <span
        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.color}`}
      >
        {config.label}
      </span>
    );
  };

  const getSeverityBadge = (severity) => {
    const severityConfig = {
      minor: { color: "bg-green-100 text-green-800", label: "Minor" },
      moderate: { color: "bg-yellow-100 text-yellow-800", label: "Moderate" },
      severe: { color: "bg-red-100 text-red-800", label: "Severe" },
    };
    const config = severityConfig[severity] || severityConfig.moderate;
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

  if (loading && cases.length === 0) {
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
                Disciplinary Management
              </h1>
              <p className="mt-2 text-gray-600">
                Manage disciplinary cases, investigations, and hearings
              </p>
            </div>
            {hasPermission('disciplinary_management', 'create') && (
              <Link
                to="/personnel/disciplinary/create"
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
              >
                <PlusIcon className="h-4 w-4 mr-2" />
                New Case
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
                  <ScaleIcon className="h-6 w-6 text-red-400" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">
                      Total Cases
                    </dt>
                    <dd className="text-lg font-medium text-gray-900">
                      {stats.totalCases || 0}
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
                  <ClockIcon className="h-6 w-6 text-yellow-400" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">
                      Open Cases
                    </dt>
                    <dd className="text-lg font-medium text-gray-900">
                      {stats.openCases || 0}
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
                  <CheckCircleIcon className="h-6 w-6 text-green-400" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">
                      Closed Cases
                    </dt>
                    <dd className="text-lg font-medium text-gray-900">
                      {stats.closedCases || 0}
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
                  <UserGroupIcon className="h-6 w-6 text-purple-400" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">
                      Active Investigations
                    </dt>
                    <dd className="text-lg font-medium text-gray-900">
                      {stats.activeInvestigations || 0}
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
                className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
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
                    placeholder="Search cases by case number, employee name, or description..."
                    className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                Search
              </button>
            </form>

            {showFilters && (
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Category
                  </label>
                  <select
                    value={filters.category}
                    onChange={(e) =>
                      setFilters({ ...filters, category: e.target.value })
                    }
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="">All Categories</option>
                    <option value="misconduct">Misconduct</option>
                    <option value="insubordination">Insubordination</option>
                    <option value="attendance">Attendance</option>
                    <option value="performance">Performance</option>
                    <option value="harassment">Harassment</option>
                    <option value="theft">Theft</option>
                    <option value="violence">Violence</option>
                    <option value="corruption">Corruption</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Severity
                  </label>
                  <select
                    value={filters.severity}
                    onChange={(e) =>
                      setFilters({ ...filters, severity: e.target.value })
                    }
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="">All Severities</option>
                    <option value="minor">Minor</option>
                    <option value="moderate">Moderate</option>
                    <option value="severe">Severe</option>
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
                    <option value="open">Open</option>
                    <option value="under_investigation">
                      Under Investigation
                    </option>
                    <option value="pending_hearing">Pending Hearing</option>
                    <option value="pending_decision">Pending Decision</option>
                    <option value="closed">Closed</option>
                    <option value="appealed">Appealed</option>
                  </select>
                </div>
                <div className="flex items-end sm:col-span-3">
                  <button
                    onClick={clearFilters}
                    className="w-full inline-flex items-center justify-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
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
                  Error loading disciplinary data
                </h3>
                <div className="mt-2 text-sm text-red-700">
                  <p>{error}</p>
                </div>
                <div className="mt-4">
                  <button
                    onClick={fetchData}
                    className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-red-700 bg-red-100 hover:bg-red-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                  >
                    Try Again
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Cases Table */}
        <div className="bg-white shadow rounded-lg">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">
              Disciplinary Cases ({cases.length} cases)
            </h3>
          </div>

          {loading ? (
            <div className="flex justify-center items-center py-12">
              <LoadingSpinner />
            </div>
          ) : cases.length === 0 ? (
            <div className="text-center py-12">
              <ScaleIcon className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">
                {error ? "No cases found" : "No disciplinary cases"}
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                {error
                  ? "There was an error loading disciplinary cases."
                  : "Get started by creating a new disciplinary case."}
              </p>
              {!error && (
                hasPermission('disciplinary_management', 'create') && (
                <div className="mt-6">
                  <Link
                    to="/personnel/disciplinary/create"
                    className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                  >
                    <PlusIcon className="h-4 w-4 mr-2" />
                    New Case
                  </Link>
                </div>
                )
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Case
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Employee
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Category
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Severity
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Incident Date
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {cases.map((caseItem) => (
                    <tr key={caseItem.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-10 w-10">
                            <div className="h-10 w-10 rounded-full bg-red-100 flex items-center justify-center">
                              <ShieldExclamationIcon className="h-5 w-5 text-red-600" />
                            </div>
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">
                              {caseItem.caseNumber}
                            </div>
                            <div className="text-sm text-gray-500">
                              {caseItem.description?.substring(0, 50)}...
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <UserIcon className="h-4 w-4 mr-2 text-gray-400" />
                          <span className="text-sm text-gray-900">
                            {caseItem.employee?.firstName}{" "}
                            {caseItem.employee?.lastName}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {getCategoryBadge(caseItem.category)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {getSeverityBadge(caseItem.severity)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {getStatusBadge(caseItem.status)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {formatDate(caseItem.incidentDate)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex items-center justify-end space-x-2">
                          {hasPermission('disciplinary_management', 'read') && (
                            <Link
                              to={`/personnel/disciplinary/${caseItem.id}`}
                              className="text-blue-600 hover:text-blue-900 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                              title="View Details"
                            >
                              <EyeIcon className="h-4 w-4" />
                            </Link>
                          )}
                          {hasPermission('disciplinary_management', 'update') && (
                            <Link
                              to={`/personnel/disciplinary/${caseItem.id}/edit`}
                              className="text-indigo-600 hover:text-indigo-900 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                              title="Edit Case"
                            >
                              <PencilIcon className="h-4 w-4" />
                            </Link>
                          )}
                          {hasPermission('disciplinary_management', 'delete') && (
                            <button
                              onClick={() =>
                                setDeleteDialog({ show: true, item: caseItem })
                              }
                              className="text-red-600 hover:text-red-900 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                              title="Delete Case"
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
          onClose={() => setDeleteDialog({ show: false, item: null })}
          onConfirm={handleDelete}
          title="Delete Disciplinary Case"
          message={`Are you sure you want to delete case "${deleteDialog.item?.caseNumber}"? This action cannot be undone.`}
          confirmText="Delete"
          confirmColor="red"
        />
      </div>
    </div>
  );
};

export default DisciplinaryManagement;
