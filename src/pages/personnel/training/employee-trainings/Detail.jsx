import React, { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { toast } from "react-hot-toast";
import { usePermissions } from "../../../../hooks/usePermissions";
import {
  ArrowLeftIcon,
  UserGroupIcon,
  CalendarIcon,
  MapPinIcon,
  CheckCircleIcon,
  XCircleIcon,
  ClockIcon,
  AcademicCapIcon,
  PencilIcon,
  TrashIcon,
} from "@heroicons/react/24/outline";
import { trainingAPI } from "../../../../api/training";
import { LoadingSpinner, ConfirmDialog, Input } from "../../../../components/shared";

const EmployeeTrainingDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const { hasPermission } = usePermissions();
  const [loading, setLoading] = useState(true);
  const [enrollment, setEnrollment] = useState(null);
  const [deleteDialog, setDeleteDialog] = useState({
    show: false,
  });

  useEffect(() => {
    fetchEnrollment();
  }, [id]);

  const fetchEnrollment = async () => {
    try {
      setLoading(true);
      const response = await trainingAPI.getEnrollmentById(id);
      setEnrollment(response.data.enrollment);
    } catch (error) {
      console.error("Error fetching enrollment:", error);
      toast.error("Failed to load enrollment details");
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async () => {
    try {
      await trainingAPI.approveEnrollment(id, {
        approvalNotes: "Approved by HR",
      });
      toast.success("Enrollment approved successfully");
      fetchEnrollment();
    } catch (error) {
      console.error("Error approving enrollment:", error);
      toast.error("Failed to approve enrollment");
    }
  };

  const handleReject = async () => {
    try {
      await trainingAPI.rejectEnrollment(id, {
        rejectionReason: "Rejected by HR",
      });
      toast.success("Enrollment rejected successfully");
      fetchEnrollment();
    } catch (error) {
      console.error("Error rejecting enrollment:", error);
      toast.error("Failed to reject enrollment");
    }
  };

  const handleDelete = async () => {
    try {
      await trainingAPI.deleteEnrollment(id);
      toast.success("Enrollment deleted successfully");
      navigate("/personnel/training/employee-trainings");
    } catch (error) {
      console.error("Error deleting enrollment:", error);
      toast.error("Failed to delete enrollment");
    } finally {
      setDeleteDialog({ show: false });
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      pending: { color: "bg-yellow-100 text-yellow-800", label: "Pending" },
      approved: { color: "bg-green-100 text-green-800", label: "Approved" },
      rejected: { color: "bg-red-100 text-red-800", label: "Rejected" },
      in_progress: { color: "bg-blue-100 text-blue-800", label: "In Progress" },
      completed: { color: "bg-green-100 text-green-800", label: "Completed" },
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

  const formatDateTime = (dateString) => {
    if (!dateString) return "Not specified";
    try {
      return new Date(dateString).toLocaleString();
    } catch (error) {
      return "Invalid date";
    }
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  if (!enrollment) {
    return (
      <div className="text-center py-12">
        <div className="text-red-600 mb-4">
          <UserGroupIcon className="h-12 w-12 mx-auto" />
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">
          Enrollment Not Found
        </h3>
        <p className="text-gray-600 mb-4">
          The requested enrollment could not be found.
        </p>
        <button
          onClick={() => navigate("/personnel/training/employee-trainings")}
          className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700"
        >
          <ArrowLeftIcon className="h-4 w-4 mr-2" />
          Back to Employee Trainings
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
            onClick={() => navigate("/personnel/training/employee-trainings")}
            className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ArrowLeftIcon className="h-5 w-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Training Enrollment Details
            </h1>
            <p className="text-gray-600">
              {enrollment.employee?.firstName} {enrollment.employee?.lastName} - {enrollment.session?.title}
            </p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          {getStatusBadge(enrollment.status)}
          <UserGroupIcon className="h-6 w-6 text-blue-600" />
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          {enrollment.status === "pending" && (
            <>
              <button
                onClick={handleApprove}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
              >
                <CheckCircleIcon className="h-4 w-4 mr-2" />
                Approve
              </button>
              <button
                onClick={handleReject}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
              >
                <XCircleIcon className="h-4 w-4 mr-2" />
                Reject
              </button>
            </>
          )}
        </div>
        <div className="flex items-center space-x-3">
          {hasPermission('personnel_management', 'update') && (
            <Link
              to={`/personnel/training/employee-trainings/${id}/edit`}
              className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md shadow-sm text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              <PencilIcon className="h-4 w-4 mr-2" />
              Edit
            </Link>
          )}
          {hasPermission('personnel_management', 'delete') && (
            <button
              onClick={() => setDeleteDialog({ show: true })}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
            >
              <TrashIcon className="h-4 w-4 mr-2" />
              Delete
            </button>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Employee Information */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">Employee Information</h3>
          </div>
          <div className="px-6 py-4 space-y-4">
            <div className="flex items-center space-x-4">
              <div className="flex-shrink-0 h-12 w-12">
                <div className="h-12 w-12 rounded-full bg-blue-100 flex items-center justify-center">
                  <UserGroupIcon className="h-6 w-6 text-blue-600" />
                </div>
              </div>
              <div>
                <h4 className="text-lg font-medium text-gray-900">
                  {enrollment.employee?.firstName} {enrollment.employee?.lastName}
                </h4>
                <p className="text-sm text-gray-500">
                  Employee ID: {enrollment.employee?.employeeId}
                </p>
              </div>
            </div>
            <div className="grid grid-cols-1 gap-4">
              <div>
                <span className="text-sm font-medium text-gray-500">Email:</span>
                <span className="ml-2 text-sm text-gray-900">
                  {enrollment.employee?.email || "N/A"}
                </span>
              </div>
              <div>
                <span className="text-sm font-medium text-gray-500">Department:</span>
                <span className="ml-2 text-sm text-gray-900">
                  {enrollment.employee?.department?.name || "N/A"}
                </span>
              </div>
              <div>
                <span className="text-sm font-medium text-gray-500">Position:</span>
                <span className="ml-2 text-sm text-gray-900">
                  {enrollment.employee?.position?.title || "N/A"}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Training Session Information */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">Training Session</h3>
          </div>
          <div className="px-6 py-4 space-y-4">
            <div className="flex items-center space-x-4">
              <div className="flex-shrink-0 h-12 w-12">
                <div className="h-12 w-12 rounded-full bg-green-100 flex items-center justify-center">
                  <AcademicCapIcon className="h-6 w-6 text-green-600" />
                </div>
              </div>
              <div>
                <h4 className="text-lg font-medium text-gray-900">
                  {enrollment.session?.title}
                </h4>
                <p className="text-sm text-gray-500">
                  {enrollment.session?.course?.title}
                </p>
              </div>
            </div>
            <div className="grid grid-cols-1 gap-4">
              <div>
                <span className="text-sm font-medium text-gray-500">Session Code:</span>
                <span className="ml-2 text-sm text-gray-900">
                  {enrollment.session?.sessionCode || "N/A"}
                </span>
              </div>
              <div>
                <span className="text-sm font-medium text-gray-500">Start Date:</span>
                <span className="ml-2 text-sm text-gray-900">
                  {formatDate(enrollment.session?.startDate)}
                </span>
              </div>
              <div>
                <span className="text-sm font-medium text-gray-500">End Date:</span>
                <span className="ml-2 text-sm text-gray-900">
                  {formatDate(enrollment.session?.endDate)}
                </span>
              </div>
              <div>
                <span className="text-sm font-medium text-gray-500">Location:</span>
                <span className="ml-2 text-sm text-gray-900">
                  {enrollment.session?.location || "N/A"}
                </span>
              </div>
              <div>
                <span className="text-sm font-medium text-gray-500">Status:</span>
                <span className="ml-2 text-sm text-gray-900">
                  {enrollment.session?.status || "N/A"}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Enrollment Details */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">Enrollment Details</h3>
          </div>
          <div className="px-6 py-4 space-y-4">
            <div className="grid grid-cols-1 gap-4">
              <div>
                <span className="text-sm font-medium text-gray-500">Enrollment Date:</span>
                <span className="ml-2 text-sm text-gray-900">
                  {formatDateTime(enrollment.enrollmentDate)}
                </span>
              </div>
              <div>
                <span className="text-sm font-medium text-gray-500">Status:</span>
                <span className="ml-2">
                  {getStatusBadge(enrollment.status)}
                </span>
              </div>
              {enrollment.approvalDate && (
                <div>
                  <span className="text-sm font-medium text-gray-500">Approval Date:</span>
                  <span className="ml-2 text-sm text-gray-900">
                    {formatDateTime(enrollment.approvalDate)}
                  </span>
                </div>
              )}
              {enrollment.approvedByUser && (
                <div>
                  <span className="text-sm font-medium text-gray-500">Approved By:</span>
                  <span className="ml-2 text-sm text-gray-900">
                    {enrollment.approvedByUser.firstName} {enrollment.approvedByUser.lastName}
                  </span>
                </div>
              )}
              {enrollment.rejectionDate && (
                <div>
                  <span className="text-sm font-medium text-gray-500">Rejection Date:</span>
                  <span className="ml-2 text-sm text-gray-900">
                    {formatDateTime(enrollment.rejectionDate)}
                  </span>
                </div>
              )}
              {enrollment.rejectedByUser && (
                <div>
                  <span className="text-sm font-medium text-gray-500">Rejected By:</span>
                  <span className="ml-2 text-sm text-gray-900">
                    {enrollment.rejectedByUser.firstName} {enrollment.rejectedByUser.lastName}
                  </span>
                </div>
              )}
              {enrollment.completionDate && (
                <div>
                  <span className="text-sm font-medium text-gray-500">Completion Date:</span>
                  <span className="ml-2 text-sm text-gray-900">
                    {formatDateTime(enrollment.completionDate)}
                  </span>
                </div>
              )}
              {enrollment.score && (
                <div>
                  <span className="text-sm font-medium text-gray-500">Score:</span>
                  <span className="ml-2 text-sm text-gray-900">
                    {enrollment.score}%
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Notes and Feedback */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">Notes & Feedback</h3>
          </div>
          <div className="px-6 py-4 space-y-4">
            {enrollment.notes && (
              <div>
                <span className="text-sm font-medium text-gray-500">Enrollment Notes:</span>
                <p className="mt-1 text-sm text-gray-900">{enrollment.notes}</p>
              </div>
            )}
            {enrollment.approvalNotes && (
              <div>
                <span className="text-sm font-medium text-gray-500">Approval Notes:</span>
                <p className="mt-1 text-sm text-gray-900">{enrollment.approvalNotes}</p>
              </div>
            )}
            {enrollment.rejectionReason && (
              <div>
                <span className="text-sm font-medium text-gray-500">Rejection Reason:</span>
                <p className="mt-1 text-sm text-gray-900">{enrollment.rejectionReason}</p>
              </div>
            )}
            {enrollment.feedback && (
              <div>
                <span className="text-sm font-medium text-gray-500">Employee Feedback:</span>
                <p className="mt-1 text-sm text-gray-900">{enrollment.feedback}</p>
              </div>
            )}
            {enrollment.instructorFeedback && (
              <div>
                <span className="text-sm font-medium text-gray-500">Instructor Feedback:</span>
                <p className="mt-1 text-sm text-gray-900">{enrollment.instructorFeedback}</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={deleteDialog.show}
        onClose={() => setDeleteDialog({ show: false })}
        onConfirm={handleDelete}
        title="Delete Training Enrollment"
        message={`Are you sure you want to delete the enrollment for ${
          enrollment.employee?.firstName
        } ${enrollment.employee?.lastName}? This action cannot be undone.`}
        confirmText="Delete"
        confirmColor="red"
      />
    </div>
  );
};

export default EmployeeTrainingDetail;
