import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { toast } from "react-hot-toast";
import {
  ArrowLeftIcon,
  PencilIcon,
  TrashIcon,
  UserGroupIcon,
  BuildingOfficeIcon,
  BuildingOffice2Icon,
  CalendarIcon,
  ClockIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  XCircleIcon,
  ChartBarIcon,
} from "@heroicons/react/24/outline";
import { kpiAPI } from "../../../api/kpi";
import { LoadingSpinner, ConfirmDialog , Input, TextArea } from "../../../components/shared";

const KPIDetail = () => {
  const { id } = useParams();
  const { user } = useSelector((state) => state.auth);
  const [kpi, setKpi] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deleteDialog, setDeleteDialog] = useState({
    show: false,
  });

  useEffect(() => {
    if (id) {
      fetchKPI();
    }
  }, [id]);

  const fetchKPI = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await kpiAPI.getKPI(id);
      setKpi(response.data?.project);
    } catch (error) {
      console.error("Error fetching KPI:", error);
      setError("Failed to load KPI details. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    try {
      await kpiAPI.deleteKPI(id);
      toast.success("KPI deleted successfully");
      window.location.href = "/personnel/kpi";
    } catch (error) {
      console.error("Error deleting KPI:", error);
      toast.error("Failed to delete KPI. Please try again.");
    } finally {
      setDeleteDialog({ show: false });
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      active: { color: "bg-green-100 text-green-800", icon: CheckCircleIcon },
      inactive: { color: "bg-gray-100 text-gray-800", icon: XCircleIcon },
      pending: { color: "bg-yellow-100 text-yellow-800", icon: ClockIcon },
      completed: { color: "bg-blue-100 text-blue-800", icon: CheckCircleIcon },
      cancelled: { color: "bg-red-100 text-red-800", icon: XCircleIcon },
      not_started: { color: "bg-gray-100 text-gray-800", icon: ClockIcon },
      in_progress: { color: "bg-blue-100 text-blue-800", icon: ClockIcon },
    };
    const config = statusConfig[status] || statusConfig.active;
    const Icon = config.icon;

    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.color}`}>
        <Icon className="h-3 w-3 mr-1" />
        {status?.replace('_', ' ').toUpperCase()}
      </span>
    );
  };

  const getPriorityBadge = (priority) => {
    const priorityConfig = {
      low: { color: "bg-green-100 text-green-800" },
      medium: { color: "bg-yellow-100 text-yellow-800" },
      high: { color: "bg-red-100 text-red-800" },
      urgent: { color: "bg-red-100 text-red-800" },
    };
    const config = priorityConfig[priority] || priorityConfig.medium;

    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.color}`}>
        {priority?.toUpperCase()}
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

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <LoadingSpinner />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <ExclamationTriangleIcon className="mx-auto h-12 w-12 text-red-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">Error loading KPI</h3>
          <p className="mt-1 text-sm text-gray-500">{error}</p>
          <div className="mt-6">
            <button
              onClick={fetchKPI}
              className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!kpi) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <ChartBarIcon className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">KPI not found</h3>
          <p className="mt-1 text-sm text-gray-500">
            The KPI you're looking for doesn't exist or has been deleted.
          </p>
          <div className="mt-6">
            <Link
              to="/personnel/kpi"
              className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              Back to KPIs
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <Link
                to="/personnel/kpi"
                className="mr-4 p-2 text-gray-400 hover:text-gray-600 transition-colors"
              >
                <ArrowLeftIcon className="h-6 w-6" />
              </Link>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  {kpi.title}
                </h1>
                <p className="mt-2 text-gray-600">
                  Key Performance Indicator Details
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <Link
                to={`/personnel/kpi/${kpi.id}/edit`}
                className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                <PencilIcon className="h-4 w-4 mr-2" />
                Edit
              </Link>
              <button
                onClick={() => setDeleteDialog({ show: true })}
                className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
              >
                <TrashIcon className="h-4 w-4 mr-2" />
                Delete
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Description */}
            <div className="bg-white shadow rounded-lg">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-medium text-gray-900">Description</h3>
              </div>
              <div className="px-6 py-4">
                <p className="text-gray-700 whitespace-pre-wrap">
                  {kpi.description || "No description provided."}
                </p>
              </div>
            </div>

            {/* Status & Priority */}
            <div className="bg-white shadow rounded-lg">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-medium text-gray-900">Status & Priority</h3>
              </div>
              <div className="px-6 py-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-sm font-medium text-gray-500">Status</label>
                    <div className="mt-1">
                      {getStatusBadge(kpi.status)}
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-500">Priority</label>
                    <div className="mt-1">
                      {getPriorityBadge(kpi.priority)}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Timeline */}
            <div className="bg-white shadow rounded-lg">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-medium text-gray-900">Timeline</h3>
              </div>
              <div className="px-6 py-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-sm font-medium text-gray-500">Start Date</label>
                    <div className="mt-1 flex items-center">
                      <CalendarIcon className="h-4 w-4 text-gray-400 mr-2" />
                      <span className="text-gray-900">{formatDate(kpi.startDate)}</span>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-500">End Date</label>
                    <div className="mt-1 flex items-center">
                      <CalendarIcon className="h-4 w-4 text-gray-400 mr-2" />
                      <span className="text-gray-900">{formatDate(kpi.endDate)}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-8">
            {/* Assignment & Scope */}
            <div className="bg-white shadow rounded-lg">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-medium text-gray-900">Assignment & Scope</h3>
              </div>
              <div className="px-6 py-4 space-y-4">
                {kpi.agency && (
                  <div>
                    <label className="block text-sm font-medium text-gray-500">Agency</label>
                    <div className="mt-1 flex items-center">
                      <BuildingOfficeIcon className="h-4 w-4 text-gray-400 mr-2" />
                      <span className="text-gray-900">{kpi.agency.name}</span>
                    </div>
                  </div>
                )}
                
                {kpi.department && (
                  <div>
                    <label className="block text-sm font-medium text-gray-500">Department</label>
                    <div className="mt-1 flex items-center">
                      <BuildingOffice2Icon className="h-4 w-4 text-gray-400 mr-2" />
                      <span className="text-gray-900">{kpi.department.name}</span>
                    </div>
                  </div>
                )}

                {kpi.assignedEmployee && (
                  <div>
                    <label className="block text-sm font-medium text-gray-500">KPI Lead</label>
                    <div className="mt-1 flex items-center">
                      <UserGroupIcon className="h-4 w-4 text-gray-400 mr-2" />
                      <span className="text-gray-900">
                        {kpi.assignedEmployee.firstName} {kpi.assignedEmployee.lastName}
                      </span>
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-gray-500">Assigned Employees</label>
                  <div className="mt-1 flex items-center">
                    <UserGroupIcon className="h-4 w-4 text-gray-400 mr-2" />
                    <span className="text-gray-900">
                      {kpi.assignments?.length || 0} employees assigned
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Project Information */}
            <div className="bg-white shadow rounded-lg">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-medium text-gray-900">KPI Information</h3>
              </div>
              <div className="px-6 py-4 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-500">Type</label>
                  <div className="mt-1">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                      {kpi.projectType?.replace('_', ' ').toUpperCase()}
                    </span>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-500">Created</label>
                  <div className="mt-1 flex items-center">
                    <ClockIcon className="h-4 w-4 text-gray-400 mr-2" />
                    <span className="text-gray-900">{formatDate(kpi.createdAt)}</span>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-500">Last Updated</label>
                  <div className="mt-1 flex items-center">
                    <ClockIcon className="h-4 w-4 text-gray-400 mr-2" />
                    <span className="text-gray-900">{formatDate(kpi.updatedAt)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Delete Confirmation Dialog */}
        <ConfirmDialog
          isOpen={deleteDialog.show}
          onClose={() => setDeleteDialog({ show: false })}
          onConfirm={handleDelete}
          title="Delete KPI"
          message={`Are you sure you want to delete "${kpi.title}"? This action cannot be undone.`}
          confirmText="Delete"
          confirmColor="red"
        />
      </div>
    </div>
  );
};

export default KPIDetail;
