import React, { useState, useEffect } from "react";
import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import {
  CheckCircleIcon,
  XCircleIcon,
  DocumentTextIcon,
  UserIcon,
  CalendarIcon,
  CurrencyDollarIcon,
  MapPinIcon,
  ClockIcon,
  ArrowLeftIcon,
} from "@heroicons/react/24/outline";
import { toast } from "react-hot-toast";

const RequestDetail = () => {
  const { requestType, requestId } = useParams();
  const [searchParams] = useSearchParams();
  const action = searchParams.get("action");
  const navigate = useNavigate();
  
  const [request, setRequest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [notes, setNotes] = useState("");
  const [showActionModal, setShowActionModal] = useState(false);
  const [selectedAction, setSelectedAction] = useState(null);

  useEffect(() => {
    fetchRequestDetails();
  }, [requestType, requestId]);

  const fetchRequestDetails = async () => {
    setLoading(true);
    try {
      // Handle different request types with correct endpoints
      const endpoint = requestType === 'leave' ? `/api/leave/${requestId}` : `/api/${requestType}-requests/${requestId}`;
      const response = await fetch(endpoint, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });
      
      if (response.ok) {
        const data = await response.json();
        console.log(data.data);
        // Handle nested response structure for different request types
        const requestData = data.data[requestType] || data.data;
        setRequest(requestData);
      } else {
        toast.error("Failed to fetch request details");
        navigate("/admin/workflow");
      }
    } catch (error) {
      console.error("Error fetching request details:", error);
      toast.error("Error fetching request details");
    } finally {
      setLoading(false);
    }
  };

  const handleAction = (actionType) => {
    setSelectedAction(actionType);
    setShowActionModal(true);
  };

  const submitAction = async () => {
    if (!notes.trim() && selectedAction === "reject") {
      toast.error("Please provide a reason for rejection");
      return;
    }

    setActionLoading(true);
    try {
      const response = await fetch("/api/workflow/action", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({
          requestType,
          requestId: parseInt(requestId),
          action: selectedAction,
          notes: notes.trim()
        }),
      });

      if (response.ok) {
        const data = await response.json();
        toast.success(data.data.message);
        navigate("/admin/workflow");
      } else {
        const errorData = await response.json();
        toast.error(errorData.message || "Failed to process action");
      }
    } catch (error) {
      console.error("Error processing action:", error);
      toast.error("Error processing action");
    } finally {
      setActionLoading(false);
      setShowActionModal(false);
      setNotes("");
    }
  };

  const getRequestIcon = (type) => {
    switch (type) {
      case "leave":
        return CalendarIcon;
      case "travel":
        return MapPinIcon;
      case "advance_salary":
        return CurrencyDollarIcon;
      case "overtime":
        return ClockIcon;
      default:
        return DocumentTextIcon;
    }
  };

  const getRequestTypeLabel = (type) => {
    switch (type) {
      case "leave":
        return "Leave Request";
      case "travel":
        return "Travel Request";
      case "advance_salary":
        return "Advance Salary Request";
      case "overtime":
        return "Overtime Request";
      default:
        return "Request";
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      pending_department_hod: { color: "bg-yellow-100 text-yellow-800", label: "Pending Dept HOD" },
      pending_agency_hod: { color: "bg-blue-100 text-blue-800", label: "Pending Agency HOD" },
      pending_personnel_hod: { color: "bg-purple-100 text-purple-800", label: "Pending Personnel HOD" },
      pending_permanent_secretary: { color: "bg-orange-100 text-orange-800", label: "Pending PS" },
      approved: { color: "bg-green-100 text-green-800", label: "Approved" },
      rejected: { color: "bg-red-100 text-red-800", label: "Rejected" }
    };
    
    const config = statusConfig[status] || statusConfig.pending_department_hod;
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.color}`}>
        {config.label}
      </span>
    );
  };

  const renderRequestDetails = () => {
    if (!request) return null;

    switch (requestType) {
      case "leave":
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Start Date</label>
                <p className="mt-1 text-sm text-gray-900">{request.startDate}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">End Date</label>
                <p className="mt-1 text-sm text-gray-900">{request.endDate}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Duration</label>
                <p className="mt-1 text-sm text-gray-900">{request.totalDays} days</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Leave Type</label>
                <p className="mt-1 text-sm text-gray-900">{request.leaveType?.name || "N/A"}</p>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Reason</label>
              <p className="mt-1 text-sm text-gray-900">{request.reason}</p>
            </div>
          </div>
        );

      case "travel":
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Destination</label>
                <p className="mt-1 text-sm text-gray-900">{request.destination}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Request Type</label>
                <p className="mt-1 text-sm text-gray-900">{request.requestType}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Start Date</label>
                <p className="mt-1 text-sm text-gray-900">{request.startDate}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">End Date</label>
                <p className="mt-1 text-sm text-gray-900">{request.endDate}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Estimated Cost</label>
                <p className="mt-1 text-sm text-gray-900">${request.estimatedCost || "N/A"}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Advance Amount</label>
                <p className="mt-1 text-sm text-gray-900">${request.advanceAmount || "N/A"}</p>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Purpose</label>
              <p className="mt-1 text-sm text-gray-900">{request.purpose}</p>
            </div>
          </div>
        );

      case "advance_salary":
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Amount</label>
                <p className="mt-1 text-sm text-gray-900">${request.amount}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Repayment Plan</label>
                <p className="mt-1 text-sm text-gray-900">{request.repaymentPlan}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Installments</label>
                <p className="mt-1 text-sm text-gray-900">{request.numberOfInstallments || "N/A"}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Installment Amount</label>
                <p className="mt-1 text-sm text-gray-900">${request.installmentAmount || "N/A"}</p>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Reason</label>
              <p className="mt-1 text-sm text-gray-900">{request.reason}</p>
            </div>
          </div>
        );

      case "overtime":
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Date</label>
                <p className="mt-1 text-sm text-gray-900">{request.date}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Hours</label>
                <p className="mt-1 text-sm text-gray-900">{request.hours}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Start Time</label>
                <p className="mt-1 text-sm text-gray-900">{request.startTime}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">End Time</label>
                <p className="mt-1 text-sm text-gray-900">{request.endTime}</p>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Project</label>
              <p className="mt-1 text-sm text-gray-900">{request.project || "N/A"}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Reason</label>
              <p className="mt-1 text-sm text-gray-900">{request.reason}</p>
            </div>
          </div>
        );

      default:
        return <p className="text-gray-500">Request details not available</p>;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <span className="ml-2 text-gray-600">Loading request details...</span>
      </div>
    );
  }

  if (!request) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <DocumentTextIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Request Not Found</h2>
          <p className="text-gray-600">The requested request could not be found.</p>
        </div>
      </div>
    );
  }

  const Icon = getRequestIcon(requestType);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white shadow rounded-lg p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => navigate("/admin/workflow")}
              className="p-2 text-gray-400 hover:text-gray-600"
            >
              <ArrowLeftIcon className="h-5 w-5" />
            </button>
            <div className="flex items-center space-x-3">
              <Icon className="h-8 w-8 text-blue-600" />
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  {getRequestTypeLabel(requestType)}
                </h1>
                <p className="text-gray-600">Request ID: {request.id}</p>
              </div>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            {getStatusBadge(request.workflowStatus)}
            {action && (
              <div className="flex space-x-2">
                <button
                  onClick={() => handleAction("approve")}
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                >
                  <CheckCircleIcon className="h-4 w-4 mr-2" />
                  Approve
                </button>
                <button
                  onClick={() => handleAction("reject")}
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                >
                  <XCircleIcon className="h-4 w-4 mr-2" />
                  Reject
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Employee Information */}
      <div className="bg-white shadow rounded-lg p-6">
        <h2 className="text-lg font-medium text-gray-900 mb-4">Employee Information</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="flex items-center space-x-3">
            <UserIcon className="h-5 w-5 text-gray-400" />
            <div>
              <p className="text-sm font-medium text-gray-900">
                {request.employee?.firstName} {request.employee?.lastName}
              </p>
              <p className="text-sm text-gray-500">Employee Name</p>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <DocumentTextIcon className="h-5 w-5 text-gray-400" />
            <div>
              <p className="text-sm font-medium text-gray-900">
                {request.employee?.employeeId}
              </p>
              <p className="text-sm text-gray-500">Employee ID</p>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <DocumentTextIcon className="h-5 w-5 text-gray-400" />
            <div>
              <p className="text-sm font-medium text-gray-900">
                {request.employee?.department?.name || "Unknown"}
              </p>
              <p className="text-sm text-gray-500">Department</p>
            </div>
          </div>
        </div>
      </div>

      {/* Request Details */}
      <div className="bg-white shadow rounded-lg p-6">
        <h2 className="text-lg font-medium text-gray-900 mb-4">Request Details</h2>
        {renderRequestDetails()}
      </div>

      {/* Workflow History */}
      <div className="bg-white shadow rounded-lg p-6">
        <h2 className="text-lg font-medium text-gray-900 mb-4">Workflow History</h2>
        <div className="space-y-3">
          {/* Request Submitted */}
          <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
            <div className="flex-shrink-0">
              <div className="h-2 w-2 bg-blue-500 rounded-full"></div>
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-900">Request Submitted</p>
              <p className="text-sm text-gray-500">
                {new Date(request.createdAt).toLocaleString()}
              </p>
            </div>
          </div>

          {/* Department HOD Approval */}
          {request.departmentHodApprovalDate && (
            <div className="flex items-center space-x-3 p-3 bg-green-50 rounded-lg">
              <div className="flex-shrink-0">
                <div className="h-2 w-2 bg-green-500 rounded-full"></div>
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-900">Department HOD Approval</p>
                <p className="text-sm text-gray-500">
                  {new Date(request.departmentHodApprovalDate).toLocaleString()}
                </p>
                {request.departmentHodApprovalNotes && (
                  <p className="text-sm text-gray-600 mt-1">
                    <strong>Notes:</strong> {request.departmentHodApprovalNotes}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Agency HOD Approval (for agency flow) */}
          {request.agencyHodApprovalDate && (
            <div className="flex items-center space-x-3 p-3 bg-blue-50 rounded-lg">
              <div className="flex-shrink-0">
                <div className="h-2 w-2 bg-blue-500 rounded-full"></div>
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-900">Agency HOD Approval</p>
                <p className="text-sm text-gray-500">
                  {new Date(request.agencyHodApprovalDate).toLocaleString()}
                </p>
                {request.agencyHodApprovalNotes && (
                  <p className="text-sm text-gray-600 mt-1">
                    <strong>Notes:</strong> {request.agencyHodApprovalNotes}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Personnel HOD Verification */}
          {request.personnelHodVerificationDate && (
            <div className="flex items-center space-x-3 p-3 bg-purple-50 rounded-lg">
              <div className="flex-shrink-0">
                <div className="h-2 w-2 bg-purple-500 rounded-full"></div>
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-900">Personnel HOD Verification</p>
                <p className="text-sm text-gray-500">
                  {new Date(request.personnelHodVerificationDate).toLocaleString()}
                </p>
                {request.personnelHodVerificationNotes && (
                  <p className="text-sm text-gray-600 mt-1">
                    <strong>Notes:</strong> {request.personnelHodVerificationNotes}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Permanent Secretary Approval */}
          {request.permanentSecretaryApprovalDate && (
            <div className="flex items-center space-x-3 p-3 bg-orange-50 rounded-lg">
              <div className="flex-shrink-0">
                <div className="h-2 w-2 bg-orange-500 rounded-full"></div>
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-900">Permanent Secretary Approval</p>
                <p className="text-sm text-gray-500">
                  {new Date(request.permanentSecretaryApprovalDate).toLocaleString()}
                </p>
                {request.permanentSecretaryApprovalNotes && (
                  <p className="text-sm text-gray-600 mt-1">
                    <strong>Notes:</strong> {request.permanentSecretaryApprovalNotes}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Workflow Completed */}
          {request.workflowCompletedAt && (
            <div className="flex items-center space-x-3 p-3 bg-gray-100 rounded-lg">
              <div className="flex-shrink-0">
                <div className="h-2 w-2 bg-gray-500 rounded-full"></div>
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-900">Workflow Completed</p>
                <p className="text-sm text-gray-500">
                  {new Date(request.workflowCompletedAt).toLocaleString()}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Action Modal */}
      {showActionModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                {selectedAction === "approve" ? "Approve Request" : "Reject Request"}
              </h3>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {selectedAction === "approve" ? "Approval Notes (Optional)" : "Rejection Reason (Required)"}
                </label>
                <TextArea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder={
                    selectedAction === "approve"
                      ? "Add any notes about your approval..."
                      : "Please provide a reason for rejection..."
                  }
                />
              </div>
              <div className="flex justify-end space-x-3">
                <button
                  onClick={() => {
                    setShowActionModal(false);
                    setNotes("");
                    setSelectedAction(null);
                  }}
                  className="px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={submitAction}
                  disabled={actionLoading}
                  className={`px-4 py-2 text-sm font-medium rounded-md text-white ${
                    selectedAction === "approve"
                      ? "bg-green-600 hover:bg-green-700"
                      : "bg-red-600 hover:bg-red-700"
                  } ${actionLoading ? "opacity-50 cursor-not-allowed" : ""}`}
                >
                  {actionLoading ? "Processing..." : selectedAction === "approve" ? "Approve" : "Reject"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RequestDetail;
