import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import {
  ArrowLeftIcon,
  PencilIcon,
  TrashIcon,
  CheckCircleIcon,
  XCircleIcon,
  UserIcon,
  CalendarIcon,
  DocumentTextIcon,
  ClockIcon,
  ExclamationTriangleIcon,
} from "@heroicons/react/24/outline";
import { retirementAPI } from "../../../api/retirement";
import { LoadingSpinner, ConfirmDialog , Input, TextArea } from "../../../components/shared";

const RetirementDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [retirement, setRetirement] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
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
    fetchRetirement();
  }, [id]);

  const fetchRetirement = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await retirementAPI.getRetirement(id);
      setRetirement(response.data.retirement);
    } catch (error) {
      console.error("Error fetching retirement:", error);
      setError("Failed to load retirement record. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteDialog.retirement) return;

    try {
      await retirementAPI.deleteRetirement(deleteDialog.retirement.id);
      toast.success("Retirement record deleted successfully");
      navigate("/personnel/retirement");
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
      fetchRetirement();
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
          <h3 className="mt-2 text-sm font-medium text-gray-900">Error</h3>
          <p className="mt-1 text-sm text-gray-500">{error}</p>
          <div className="mt-6">
            <button
              onClick={() => navigate("/personnel/retirement")}
              className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
            >
              <ArrowLeftIcon className="h-4 w-4 mr-2" />
              Back to Retirement
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!retirement) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <UserIcon className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">Retirement not found</h3>
          <p className="mt-1 text-sm text-gray-500">
            The retirement record you're looking for doesn't exist.
          </p>
          <div className="mt-6">
            <button
              onClick={() => navigate("/personnel/retirement")}
              className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
            >
              <ArrowLeftIcon className="h-4 w-4 mr-2" />
              Back to Retirement
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <button
                onClick={() => navigate("/personnel/retirement")}
                className="mr-4 p-2 text-gray-400 hover:text-gray-600"
              >
                <ArrowLeftIcon className="h-5 w-5" />
              </button>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  Retirement Details
                </h1>
                <p className="mt-2 text-gray-600">
                  View retirement record for {retirement.employee?.firstName} {retirement.employee?.lastName}
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              {retirement.approvalStatus === "pending" && (
                <>
                  <button
                    onClick={() =>
                      setApprovalDialog({
                        show: true,
                        retirement,
                        action: "approved",
                      })
                    }
                    className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-green-600 hover:bg-green-700"
                  >
                    <CheckCircleIcon className="h-4 w-4 mr-2" />
                    Approve
                  </button>
                  <button
                    onClick={() =>
                      setApprovalDialog({
                        show: true,
                        retirement,
                        action: "rejected",
                      })
                    }
                    className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-red-600 hover:bg-red-700"
                  >
                    <XCircleIcon className="h-4 w-4 mr-2" />
                    Reject
                  </button>
                </>
              )}
              <button
                onClick={() => navigate(`/personnel/retirement/${retirement.id}/edit`)}
                className="inline-flex items-center px-3 py-2 border border-gray-300 text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
              >
                <PencilIcon className="h-4 w-4 mr-2" />
                Edit
              </button>
              <button
                onClick={() => setDeleteDialog({ show: true, retirement })}
                className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-red-600 hover:bg-red-700"
              >
                <TrashIcon className="h-4 w-4 mr-2" />
                Delete
              </button>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Main Details */}
          <div className="lg:col-span-2">
            <div className="bg-white shadow rounded-lg">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-medium text-gray-900">Retirement Information</h3>
              </div>
              <div className="px-6 py-4 space-y-6">
                {/* Employee Info */}
                <div className="flex items-center">
                  <UserIcon className="h-5 w-5 text-gray-400 mr-3" />
                  <div>
                    <p className="text-sm font-medium text-gray-500">Employee</p>
                    <p className="text-sm text-gray-900">
                      {retirement.employee?.firstName} {retirement.employee?.lastName}
                    </p>
                    <p className="text-xs text-gray-500">
                      ID: {retirement.employee?.employeeId}
                    </p>
                  </div>
                </div>

                {/* Retirement Type */}
                <div className="flex items-center">
                  <DocumentTextIcon className="h-5 w-5 text-gray-400 mr-3" />
                  <div>
                    <p className="text-sm font-medium text-gray-500">Retirement Type</p>
                    <div className="mt-1">
                      {getRetirementTypeBadge(retirement.retirementType)}
                    </div>
                  </div>
                </div>

                {/* Retirement Date */}
                <div className="flex items-center">
                  <CalendarIcon className="h-5 w-5 text-gray-400 mr-3" />
                  <div>
                    <p className="text-sm font-medium text-gray-500">Retirement Date</p>
                    <p className="text-sm text-gray-900">
                      {formatDate(retirement.retirementDate)}
                    </p>
                  </div>
                </div>

                {/* Last Working Date */}
                {retirement.lastWorkingDate && (
                  <div className="flex items-center">
                    <CalendarIcon className="h-5 w-5 text-gray-400 mr-3" />
                    <div>
                      <p className="text-sm font-medium text-gray-500">Last Working Date</p>
                      <p className="text-sm text-gray-900">
                        {formatDate(retirement.lastWorkingDate)}
                      </p>
                    </div>
                  </div>
                )}

                {/* Notice Period */}
                {retirement.noticePeriod && (
                  <div className="flex items-center">
                    <ClockIcon className="h-5 w-5 text-gray-400 mr-3" />
                    <div>
                      <p className="text-sm font-medium text-gray-500">Notice Period</p>
                      <p className="text-sm text-gray-900">
                        {retirement.noticePeriod} days
                      </p>
                    </div>
                  </div>
                )}

                {/* Reason */}
                {retirement.reason && (
                  <div>
                    <p className="text-sm font-medium text-gray-500 mb-2">Reason</p>
                    <p className="text-sm text-gray-900 bg-gray-50 p-3 rounded-md">
                      {retirement.reason}
                    </p>
                  </div>
                )}

                {/* Comments */}
                {retirement.comments && (
                  <div>
                    <p className="text-sm font-medium text-gray-500 mb-2">Comments</p>
                    <p className="text-sm text-gray-900 bg-gray-50 p-3 rounded-md">
                      {retirement.comments}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Status */}
            <div className="bg-white shadow rounded-lg">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-medium text-gray-900">Status</h3>
              </div>
              <div className="px-6 py-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-500">Approval Status</span>
                  {getStatusBadge(retirement.approvalStatus)}
                </div>
                {retirement.approvedAt && (
                  <div className="mt-4">
                    <p className="text-sm font-medium text-gray-500">Approved At</p>
                    <p className="text-sm text-gray-900">
                      {formatDate(retirement.approvedAt)}
                    </p>
                  </div>
                )}
                {retirement.approver && (
                  <div className="mt-4">
                    <p className="text-sm font-medium text-gray-500">Approved By</p>
                    <p className="text-sm text-gray-900">
                      {retirement.approver.firstName} {retirement.approver.lastName}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Timeline */}
            <div className="bg-white shadow rounded-lg">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-medium text-gray-900">Timeline</h3>
              </div>
              <div className="px-6 py-4">
                <div className="flow-root">
                  <ul className="-mb-8">
                    <li>
                      <div className="relative pb-8">
                        <div className="relative flex space-x-3">
                          <div>
                            <span className="h-8 w-8 rounded-full bg-blue-500 flex items-center justify-center ring-8 ring-white">
                              <DocumentTextIcon className="h-4 w-4 text-white" />
                            </span>
                          </div>
                          <div className="min-w-0 flex-1 pt-1.5 flex justify-between space-x-4">
                            <div>
                              <p className="text-sm text-gray-500">Retirement record created</p>
                            </div>
                            <div className="text-right text-sm whitespace-nowrap text-gray-500">
                              {formatDate(retirement.createdAt)}
                            </div>
                          </div>
                        </div>
                      </div>
                    </li>
                    {retirement.approvedAt && (
                      <li>
                        <div className="relative pb-8">
                          <div className="relative flex space-x-3">
                            <div>
                              <span className="h-8 w-8 rounded-full bg-green-500 flex items-center justify-center ring-8 ring-white">
                                <CheckCircleIcon className="h-4 w-4 text-white" />
                              </span>
                            </div>
                            <div className="min-w-0 flex-1 pt-1.5 flex justify-between space-x-4">
                              <div>
                                <p className="text-sm text-gray-500">
                                  Retirement {retirement.approvalStatus}
                                </p>
                              </div>
                              <div className="text-right text-sm whitespace-nowrap text-gray-500">
                                {formatDate(retirement.approvedAt)}
                              </div>
                            </div>
                          </div>
                        </div>
                      </li>
                    )}
                  </ul>
                </div>
              </div>
            </div>
          </div>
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

export default RetirementDetail;
