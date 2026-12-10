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
  BuildingOfficeIcon,
  CalendarIcon,
  DocumentTextIcon,
  ExclamationTriangleIcon,
} from "@heroicons/react/24/outline";
import { transferAPI } from "../../../api/transfer";
import { LoadingSpinner, ConfirmDialog , Input, TextArea } from "../../../components/shared";

const TransferDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [transfer, setTransfer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deleteDialog, setDeleteDialog] = useState({
    show: false,
    transfer: null,
  });
  const [approvalDialog, setApprovalDialog] = useState({
    show: false,
    transfer: null,
    action: "",
  });

  useEffect(() => {
    fetchTransfer();
  }, [id]);

  const fetchTransfer = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await transferAPI.getTransfer(id);
      setTransfer(response.data.transfer);
    } catch (error) {
      console.error("Error fetching transfer:", error);
      setError("Failed to load transfer record. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteDialog.transfer) return;

    try {
      await transferAPI.deleteTransfer(deleteDialog.transfer.id);
      toast.success("Transfer record deleted successfully");
      navigate("/personnel/transfers");
    } catch (error) {
      console.error("Error deleting transfer:", error);
      if (error.response?.data?.message) {
        toast.error(error.response.data.message);
      } else {
        toast.error("Failed to delete transfer record. Please try again.");
      }
    } finally {
      setDeleteDialog({ show: false, transfer: null });
    }
  };

  const handleApproval = async () => {
    if (!approvalDialog.transfer) return;

    try {
      await transferAPI.updateTransferStatus(
        approvalDialog.transfer.id,
        {
          approvalStatus: approvalDialog.action,
        }
      );
      toast.success(`Transfer record ${approvalDialog.action} successfully`);
      fetchTransfer();
    } catch (error) {
      console.error("Error updating transfer status:", error);
      if (error.response?.data?.message) {
        toast.error(error.response.data.message);
      } else {
        toast.error("Failed to update transfer status. Please try again.");
      }
    } finally {
      setApprovalDialog({ show: false, transfer: null, action: "" });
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
              onClick={() => navigate("/personnel/transfers")}
              className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
            >
              <ArrowLeftIcon className="h-4 w-4 mr-2" />
              Back to Transfers
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!transfer) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <UserIcon className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">Transfer not found</h3>
          <p className="mt-1 text-sm text-gray-500">
            The transfer record you're looking for doesn't exist.
          </p>
          <div className="mt-6">
            <button
              onClick={() => navigate("/personnel/transfers")}
              className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
            >
              <ArrowLeftIcon className="h-4 w-4 mr-2" />
              Back to Transfers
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
                onClick={() => navigate("/personnel/transfers")}
                className="mr-4 p-2 text-gray-400 hover:text-gray-600"
              >
                <ArrowLeftIcon className="h-5 w-5" />
              </button>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  Transfer Details
                </h1>
                <p className="mt-2 text-gray-600">
                  View transfer record for {transfer.employee?.firstName} {transfer.employee?.lastName}
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              {transfer.approvalStatus === "pending" && (
                <>
                  <button
                    onClick={() =>
                      setApprovalDialog({
                        show: true,
                        transfer,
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
                        transfer,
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
                onClick={() => navigate(`/personnel/transfers/${transfer.id}/edit`)}
                className="inline-flex items-center px-3 py-2 border border-gray-300 text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
              >
                <PencilIcon className="h-4 w-4 mr-2" />
                Edit
              </button>
              <button
                onClick={() => setDeleteDialog({ show: true, transfer })}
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
                <h3 className="text-lg font-medium text-gray-900">Transfer Information</h3>
              </div>
              <div className="px-6 py-4 space-y-6">
                {/* Employee Info */}
                <div className="flex items-center">
                  <UserIcon className="h-5 w-5 text-gray-400 mr-3" />
                  <div>
                    <p className="text-sm font-medium text-gray-500">Employee</p>
                    <p className="text-sm text-gray-900">
                      {transfer.employee?.firstName} {transfer.employee?.lastName}
                    </p>
                    <p className="text-xs text-gray-500">
                      ID: {transfer.employee?.employeeId}
                    </p>
                  </div>
                </div>

                {/* From Department */}
                <div className="flex items-center">
                  <BuildingOfficeIcon className="h-5 w-5 text-gray-400 mr-3" />
                  <div>
                    <p className="text-sm font-medium text-gray-500">From Department</p>
                    <p className="text-sm text-gray-900">
                      {transfer.fromDepartment?.name || "N/A"}
                    </p>
                    <p className="text-xs text-gray-500">
                      Position: {transfer.fromPosition}
                    </p>
                  </div>
                </div>

                {/* To Department */}
                <div className="flex items-center">
                  <BuildingOfficeIcon className="h-5 w-5 text-gray-400 mr-3" />
                  <div>
                    <p className="text-sm font-medium text-gray-500">To Department</p>
                    <p className="text-sm text-gray-900">
                      {transfer.toDepartment?.name || "N/A"}
                    </p>
                    <p className="text-xs text-gray-500">
                      Position: {transfer.toPosition}
                    </p>
                  </div>
                </div>

                {/* Transfer Date */}
                <div className="flex items-center">
                  <CalendarIcon className="h-5 w-5 text-gray-400 mr-3" />
                  <div>
                    <p className="text-sm font-medium text-gray-500">Transfer Date</p>
                    <p className="text-sm text-gray-900">
                      {formatDate(transfer.transferDate)}
                    </p>
                  </div>
                </div>

                {/* Effective Date */}
                <div className="flex items-center">
                  <CalendarIcon className="h-5 w-5 text-gray-400 mr-3" />
                  <div>
                    <p className="text-sm font-medium text-gray-500">Effective Date</p>
                    <p className="text-sm text-gray-900">
                      {formatDate(transfer.effectiveDate)}
                    </p>
                  </div>
                </div>

                {/* Reason */}
                {transfer.reason && (
                  <div>
                    <p className="text-sm font-medium text-gray-500 mb-2">Reason</p>
                    <p className="text-sm text-gray-900 bg-gray-50 p-3 rounded-md">
                      {transfer.reason}
                    </p>
                  </div>
                )}

                {/* Comments */}
                {transfer.comments && (
                  <div>
                    <p className="text-sm font-medium text-gray-500 mb-2">Comments</p>
                    <p className="text-sm text-gray-900 bg-gray-50 p-3 rounded-md">
                      {transfer.comments}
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
                  {getStatusBadge(transfer.approvalStatus)}
                </div>
                {transfer.approvedAt && (
                  <div className="mt-4">
                    <p className="text-sm font-medium text-gray-500">Approved At</p>
                    <p className="text-sm text-gray-900">
                      {formatDate(transfer.approvedAt)}
                    </p>
                  </div>
                )}
                {transfer.approver && (
                  <div className="mt-4">
                    <p className="text-sm font-medium text-gray-500">Approved By</p>
                    <p className="text-sm text-gray-900">
                      {transfer.approver.firstName} {transfer.approver.lastName}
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
                              <p className="text-sm text-gray-500">Transfer record created</p>
                            </div>
                            <div className="text-right text-sm whitespace-nowrap text-gray-500">
                              {formatDate(transfer.createdAt)}
                            </div>
                          </div>
                        </div>
                      </div>
                    </li>
                    {transfer.approvedAt && (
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
                                  Transfer {transfer.approvalStatus}
                                </p>
                              </div>
                              <div className="text-right text-sm whitespace-nowrap text-gray-500">
                                {formatDate(transfer.approvedAt)}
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
          onClose={() => setDeleteDialog({ show: false, transfer: null })}
          onConfirm={handleDelete}
          title="Delete Transfer Record"
          message={`Are you sure you want to delete this transfer record? This action cannot be undone.`}
          confirmText="Delete"
          confirmColor="red"
        />

        {/* Approval Confirmation Dialog */}
        <ConfirmDialog
          isOpen={approvalDialog.show}
          onClose={() =>
            setApprovalDialog({ show: false, transfer: null, action: "" })
          }
          onConfirm={handleApproval}
          title={`${
            approvalDialog.action === "approved" ? "Approve" : "Reject"
          } Transfer Record`}
          message={`Are you sure you want to ${approvalDialog.action} this transfer record?`}
          confirmText={
            approvalDialog.action === "approved" ? "Approve" : "Reject"
          }
          confirmColor={approvalDialog.action === "approved" ? "green" : "red"}
        />
      </div>
    </div>
  );
};

export default TransferDetail;
