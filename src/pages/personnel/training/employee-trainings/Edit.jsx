import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { toast } from "react-hot-toast";
import { usePermissions } from "../../../../hooks/usePermissions";
import {
  ArrowLeftIcon,
  UserGroupIcon,
  CheckIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";
import { trainingAPI } from "../../../../api/training";
import { LoadingSpinner, Input, TextArea } from "../../../../components/shared";

const EditEmployeeTraining = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const { hasPermission } = usePermissions();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [enrollment, setEnrollment] = useState(null);
  const [formData, setFormData] = useState({
    status: "",
    score: "",
    feedback: "",
    instructorFeedback: "",
    notes: "",
  });

  useEffect(() => {
    fetchEnrollment();
  }, [id]);

  const fetchEnrollment = async () => {
    try {
      setLoading(true);
      const response = await trainingAPI.getEnrollmentById(id);
      setEnrollment(response.data.enrollment);
      
      // Populate form data
      setFormData({
        status: response.data.enrollment.status || "",
        score: response.data.enrollment.score || "",
        feedback: response.data.enrollment.feedback || "",
        instructorFeedback: response.data.enrollment.instructorFeedback || "",
        notes: response.data.enrollment.notes || "",
      });
    } catch (error) {
      console.error("Error fetching enrollment:", error);
      toast.error("Failed to load enrollment data");
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      await trainingAPI.updateEnrollment(id, formData);
      toast.success("Employee training updated successfully");
      navigate(`/personnel/training/employee-trainings/${id}`);
    } catch (error) {
      console.error("Error updating enrollment:", error);
      toast.error(error.response?.data?.message || "Failed to update enrollment");
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    navigate(`/personnel/training/employee-trainings/${id}`);
  };

  // Check if user has permission to edit employee trainings
  if (!hasPermission('personnel_management', 'update')) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <XMarkIcon className="mx-auto h-12 w-12 text-red-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">Access Denied</h3>
          <p className="mt-1 text-sm text-gray-500">
            You don't have permission to edit employee training enrollments.
          </p>
          <div className="mt-6">
            <button
              onClick={() => navigate("/personnel/training")}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
            >
              <ArrowLeftIcon className="h-4 w-4 mr-2" />
              Back to Training
            </button>
          </div>
        </div>
      </div>
    );
  }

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
            onClick={handleCancel}
            className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ArrowLeftIcon className="h-5 w-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Edit Training Enrollment
            </h1>
            <p className="text-gray-600">
              {enrollment.employee?.firstName} {enrollment.employee?.lastName} - {enrollment.session?.title}
            </p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <UserGroupIcon className="h-6 w-6 text-blue-600" />
        </div>
      </div>

      {/* Form */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Enrollment Information */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Enrollment Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Employee
                </label>
                <div className="px-3 py-2 bg-gray-50 border border-gray-300 rounded-md">
                  <span className="text-sm text-gray-900">
                    {enrollment.employee?.firstName} {enrollment.employee?.lastName} ({enrollment.employee?.employeeId})
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Training Session
                </label>
                <div className="px-3 py-2 bg-gray-50 border border-gray-300 rounded-md">
                  <span className="text-sm text-gray-900">
                    {enrollment.session?.title} - {enrollment.session?.course?.title}
                  </span>
                </div>
              </div>

              <div>
                <label
                  htmlFor="status"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Status *
                </label>
                <select
                  id="status"
                  name="status"
                  value={formData.status}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Select status</option>
                  <option value="pending">Pending</option>
                  <option value="approved">Approved</option>
                  <option value="rejected">Rejected</option>
                  <option value="in_progress">In Progress</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="score"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Score (%)
                </label>
                <Input
                  type="number"
                  id="score"
                  name="score"
                  value={formData.score}
                  onChange={handleInputChange}
                  min="0"
                  max="100"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter score (0-100)"
                />
              </div>
            </div>
          </div>

          {/* Feedback and Notes */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Feedback & Notes
            </h3>
            <div className="space-y-6">
              <div>
                <label
                  htmlFor="notes"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Enrollment Notes
                </label>
                <TextArea
                  id="notes"
                  name="notes"
                  value={formData.notes}
                  onChange={handleInputChange}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter enrollment notes..."
                />
              </div>

              <div>
                <label
                  htmlFor="feedback"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Employee Feedback
                </label>
                <TextArea
                  id="feedback"
                  name="feedback"
                  value={formData.feedback}
                  onChange={handleInputChange}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter employee feedback..."
                />
              </div>

              <div>
                <label
                  htmlFor="instructorFeedback"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Instructor Feedback
                </label>
                <TextArea
                  id="instructorFeedback"
                  name="instructorFeedback"
                  value={formData.instructorFeedback}
                  onChange={handleInputChange}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter instructor feedback..."
                />
              </div>
            </div>
          </div>

          {/* Enrollment History */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Enrollment History
            </h3>
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="font-medium text-gray-700">Enrollment Date:</span>
                  <span className="ml-2 text-gray-900">
                    {enrollment.enrollmentDate
                      ? new Date(enrollment.enrollmentDate).toLocaleString()
                      : "N/A"}
                  </span>
                </div>
                {enrollment.approvalDate && (
                  <div>
                    <span className="font-medium text-gray-700">Approval Date:</span>
                    <span className="ml-2 text-gray-900">
                      {new Date(enrollment.approvalDate).toLocaleString()}
                    </span>
                  </div>
                )}
                {enrollment.approvedByUser && (
                  <div>
                    <span className="font-medium text-gray-700">Approved By:</span>
                    <span className="ml-2 text-gray-900">
                      {enrollment.approvedByUser.firstName} {enrollment.approvedByUser.lastName}
                    </span>
                  </div>
                )}
                {enrollment.rejectionDate && (
                  <div>
                    <span className="font-medium text-gray-700">Rejection Date:</span>
                    <span className="ml-2 text-gray-900">
                      {new Date(enrollment.rejectionDate).toLocaleString()}
                    </span>
                  </div>
                )}
                {enrollment.rejectedByUser && (
                  <div>
                    <span className="font-medium text-gray-700">Rejected By:</span>
                    <span className="ml-2 text-gray-900">
                      {enrollment.rejectedByUser.firstName} {enrollment.rejectedByUser.lastName}
                    </span>
                  </div>
                )}
                {enrollment.completionDate && (
                  <div>
                    <span className="font-medium text-gray-700">Completion Date:</span>
                    <span className="ml-2 text-gray-900">
                      {new Date(enrollment.completionDate).toLocaleString()}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex items-center justify-end space-x-4 pt-6 border-t border-gray-200">
            <button
              type="button"
              onClick={handleCancel}
              className="flex items-center px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              <XMarkIcon className="h-4 w-4 mr-2" />
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex items-center px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {saving ? (
                <LoadingSpinner size="sm" />
              ) : (
                <CheckIcon className="h-4 w-4 mr-2" />
              )}
              Update Enrollment
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditEmployeeTraining;
