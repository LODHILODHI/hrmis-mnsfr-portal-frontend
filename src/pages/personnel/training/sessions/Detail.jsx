import React, { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { toast } from "react-hot-toast";
import { usePermissions } from "../../../../hooks/usePermissions";
import {
  ArrowLeftIcon,
  PencilIcon,
  TrashIcon,
  CalendarIcon,
  ClockIcon,
  UserGroupIcon,
  MapPinIcon,
  CheckCircleIcon,
  XCircleIcon,
  UserIcon,
  AcademicCapIcon,
} from "@heroicons/react/24/outline";
import { trainingAPI } from "../../../../api/training";
import { LoadingSpinner, ConfirmDialog, Input } from "../../../../components/shared";

const SessionDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const { hasPermission } = usePermissions();
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    fetchSession();
  }, [id]);

  const fetchSession = async () => {
    try {
      setLoading(true);
      const response = await trainingAPI.getSession(id);
      setSession(response.data);
    } catch (error) {
      console.error("Error fetching session:", error);
      setError(error.response?.data?.message || "Failed to load session");
      toast.error("Failed to load session details");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    try {
      setDeleting(true);
      await trainingAPI.deleteSession(id);
      toast.success("Training session deleted successfully");
      navigate("/personnel/training");
    } catch (error) {
      console.error("Error deleting session:", error);
      toast.error(error.response?.data?.message || "Failed to delete session");
    } finally {
      setDeleting(false);
      setShowDeleteDialog(false);
    }
  };

  const handleEdit = () => {
    navigate(`/personnel/training/sessions/${id}/edit`);
  };

  const handleBack = () => {
    navigate("/personnel/training");
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      active: { color: "bg-green-100 text-green-800", icon: CheckCircleIcon },
      inactive: { color: "bg-red-100 text-red-800", icon: XCircleIcon },
      completed: { color: "bg-blue-100 text-blue-800", icon: CheckCircleIcon },
      cancelled: { color: "bg-gray-100 text-gray-800", icon: XCircleIcon },
    };
    const config = statusConfig[status] || statusConfig.inactive;
    const Icon = config.icon;
    return (
      <span
        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.color}`}
      >
        <Icon className="h-3 w-3 mr-1" />
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  if (error || !session) {
    return (
      <div className="text-center py-12">
        <div className="text-red-600 mb-4">
          <CalendarIcon className="h-12 w-12 mx-auto" />
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">
          Session Not Found
        </h3>
        <p className="text-gray-600 mb-4">
          {error || "The requested session could not be found."}
        </p>
        <button
          onClick={handleBack}
          className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700"
        >
          <ArrowLeftIcon className="h-4 w-4 mr-2" />
          Back to Training
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <button
            onClick={handleBack}
            className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ArrowLeftIcon className="h-5 w-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {session.title}
            </h1>
            <p className="text-gray-600">
              {session.course?.title} - {session.course?.code}
            </p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          {getStatusBadge(session.status)}
          {hasPermission('personnel_management', 'update') && (
            <button
              onClick={handleEdit}
              className="flex items-center px-3 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
            >
              <PencilIcon className="h-4 w-4 mr-2" />
              Edit
            </button>
          )}
          {hasPermission('personnel_management', 'delete') && (
            <button
              onClick={() => setShowDeleteDialog(true)}
              className="flex items-center px-3 py-2 text-sm font-medium text-red-700 bg-white border border-red-300 rounded-md hover:bg-red-50"
            >
              <TrashIcon className="h-4 w-4 mr-2" />
              Delete
            </button>
          )}
        </div>
      </div>

      {/* Session Information */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Basic Information */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Session Information
            </h3>
            <div className="space-y-4">
              {session.description && (
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Description
                  </label>
                  <p className="mt-1 text-sm text-gray-900">
                    {session.description}
                  </p>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Start Date
                  </label>
                  <div className="mt-1 flex items-center text-sm text-gray-900">
                    <CalendarIcon className="h-4 w-4 mr-1" />
                    {new Date(session.start_date).toLocaleDateString()}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    End Date
                  </label>
                  <div className="mt-1 flex items-center text-sm text-gray-900">
                    <CalendarIcon className="h-4 w-4 mr-1" />
                    {new Date(session.end_date).toLocaleDateString()}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Start Time
                  </label>
                  <div className="mt-1 flex items-center text-sm text-gray-900">
                    <ClockIcon className="h-4 w-4 mr-1" />
                    {session.start_time}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    End Time
                  </label>
                  <div className="mt-1 flex items-center text-sm text-gray-900">
                    <ClockIcon className="h-4 w-4 mr-1" />
                    {session.end_time}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Location and Instructor */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Location & Instructor
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Location
                </label>
                <div className="mt-1 flex items-center text-sm text-gray-900">
                  <MapPinIcon className="h-4 w-4 mr-1" />
                  {session.location}
                </div>
              </div>

              {session.instructor && (
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Instructor
                  </label>
                  <div className="mt-1 flex items-center text-sm text-gray-900">
                    <UserIcon className="h-4 w-4 mr-1" />
                    {session.instructor.first_name}{" "}
                    {session.instructor.last_name}
                  </div>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Max Participants
                </label>
                <div className="mt-1 flex items-center text-sm text-gray-900">
                  <UserGroupIcon className="h-4 w-4 mr-1" />
                  {session.max_participants || "Unlimited"}
                </div>
              </div>
            </div>
          </div>

          {/* Session Details */}
          {(session.objectives || session.materials_required) && (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                Session Details
              </h3>
              <div className="space-y-4">
                {session.objectives && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Session Objectives
                    </label>
                    <p className="mt-1 text-sm text-gray-900">
                      {session.objectives}
                    </p>
                  </div>
                )}

                {session.materials_required && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Materials Required
                    </label>
                    <p className="mt-1 text-sm text-gray-900">
                      {session.materials_required}
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Quick Stats */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Quick Stats
            </h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Total Enrollments</span>
                <span className="text-sm font-medium text-gray-900">
                  {session.employee_trainings?.length || 0}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Completed</span>
                <span className="text-sm font-medium text-gray-900">
                  {session.employee_trainings?.filter(
                    (e) => e.status === "completed"
                  ).length || 0}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">In Progress</span>
                <span className="text-sm font-medium text-gray-900">
                  {session.employee_trainings?.filter(
                    (e) => e.status === "in_progress"
                  ).length || 0}
                </span>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Actions</h3>
            <div className="space-y-3">
              <Link
                to={`/personnel/training/sessions/${session.id}/enrollments`}
                className="w-full flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700"
              >
                <UserGroupIcon className="h-4 w-4 mr-2" />
                Manage Enrollments
              </Link>
              <Link
                to={`/personnel/training/courses/${session.course_id}`}
                className="w-full flex items-center justify-center px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
              >
                <AcademicCapIcon className="h-4 w-4 mr-2" />
                View Course
              </Link>
            </div>
          </div>

          {/* Session Details */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Session Details
            </h3>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-gray-500 uppercase tracking-wide">
                  Created
                </label>
                <p className="mt-1 text-sm text-gray-900">
                  {new Date(session.created_at).toLocaleDateString()}
                </p>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 uppercase tracking-wide">
                  Last Updated
                </label>
                <p className="mt-1 text-sm text-gray-900">
                  {new Date(session.updated_at).toLocaleDateString()}
                </p>
              </div>
              {session.created_by_user && (
                <div>
                  <label className="block text-xs font-medium text-gray-500 uppercase tracking-wide">
                    Created By
                  </label>
                  <p className="mt-1 text-sm text-gray-900">
                    {session.created_by_user.first_name}{" "}
                    {session.created_by_user.last_name}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Recent Enrollments */}
      {session.employee_trainings && session.employee_trainings.length > 0 && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">
              Recent Enrollments
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Employee
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Enrollment Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Completion Date
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {session.employee_trainings.slice(0, 5).map((enrollment) => (
                  <tr key={enrollment.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {enrollment.employee?.first_name}{" "}
                        {enrollment.employee?.last_name}
                      </div>
                      <div className="text-sm text-gray-500">
                        {enrollment.employee?.employee_id}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getStatusBadge(enrollment.status)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {new Date(
                        enrollment.enrollment_date
                      ).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {enrollment.completion_date
                        ? new Date(
                            enrollment.completion_date
                          ).toLocaleDateString()
                        : "Not completed"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {session.employee_trainings.length > 5 && (
            <div className="px-6 py-3 border-t border-gray-200">
              <Link
                to={`/personnel/training/sessions/${session.id}/enrollments`}
                className="text-sm text-blue-600 hover:text-blue-900"
              >
                View all {session.employee_trainings.length} enrollments →
              </Link>
            </div>
          )}
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={showDeleteDialog}
        onClose={() => setShowDeleteDialog(false)}
        onConfirm={handleDelete}
        title="Delete Session"
        message={`Are you sure you want to delete "${session.title}"? This action cannot be undone.`}
        confirmText="Delete"
        confirmVariant="danger"
        loading={deleting}
      />
    </div>
  );
};

export default SessionDetail;
