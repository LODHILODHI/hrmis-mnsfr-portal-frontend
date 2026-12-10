import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { jobInventoryAPI } from "../../../api";
import { usePermissions } from "../../../hooks/usePermissions";
import { Button, Alert, Badge } from "../../../components/shared";
import {
  ArrowLeftIcon,
  PencilIcon,
  TrashIcon,
  BriefcaseIcon,
  BuildingOfficeIcon,
  UserGroupIcon,
  CalendarIcon,
} from "@heroicons/react/24/outline";
import { toast } from "react-hot-toast";
import { TextArea } from "../../../components/shared";


const JobInventoryDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const { hasPermission } = usePermissions();
  const [jobInventory, setJobInventory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [newStatus, setNewStatus] = useState("");
  const [statusComments, setStatusComments] = useState("");
  const [updatingStatus, setUpdatingStatus] = useState(false);

  useEffect(() => {
    fetchJobInventory();
  }, [id]);

  const fetchJobInventory = async () => {
    try {
      setLoading(true);
      const response = await jobInventoryAPI.getById(id);
      console.log("Job Inventory Detail Response:", response);
      console.log("Response data:", response.data);
      console.log("Response data.inventory:", response.data.inventory);

      if (response.data && response.data.inventory) {
        setJobInventory(response.data.inventory);
      } else {
        console.error("Invalid response structure:", response);
        setError("Invalid response structure from server");
      }
    } catch (err) {
      console.error("Error fetching job inventory:", err);
      setError(err.response?.data?.message || "Failed to fetch job inventory");
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = () => {
    navigate(`/job-inventory/${id}/edit`);
  };

  const handleDelete = async () => {
    try {
      await jobInventoryAPI.delete(id);
      toast.success("Job inventory deleted successfully!");
      navigate("/job-inventory");
    } catch (err) {
      const errorMessage =
        err.response?.data?.message || "Failed to delete job inventory";
      setError(errorMessage);
      toast.error(errorMessage);
    }
  };

  const handleStatusUpdate = async () => {
    if (!newStatus) {
      setError("Please select a new status");
      toast.error("Please select a new status");
      return;
    }

    try {
      setUpdatingStatus(true);
      await jobInventoryAPI.updateStatus(id, newStatus, statusComments);
      toast.success("Status updated successfully!");
      setShowStatusModal(false);
      setNewStatus("");
      setStatusComments("");
      fetchJobInventory(); // Refresh the data
    } catch (err) {
      const errorMessage =
        err.response?.data?.message || "Failed to update status";
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleBack = () => {
    navigate("/job-inventory");
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      active: { color: "green", text: "Active" },
      inactive: { color: "gray", text: "Inactive" },
      draft: { color: "yellow", text: "Draft" },
      open: { color: "blue", text: "Open" },
      closed: { color: "red", text: "Closed" },
    };
    const config = statusConfig[status] || { color: "gray", text: status };
    return <Badge color={config.color}>{config.text}</Badge>;
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-2 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div className="flex items-center space-x-4">
          <Button
            variant="outline"
            size="sm"
            onClick={handleBack}
            className="flex items-center"
          >
            <ArrowLeftIcon className="h-4 w-4 mr-2" />
            Back to List
          </Button>
        </div>
        <Alert color="red" onClose={() => setError(null)}>
          {error}
        </Alert>
      </div>
    );
  }

  if (!jobInventory) {
    return (
      <div className="space-y-6">
        <div className="flex items-center space-x-4">
          <Button
            variant="outline"
            size="sm"
            onClick={handleBack}
            className="flex items-center"
          >
            <ArrowLeftIcon className="h-4 w-4 mr-2" />
            Back to List
          </Button>
        </div>
        <Alert color="red">Job inventory not found</Alert>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Button
            variant="outline"
            size="sm"
            onClick={handleBack}
            className="flex items-center"
          >
            <ArrowLeftIcon className="h-4 w-4 mr-2" />
            Back to List
          </Button>
          <h1 className="text-2xl font-bold text-gray-900">
            Job Inventory Details
          </h1>
        </div>
        <div className="flex space-x-2">
          {hasPermission('job_management', 'action') && (
            <Button
              variant="outline"
              onClick={() => setShowStatusModal(true)}
              className="flex items-center"
            >
              <CalendarIcon className="h-4 w-4 mr-2" />
              Change Status
            </Button>
          )}
          {hasPermission('job_management', 'update') && (
            <Button
              variant="outline"
              onClick={handleEdit}
              className="flex items-center"
            >
              <PencilIcon className="h-4 w-4 mr-2" />
              Edit
            </Button>
          )}
          {hasPermission('job_management', 'delete') && (
            <Button
              variant="outline"
              color="red"
              onClick={() => setShowDeleteModal(true)}
              className="flex items-center"
            >
              <TrashIcon className="h-4 w-4 mr-2" />
              Delete
            </Button>
          )}
        </div>
      </div>

      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-medium text-gray-900">
              {jobInventory.jobTitle}
            </h2>
            {getStatusBadge(jobInventory.status)}
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* Basic Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex items-start space-x-3">
              <BriefcaseIcon className="h-5 w-5 text-gray-400 mt-1" />
              <div>
                <h3 className="text-sm font-medium text-gray-500">Job Title</h3>
                <p className="text-sm text-gray-900">{jobInventory.jobTitle}</p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <BuildingOfficeIcon className="h-5 w-5 text-gray-400 mt-1" />
              <div>
                <h3 className="text-sm font-medium text-gray-500">
                  Department
                </h3>
                <p className="text-sm text-gray-900">
                  {jobInventory.department?.name || "N/A"}
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <UserGroupIcon className="h-5 w-5 text-gray-400 mt-1" />
              <div>
                <h3 className="text-sm font-medium text-gray-500">Vacancies</h3>
                <p className="text-sm text-gray-900">
                  {jobInventory.vacancies}
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <CalendarIcon className="h-5 w-5 text-gray-400 mt-1" />
              <div>
                <h3 className="text-sm font-medium text-gray-500">Status</h3>
                <div className="flex items-center space-x-2">
                  {getStatusBadge(jobInventory.status)}
                </div>
              </div>
            </div>
          </div>

          {/* Job Description */}
          {jobInventory.description && (
            <div>
              <h3 className="text-sm font-medium text-gray-500 mb-2">
                Job Description
              </h3>
              <div className="bg-gray-50 rounded-md p-4">
                <div 
                  className="text-sm text-gray-900 prose prose-sm max-w-none"
                  dangerouslySetInnerHTML={{ __html: jobInventory.description }}
                />
              </div>
            </div>
          )}

          {/* Requirements */}
          <div>
            <h3 className="text-sm font-medium text-gray-500 mb-2">
              Requirements
            </h3>
            <div className="bg-gray-50 rounded-md p-4">
              <div 
                className="text-sm text-gray-900 prose prose-sm max-w-none"
                dangerouslySetInnerHTML={{ __html: jobInventory.requirements }}
              />
            </div>
          </div>

          {/* Audit Information */}
          <div className="border-t pt-6">
            <h3 className="text-sm font-medium text-gray-500 mb-4">
              Audit Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-2">
                  Created
                </h4>
                <div className="bg-gray-50 rounded-md p-3">
                  <p className="text-sm text-gray-900">
                    {new Date(jobInventory.createdAt).toLocaleDateString()} at{" "}
                    {new Date(jobInventory.createdAt).toLocaleTimeString()}
                  </p>
                  {jobInventory.creator && (
                    <p className="text-xs text-gray-500 mt-1">
                      by {jobInventory.creator.firstName}{" "}
                      {jobInventory.creator.lastName} (
                      {jobInventory.creator.role.name})
                    </p>
                  )}
                </div>
              </div>

              <div>
                <h4 className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-2">
                  Last Updated
                </h4>
                <div className="bg-gray-50 rounded-md p-3">
                  <p className="text-sm text-gray-900">
                    {new Date(jobInventory.updatedAt).toLocaleDateString()} at{" "}
                    {new Date(jobInventory.updatedAt).toLocaleTimeString()}
                  </p>
                  {jobInventory.updater && (
                    <p className="text-xs text-gray-500 mt-1">
                      by {jobInventory.updater.firstName}{" "}
                      {jobInventory.updater.lastName} (
                      {jobInventory.updater.role.name})
                    </p>
                  )}
                </div>
              </div>
              {jobInventory.statusComments && (
              <div>
                <h4 className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-2">Status Comments</h4>
                <div className="bg-gray-50 rounded-md p-3">
                  {jobInventory.statusComments}
                  {jobInventory.statusComments && (
                    <p className="text-xs text-gray-500 mt-1">
                      Comments: {jobInventory.statusComments} {" "}
                       by {jobInventory.updater.firstName}{" "}
                      {jobInventory.updater.lastName} (
                      {jobInventory.updater.role.name})
                    </p>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3 text-center">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                Delete Job Inventory
              </h3>
              <p className="text-sm text-gray-500 mb-6">
                Are you sure you want to delete "{jobInventory.jobTitle}"? This
                action cannot be undone.
              </p>
              <div className="flex justify-center space-x-3">
                <Button
                  variant="outline"
                  onClick={() => setShowDeleteModal(false)}
                >
                  Cancel
                </Button>
                <Button color="red" onClick={handleDelete}>
                  Delete
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Status Change Modal */}
      {showStatusModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4 text-center">
                Change Status
              </h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Current Status
                  </label>
                  <div className="bg-gray-50 rounded-md p-3">
                    {getStatusBadge(jobInventory.status)}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    New Status
                  </label>
                  <select
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value)}
                    className="block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm"
                  >
                    <option value="">Select new status</option>
                    <option value="draft">Draft</option>
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Comments (Optional)
                  </label>
                  <TextArea
                    value={statusComments}
                    onChange={(e) => setStatusComments(e.target.value)}
                    rows={3}
                    className="block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm"
                    placeholder="Add any comments about this status change..."
                  />
                </div>
              </div>

              <div className="flex justify-center space-x-3 mt-6">
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowStatusModal(false);
                    setNewStatus("");
                    setStatusComments("");
                  }}
                  disabled={updatingStatus}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleStatusUpdate}
                  loading={updatingStatus}
                  disabled={!newStatus}
                >
                  Update Status
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default JobInventoryDetail;
