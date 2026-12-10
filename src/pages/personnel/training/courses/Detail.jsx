import React, { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { toast } from "react-hot-toast";
import { usePermissions } from "../../../../hooks/usePermissions";
import {
  ArrowLeftIcon,
  PencilIcon,
  TrashIcon,
  BookOpenIcon,
  ClockIcon,
  UserGroupIcon,
  AcademicCapIcon,
  CheckCircleIcon,
  XCircleIcon,
  CalendarIcon,
  MapPinIcon,
} from "@heroicons/react/24/outline";
import { trainingAPI } from "../../../../api/training";
import { LoadingSpinner, ConfirmDialog, Input } from "../../../../components/shared";

const CourseDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const { hasPermission } = usePermissions();
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    fetchCourse();
  }, [id]);

  const fetchCourse = async () => {
    try {
      setLoading(true);
      const response = await trainingAPI.getCourse(id);
      setCourse(response.data);
    } catch (error) {
      console.error("Error fetching course:", error);
      setError(error.response?.data?.message || "Failed to load course");
      toast.error("Failed to load course details");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    try {
      setDeleting(true);
      await trainingAPI.deleteCourse(id);
      toast.success("Course deleted successfully");
      navigate("/personnel/training");
    } catch (error) {
      console.error("Error deleting course:", error);
      toast.error(error.response?.data?.message || "Failed to delete course");
    } finally {
      setDeleting(false);
      setShowDeleteDialog(false);
    }
  };

  const handleEdit = () => {
    navigate(`/personnel/training/courses/${id}/edit`);
  };

  const handleBack = () => {
    navigate("/personnel/training");
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      active: { color: "bg-green-100 text-green-800", icon: CheckCircleIcon },
      inactive: { color: "bg-red-100 text-red-800", icon: XCircleIcon },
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

  const getCategoryBadge = (category) => {
    const colors = [
      "bg-blue-100 text-blue-800",
      "bg-purple-100 text-purple-800",
      "bg-green-100 text-green-800",
      "bg-yellow-100 text-yellow-800",
      "bg-red-100 text-red-800",
    ];
    const color = colors[Math.floor(Math.random() * colors.length)];
    return (
      <span
        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${color}`}
      >
        {category}
      </span>
    );
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  if (error || !course) {
    return (
      <div className="text-center py-12">
        <div className="text-red-600 mb-4">
          <BookOpenIcon className="h-12 w-12 mx-auto" />
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">
          Course Not Found
        </h3>
        <p className="text-gray-600 mb-4">
          {error || "The requested course could not be found."}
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
            <h1 className="text-2xl font-bold text-gray-900">{course.title}</h1>
            <p className="text-gray-600">Course Code: {course.code}</p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          {getStatusBadge(course.is_active ? "active" : "inactive")}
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

      {/* Course Information */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Basic Information */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Course Information
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Description
                </label>
                <p className="mt-1 text-sm text-gray-900">
                  {course.description}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Category
                  </label>
                  <div className="mt-1">
                    {getCategoryBadge(course.category?.name || course.category)}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Level
                  </label>
                  <p className="mt-1 text-sm text-gray-900">
                    {course.level?.name || course.level}
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Duration
                  </label>
                  <div className="mt-1 flex items-center text-sm text-gray-900">
                    <ClockIcon className="h-4 w-4 mr-1" />
                    {course.duration_hours} hours
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Max Participants
                  </label>
                  <div className="mt-1 flex items-center text-sm text-gray-900">
                    <UserGroupIcon className="h-4 w-4 mr-1" />
                    {course.max_participants || "Unlimited"}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Course Content */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Course Content
            </h3>
            <div className="space-y-4">
              {course.prerequisites && (
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Prerequisites
                  </label>
                  <p className="mt-1 text-sm text-gray-900">
                    {course.prerequisites}
                  </p>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Learning Objectives
                </label>
                <p className="mt-1 text-sm text-gray-900">
                  {course.learning_objectives}
                </p>
              </div>

              {course.course_materials && (
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Course Materials
                  </label>
                  <p className="mt-1 text-sm text-gray-900">
                    {course.course_materials}
                  </p>
                </div>
              )}

              {course.assessment_method && (
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Assessment Method
                  </label>
                  <p className="mt-1 text-sm text-gray-900">
                    {course.assessment_method}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Certification */}
          {course.certification_type &&
            course.certification_type !== "none" && (
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">
                  Certification
                </h3>
                <div className="flex items-center">
                  <AcademicCapIcon className="h-6 w-6 text-blue-600 mr-3" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      {course.certification_type.charAt(0).toUpperCase() +
                        course.certification_type.slice(1)}
                    </p>
                    <p className="text-sm text-gray-600">
                      Upon successful completion
                    </p>
                  </div>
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
                <span className="text-sm text-gray-600">Total Sessions</span>
                <span className="text-sm font-medium text-gray-900">
                  {course.training_sessions?.length || 0}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Active Sessions</span>
                <span className="text-sm font-medium text-gray-900">
                  {course.training_sessions?.filter(
                    (s) => s.status === "active"
                  ).length || 0}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Total Enrollments</span>
                <span className="text-sm font-medium text-gray-900">
                  {course.training_sessions?.reduce(
                    (total, session) =>
                      total + (session.employee_trainings?.length || 0),
                    0
                  ) || 0}
                </span>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Actions</h3>
            <div className="space-y-3">
              <Link
                to={`/personnel/training/sessions/create?courseId=${course.id}`}
                className="w-full flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700"
              >
                <BookOpenIcon className="h-4 w-4 mr-2" />
                Create Session
              </Link>
              <Link
                to={`/personnel/training/sessions?courseId=${course.id}`}
                className="w-full flex items-center justify-center px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
              >
                <CalendarIcon className="h-4 w-4 mr-2" />
                View Sessions
              </Link>
            </div>
          </div>

          {/* Course Details */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Course Details
            </h3>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-gray-500 uppercase tracking-wide">
                  Created
                </label>
                <p className="mt-1 text-sm text-gray-900">
                  {new Date(course.created_at).toLocaleDateString()}
                </p>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 uppercase tracking-wide">
                  Last Updated
                </label>
                <p className="mt-1 text-sm text-gray-900">
                  {new Date(course.updated_at).toLocaleDateString()}
                </p>
              </div>
              {course.created_by_user && (
                <div>
                  <label className="block text-xs font-medium text-gray-500 uppercase tracking-wide">
                    Created By
                  </label>
                  <p className="mt-1 text-sm text-gray-900">
                    {course.created_by_user.first_name}{" "}
                    {course.created_by_user.last_name}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Recent Sessions */}
      {course.training_sessions && course.training_sessions.length > 0 && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">
              Recent Sessions
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Session
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Location
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Enrollments
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {course.training_sessions.slice(0, 5).map((session) => (
                  <tr key={session.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <Link
                        to={`/personnel/training/sessions/${session.id}`}
                        className="text-sm font-medium text-blue-600 hover:text-blue-900"
                      >
                        {session.title}
                      </Link>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {new Date(session.start_date).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {session.location}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getStatusBadge(session.status)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {session.employee_trainings?.length || 0}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {course.training_sessions.length > 5 && (
            <div className="px-6 py-3 border-t border-gray-200">
              <Link
                to={`/personnel/training/sessions?courseId=${course.id}`}
                className="text-sm text-blue-600 hover:text-blue-900"
              >
                View all {course.training_sessions.length} sessions →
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
        title="Delete Course"
        message={`Are you sure you want to delete "${course.title}"? This action cannot be undone.`}
        confirmText="Delete"
        confirmVariant="danger"
        loading={deleting}
      />
    </div>
  );
};

export default CourseDetail;
