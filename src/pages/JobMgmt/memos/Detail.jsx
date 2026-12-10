import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { memosAPI } from "../../../api";
import { Button, Alert, Badge } from "../../../components/shared";
import {
  ArrowLeftIcon,
  PencilIcon,
  TrashIcon,
  DocumentTextIcon,
  UserIcon,
  CalendarIcon,
} from "@heroicons/react/24/outline";
import { TextArea } from "../../../components/shared";
const MemosDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const [memo, setMemo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showRejectionModal, setShowRejectionModal] = useState(false);
  const [showExternalResponseModal, setShowExternalResponseModal] =
    useState(false);
  const [rejectionReason, setRejectionReason] = useState("");
  const [externalResponse, setExternalResponse] = useState("");
  const [externalStatus, setExternalStatus] = useState("");

  useEffect(() => {
    fetchMemo();
  }, [id]);

  const fetchMemo = async () => {
    try {
      setLoading(true);
      const response = await memosAPI.getById(id);
      setMemo(response.data.memo);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch memo");
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = () => {
    navigate(`/memos/${id}/edit`);
  };

  const handleDelete = async () => {
    try {
      await memosAPI.delete(id);
      navigate("/memos");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete memo");
    }
  };

  const handleStatusUpdate = async (status, reason = null) => {
    try {
      await memosAPI.updateStatus(id, status, reason || "");
      fetchMemo();
      setShowRejectionModal(false);
      setShowExternalResponseModal(false);
      setRejectionReason("");
      setExternalResponse("");
      setExternalStatus("");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update memo status");
    }
  };

  const handleExternalResponseUpdate = async () => {
    try {
      const status =
        externalStatus === "approved"
          ? "approved_external"
          : "rejected_external";
      await memosAPI.updateStatus(id, status, externalResponse);
      fetchMemo();
      setShowExternalResponseModal(false);
      setExternalResponse("");
      setExternalStatus("");
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to update external response"
      );
    }
  };

  const handleBack = () => {
    navigate("/memos");
  };

  const getTypeBadge = (type) => {
    const typeConfig = {
      initial: { color: "blue", text: "Initial" },
      external: { color: "purple", text: "External" },
      pensionable: { color: "green", text: "Pensionable" },
      interview_result: { color: "orange", text: "Interview Result" },
    };
    const config = typeConfig[type] || { color: "gray", text: type };
    return <Badge color={config.color}>{config.text}</Badge>;
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      draft: { color: "gray", text: "Draft" },
      pending: { color: "yellow", text: "Pending" },
      approved: { color: "green", text: "Approved" },
      rejected: { color: "red", text: "Rejected" },
      sent_external: { color: "blue", text: "Sent External" },
      approved_external: { color: "green", text: "Approved by External" },
      rejected_external: { color: "red", text: "Rejected by External" },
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

  if (!memo) {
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
        <Alert color="red">Memo not found</Alert>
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
          <h1 className="text-2xl font-bold text-gray-900">Memo Details</h1>
        </div>
        <div className="flex space-x-2">
          <Button
            variant="outline"
            onClick={handleEdit}
            className="flex items-center"
          >
            <PencilIcon className="h-4 w-4 mr-2" />
            Edit
          </Button>
          {memo.status === "pending" && (
            // (user?.role?.name === "Permanent Secretary" ||
            //   user?.role?.name === "Super Admin" ||
            //   memo.recipientId === user?.id) &&
            <>
              <Button
                variant="outline"
                color="green"
                onClick={() => handleStatusUpdate("approved")}
                className="flex items-center"
              >
                Approve
              </Button>
              <Button
                variant="outline"
                color="red"
                onClick={() => setShowRejectionModal(true)}
                className="flex items-center"
              >
                Reject
              </Button>
            </>
          )}
          {memo.status === "approved" && memo.externalActor && (
            <Button
              variant="outline"
              color="blue"
              onClick={() => handleStatusUpdate("sent_external")}
              className="flex items-center"
            >
              Send to {memo.externalActor.toUpperCase()}
            </Button>
          )}
          {memo.status === "sent_external" && (
            <Button
              variant="outline"
              color="purple"
              onClick={() => setShowExternalResponseModal(true)}
              className="flex items-center"
            >
              Update External Response
            </Button>
          )}
          <Button
            variant="outline"
            color="red"
            onClick={() => setShowDeleteModal(true)}
            className="flex items-center"
          >
            <TrashIcon className="h-4 w-4 mr-2" />
            Delete
          </Button>
        </div>
      </div>

      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-medium text-gray-900">
              {memo.subject}
            </h2>
            <div className="flex space-x-2">
              {getTypeBadge(memo.type)}
              {getStatusBadge(memo.status)}
            </div>
          </div>
        </div>

        <div className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex items-start space-x-3">
              <DocumentTextIcon className="h-5 w-5 text-gray-400 mt-1" />
              <div>
                <h3 className="text-sm font-medium text-gray-500">Memo ID</h3>
                <p className="text-sm text-gray-900">{memo.id}</p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <UserIcon className="h-5 w-5 text-gray-400 mt-1" />
              <div>
                <h3 className="text-sm font-medium text-gray-500">
                  Created By
                </h3>
                <p className="text-sm text-gray-900">
                  {memo.creator?.firstName} {memo.creator?.lastName} (
                  {memo.creator?.role?.name})
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <CalendarIcon className="h-5 w-5 text-gray-400 mt-1" />
              <div>
                <h3 className="text-sm font-medium text-gray-500">Created</h3>
                <p className="text-sm text-gray-900">
                  {new Date(memo.createdAt).toLocaleDateString()}
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <CalendarIcon className="h-5 w-5 text-gray-400 mt-1" />
              <div>
                <h3 className="text-sm font-medium text-gray-500">Updated</h3>
                <p className="text-sm text-gray-900">
                  {new Date(memo.updatedAt).toLocaleDateString()}
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <UserIcon className="h-5 w-5 text-gray-400 mt-1" />
              <div>
                <h3 className="text-sm font-medium text-gray-500">Recipient</h3>
                <p className="text-sm text-gray-900">
                  {memo.recipient?.firstName} {memo.recipient?.lastName} (
                  {memo.recipient?.role?.name})
                </p>
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-medium text-gray-500 mb-2">Subject</h3>
            <div className="bg-gray-50 rounded-md p-4">
              <p className="text-sm text-gray-900">{memo.subject}</p>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-medium text-gray-500 mb-2">Content</h3>
            <div className="bg-gray-50 rounded-md p-4">
              <div 
                className="text-sm text-gray-900 prose prose-sm max-w-none"
                dangerouslySetInnerHTML={{ __html: memo.content }}
              />
            </div>
          </div>

          {memo.externalActor && (
            <div>
              <h3 className="text-sm font-medium text-gray-500 mb-2">
                External Actor
              </h3>
              <div className="bg-gray-50 rounded-md p-4">
                <p className="text-sm text-gray-900">
                  {memo.externalActor.toUpperCase()}
                </p>
              </div>
            </div>
          )}

          {memo.rejectionReason && (
            <div>
              <h3 className="text-sm font-medium text-gray-500 mb-2">
                Rejection Reason
              </h3>
              <div className="bg-red-50 rounded-md p-4 border border-red-200">
                <p className="text-sm text-red-900 whitespace-pre-wrap">
                  {memo.rejectionReason}
                </p>
              </div>
            </div>
          )}

          {memo.externalResponse && (
            <div>
              <h3 className="text-sm font-medium text-gray-500 mb-2">
                External Response
              </h3>
              <div className="bg-blue-50 rounded-md p-4 border border-blue-200">
                <p className="text-sm text-blue-900 whitespace-pre-wrap">
                  {memo.externalResponse}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3 text-center">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                Delete Memo
              </h3>
              <p className="text-sm text-gray-500 mb-6">
                Are you sure you want to delete the memo "{memo.subject}"? This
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

      {/* Rejection Modal */}
      {showRejectionModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4 text-center">
                Reject Memo
              </h3>
              <p className="text-sm text-gray-500 mb-4">
                Please provide a reason for rejecting the memo "{memo.subject}".
              </p>
              <TextArea
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="Enter rejection reason..."
                className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                rows={4}
                required
              />
              <div className="flex justify-center space-x-3 mt-6">
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowRejectionModal(false);
                    setRejectionReason("");
                  }}
                >
                  Cancel
                </Button>
                <Button
                  color="red"
                  onClick={() =>
                    handleStatusUpdate("rejected", rejectionReason)
                  }
                  disabled={!rejectionReason.trim()}
                >
                  Reject
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* External Response Modal */}
      {showExternalResponseModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4 text-center">
                Update External Response
              </h3>
              <p className="text-sm text-gray-500 mb-4">
                Update the response received from{" "}
                {memo.externalActor?.toUpperCase()} for memo "{memo.subject}".
              </p>

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  External Response Status
                </label>
                <select
                  value={externalStatus}
                  onChange={(e) => setExternalStatus(e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                >
                  <option value="">Select Response Status</option>
                  <option value="approved">Approved by External</option>
                  <option value="rejected">Rejected by External</option>
                </select>
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Response Details
                </label>
                <TextArea
                  value={externalResponse}
                  onChange={(e) => setExternalResponse(e.target.value)}
                  placeholder="Enter the external response details, comments, or reference number..."
                  className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  rows={4}
                  required
                />
              </div>

              <div className="flex justify-center space-x-3 mt-6">
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowExternalResponseModal(false);
                    setExternalResponse("");
                    setExternalStatus("");
                  }}
                >
                  Cancel
                </Button>
                <Button
                  color="purple"
                  onClick={handleExternalResponseUpdate}
                  disabled={!externalStatus || !externalResponse.trim()}
                >
                  Update Response
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MemosDetail;
