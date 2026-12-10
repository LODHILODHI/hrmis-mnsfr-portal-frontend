import React, { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { toast } from "react-hot-toast";
import {
  ArrowLeftIcon,
  PencilIcon,
  TrashIcon,
  ExclamationTriangleIcon,
  UserIcon,
  CalendarIcon,
  MapPinIcon,
  DocumentTextIcon,
  CheckCircleIcon,
  XCircleIcon,
  XMarkIcon,
  ClockIcon,
  ScaleIcon,
} from "@heroicons/react/24/outline";
import { disciplinaryAPI } from "../../../api/disciplinary";
import { LoadingSpinner, ConfirmDialog , Input, TextArea } from "../../../components/shared";

const DisciplinaryDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const [caseData, setCaseData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [newStatus, setNewStatus] = useState("");

  useEffect(() => {
    fetchCase();
  }, [id]);

  const fetchCase = async () => {
    try {
      setLoading(true);
      const response = await disciplinaryAPI.getCase(id);
      setCaseData(response.data.data.case);
    } catch (error) {
      console.error("Error fetching case:", error);
      setError(error.response?.data?.message || "Failed to load case");
      toast.error("Failed to load case details");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    try {
      setDeleting(true);
      await disciplinaryAPI.deleteCase(id);
      toast.success("Disciplinary case deleted successfully");
      navigate("/personnel/disciplinary");
    } catch (error) {
      console.error("Error deleting case:", error);
      toast.error(error.response?.data?.message || "Failed to delete case");
    } finally {
      setDeleting(false);
      setShowDeleteDialog(false);
    }
  };

  const handleEdit = () => {
    navigate(`/personnel/disciplinary/${id}/edit`);
  };

  const handleBack = () => {
    navigate("/personnel/disciplinary");
  };

  const handleStatusUpdate = async () => {
    if (!newStatus) return;

    try {
      setUpdatingStatus(true);
      await disciplinaryAPI.updateCaseStatus(id, { status: newStatus });
      toast.success("Case status updated successfully");
      setShowStatusModal(false);
      setNewStatus("");
      fetchCase(); // Refresh case data
    } catch (error) {
      console.error("Error updating case status:", error);
      toast.error(error.response?.data?.message || "Failed to update case status");
    } finally {
      setUpdatingStatus(false);
    }
  };

  const getNextStatusOptions = (currentStatus) => {
    const statusFlow = {
      open: ["under_investigation"],
      under_investigation: ["pending_hearing", "pending_decision"],
      pending_hearing: ["pending_decision", "closed"],
      pending_decision: ["closed", "pending_appeal"],
      pending_appeal: ["appealed", "closed"],
      appealed: ["closed"],
      closed: [] // No further status changes
    };
    return statusFlow[currentStatus] || [];
  };

  const getStatusBadge = (status) => {
    if (!status) return null;
    
    const statusConfig = {
      open: {
        color: "bg-red-100 text-red-800",
        icon: ClockIcon,
        label: "Open"
      },
      under_investigation: {
        color: "bg-yellow-100 text-yellow-800",
        icon: ClockIcon,
        label: "Under Investigation"
      },
      pending_hearing: {
        color: "bg-blue-100 text-blue-800",
        icon: ScaleIcon,
        label: "Pending Hearing"
      },
      pending_decision: {
        color: "bg-purple-100 text-purple-800",
        icon: ScaleIcon,
        label: "Pending Decision"
      },
      pending_appeal: {
        color: "bg-orange-100 text-orange-800",
        icon: ExclamationTriangleIcon,
        label: "Pending Appeal"
      },
      closed: { 
        color: "bg-green-100 text-green-800", 
        icon: CheckCircleIcon,
        label: "Closed"
      },
      appealed: { 
        color: "bg-orange-100 text-orange-800", 
        icon: ExclamationTriangleIcon,
        label: "Appealed"
      },
    };
    const config = statusConfig[status] || statusConfig.open;
    const Icon = config.icon;
    return (
      <span
        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.color}`}
      >
        <Icon className="h-3 w-3 mr-1" />
        {config.label}
      </span>
    );
  };

  const getSeverityBadge = (severity) => {
    if (!severity) return null;
    
    const severityConfig = {
      minor: { 
        color: "bg-green-100 text-green-800",
        label: "Minor"
      },
      moderate: { 
        color: "bg-yellow-100 text-yellow-800",
        label: "Moderate"
      },
      severe: { 
        color: "bg-red-100 text-red-800",
        label: "Severe"
      },
    };
    const config = severityConfig[severity] || severityConfig.moderate;
    return (
      <span
        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.color}`}
      >
        {config.label}
      </span>
    );
  };

  const getInvestigationStatusBadge = (status) => {
    if (!status) return null;
    
    const statusConfig = {
      pending: {
        color: "bg-gray-100 text-gray-800",
        label: "Pending"
      },
      in_progress: {
        color: "bg-blue-100 text-blue-800",
        label: "In Progress"
      },
      completed: {
        color: "bg-green-100 text-green-800",
        label: "Completed"
      },
      suspended: {
        color: "bg-yellow-100 text-yellow-800",
        label: "Suspended"
      },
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

  if (loading) {
    return <LoadingSpinner />;
  }

  if (error || !caseData) {
    return (
      <div className="text-center py-12">
        <div className="text-red-600 mb-4">
          <ExclamationTriangleIcon className="h-12 w-12 mx-auto" />
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">
          Case Not Found
        </h3>
        <p className="text-gray-600 mb-4">
          {error || "The requested case could not be found."}
        </p>
        <button
          onClick={handleBack}
          className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700"
        >
          <ArrowLeftIcon className="h-4 w-4 mr-2" />
          Back to Disciplinary Cases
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
              Case: {caseData.caseNumber}
            </h1>
            <p className="text-gray-600">
              {caseData.employee?.firstName} {caseData.employee?.lastName} -{" "}
              {caseData.category}
            </p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          {getStatusBadge(caseData.status)}
          {getSeverityBadge(caseData.severity)}
          {getNextStatusOptions(caseData.status).length > 0 && (
            <button
              onClick={() => setShowStatusModal(true)}
              className="flex items-center px-3 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700"
            >
              <ClockIcon className="h-4 w-4 mr-2" />
              Update Status
            </button>
          )}
          <button
            onClick={handleEdit}
            className="flex items-center px-3 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
          >
            <PencilIcon className="h-4 w-4 mr-2" />
            Edit
          </button>
          <button
            onClick={() => setShowDeleteDialog(true)}
            className="flex items-center px-3 py-2 text-sm font-medium text-red-700 bg-white border border-red-300 rounded-md hover:bg-red-50"
          >
            <TrashIcon className="h-4 w-4 mr-2" />
            Delete
          </button>
        </div>
      </div>

      {/* Case Information */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Basic Information */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Case Information
            </h3>
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Employee
                  </label>
                  <div className="mt-1 flex items-center text-sm text-gray-900">
                    <UserIcon className="h-4 w-4 mr-1" />
                    {caseData.employee?.firstName}{" "}
                    {caseData.employee?.lastName}
                  </div>
                  <div className="text-sm text-gray-500">
                    ID: {caseData.employee?.employeeId}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Category
                  </label>
                  <p className="mt-1 text-sm text-gray-900">
                    {caseData.category}
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Incident Date
                  </label>
                  <div className="mt-1 flex items-center text-sm text-gray-900">
                    <CalendarIcon className="h-4 w-4 mr-1" />
                    {new Date(caseData.incidentDate).toLocaleDateString()}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Reported Date
                  </label>
                  <div className="mt-1 flex items-center text-sm text-gray-900">
                    <CalendarIcon className="h-4 w-4 mr-1" />
                    {new Date(caseData.reportDate).toLocaleDateString()}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Incident Details */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Incident Details
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Incident Location
                </label>
                <div className="mt-1 flex items-center text-sm text-gray-900">
                  <MapPinIcon className="h-4 w-4 mr-1" />
                  {caseData.incidentLocation}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Incident Description
                </label>
                <p className="mt-1 text-sm text-gray-900">
                  {caseData.description}
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Allegations
                </label>
                <p className="mt-1 text-sm text-gray-900">
                  {caseData.allegations}
                </p>
              </div>

              {caseData.notes && (
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Additional Notes
                  </label>
                  <p className="mt-1 text-sm text-gray-900">
                    {caseData.notes}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Investigation and Hearing */}
          {(caseData.investigationStartDate || caseData.hearingDate) && (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                Investigation & Hearing
              </h3>
              <div className="space-y-4">
                {caseData.investigationStartDate && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Investigation Start Date
                    </label>
                    <div className="mt-1 flex items-center text-sm text-gray-900">
                      <CalendarIcon className="h-4 w-4 mr-1" />
                      {new Date(
                        caseData.investigationStartDate
                      ).toLocaleDateString()}
                    </div>
                  </div>
                )}

                {caseData.hearingDate && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Hearing Date
                    </label>
                    <div className="mt-1 flex items-center text-sm text-gray-900">
                      <CalendarIcon className="h-4 w-4 mr-1" />
                      {new Date(caseData.hearingDate).toLocaleDateString()}
                    </div>
                  </div>
                )}

                {caseData.hearingMinutes && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Hearing Minutes
                    </label>
                    <p className="mt-1 text-sm text-gray-900">
                      {caseData.hearingMinutes}
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Case Workflow Timeline */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Case Workflow Timeline
            </h3>
            <div className="flow-root">
              <ul className="-mb-8">
                {/* Case Opened */}
                <li>
                  <div className="relative pb-8">
                    <span className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-gray-200" aria-hidden="true"></span>
                    <div className="relative flex space-x-3">
                      <div>
                        <span className="h-8 w-8 rounded-full bg-red-500 flex items-center justify-center ring-8 ring-white">
                          <ClockIcon className="h-4 w-4 text-white" />
                        </span>
                      </div>
                      <div className="min-w-0 flex-1 pt-1.5 flex justify-between space-x-4">
                        <div>
                          <p className="text-sm text-gray-500">
                            <span className="font-medium text-gray-900">Case Opened</span> - {new Date(caseData.createdAt).toLocaleDateString()}
                          </p>
                          <p className="text-sm text-gray-500">
                            Case reported by {caseData.reportedBy}
                          </p>
                        </div>
                        <div className="text-right text-sm whitespace-nowrap text-gray-500">
                          {getStatusBadge("open")}
                        </div>
                      </div>
                    </div>
                  </div>
                </li>

                {/* Investigation Started */}
                {caseData.investigationStartDate && (
                  <li>
                    <div className="relative pb-8">
                      <span className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-gray-200" aria-hidden="true"></span>
                      <div className="relative flex space-x-3">
                        <div>
                          <span className="h-8 w-8 rounded-full bg-yellow-500 flex items-center justify-center ring-8 ring-white">
                            <ClockIcon className="h-4 w-4 text-white" />
                          </span>
                        </div>
                        <div className="min-w-0 flex-1 pt-1.5 flex justify-between space-x-4">
                          <div>
                            <p className="text-sm text-gray-500">
                              <span className="font-medium text-gray-900">Investigation Started</span> - {new Date(caseData.investigationStartDate).toLocaleDateString()}
                            </p>
                            <p className="text-sm text-gray-500">
                              Investigation initiated
                            </p>
                          </div>
                          <div className="text-right text-sm whitespace-nowrap text-gray-500">
                            {getStatusBadge("under_investigation")}
                          </div>
                        </div>
                      </div>
                    </div>
                  </li>
                )}

                {/* Hearing Scheduled */}
                {caseData.hearingDate && (
                  <li>
                    <div className="relative pb-8">
                      <span className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-gray-200" aria-hidden="true"></span>
                      <div className="relative flex space-x-3">
                        <div>
                          <span className="h-8 w-8 rounded-full bg-blue-500 flex items-center justify-center ring-8 ring-white">
                            <ScaleIcon className="h-4 w-4 text-white" />
                          </span>
                        </div>
                        <div className="min-w-0 flex-1 pt-1.5 flex justify-between space-x-4">
                          <div>
                            <p className="text-sm text-gray-500">
                              <span className="font-medium text-gray-900">Hearing Scheduled</span> - {new Date(caseData.hearingDate).toLocaleDateString()}
                            </p>
                            <p className="text-sm text-gray-500">
                              {caseData.hearingLocation && `Location: ${caseData.hearingLocation}`}
                            </p>
                          </div>
                          <div className="text-right text-sm whitespace-nowrap text-gray-500">
                            {getStatusBadge("pending_hearing")}
                          </div>
                        </div>
                      </div>
                    </div>
                  </li>
                )}

                {/* Decision Made */}
                {caseData.decision && (
                  <li>
                    <div className="relative pb-8">
                      <span className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-gray-200" aria-hidden="true"></span>
                      <div className="relative flex space-x-3">
                        <div>
                          <span className="h-8 w-8 rounded-full bg-purple-500 flex items-center justify-center ring-8 ring-white">
                            <ScaleIcon className="h-4 w-4 text-white" />
                          </span>
                        </div>
                        <div className="min-w-0 flex-1 pt-1.5 flex justify-between space-x-4">
                          <div>
                            <p className="text-sm text-gray-500">
                              <span className="font-medium text-gray-900">Decision Made</span> - {caseData.decisionDate ? new Date(caseData.decisionDate).toLocaleDateString() : "Date not specified"}
                            </p>
                            <p className="text-sm text-gray-500">
                              Decision: {caseData.decision.replace('_', ' ').toUpperCase()}
                            </p>
                          </div>
                          <div className="text-right text-sm whitespace-nowrap text-gray-500">
                            {caseData.status === "pending_appeal" ? getStatusBadge("pending_appeal") : getStatusBadge("closed")}
                          </div>
                        </div>
                      </div>
                    </div>
                  </li>
                )}

                {/* Appeal Filed */}
                {caseData.appealFiled && (
                  <li>
                    <div className="relative">
                      <div className="relative flex space-x-3">
                        <div>
                          <span className="h-8 w-8 rounded-full bg-orange-500 flex items-center justify-center ring-8 ring-white">
                            <ExclamationTriangleIcon className="h-4 w-4 text-white" />
                          </span>
                        </div>
                        <div className="min-w-0 flex-1 pt-1.5 flex justify-between space-x-4">
                          <div>
                            <p className="text-sm text-gray-500">
                              <span className="font-medium text-gray-900">Appeal Filed</span> - {caseData.appealDate ? new Date(caseData.appealDate).toLocaleDateString() : "Date not specified"}
                            </p>
                            <p className="text-sm text-gray-500">
                              {caseData.appealOutcome ? `Outcome: ${caseData.appealOutcome}` : "Appeal pending"}
                            </p>
                          </div>
                          <div className="text-right text-sm whitespace-nowrap text-gray-500">
                            {getStatusBadge("appealed")}
                          </div>
                        </div>
                      </div>
                    </div>
                  </li>
                )}
              </ul>
            </div>
          </div>

          {/* Decision and Penalty */}
          {(caseData.decision || caseData.penalty) && (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                Decision & Penalty
              </h3>
              <div className="space-y-4">
                {caseData.decision && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Decision
                    </label>
                    <p className="mt-1 text-sm text-gray-900">
                      {caseData.decision.replace('_', ' ').toUpperCase()}
                    </p>
                  </div>
                )}

                {caseData.decisionDetails && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Decision Details
                    </label>
                    <p className="mt-1 text-sm text-gray-900 whitespace-pre-wrap">
                      {caseData.decisionDetails}
                    </p>
                  </div>
                )}

                {caseData.penalty && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Penalty
                    </label>
                    <p className="mt-1 text-sm text-gray-900">
                      {caseData.penalty}
                    </p>
                  </div>
                )}

                {caseData.decisionDate && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Decision Date
                    </label>
                    <div className="mt-1 flex items-center text-sm text-gray-900">
                      <CalendarIcon className="h-4 w-4 mr-1" />
                      {new Date(caseData.decisionDate).toLocaleDateString()}
                    </div>
                  </div>
                )}

                {/* Appeal Information */}
                {caseData.appealFiled && (
                  <div className="border-t pt-4">
                    <h4 className="text-md font-medium text-gray-900 mb-2">Appeal Information</h4>
                    <div className="space-y-2">
                      <div>
                        <label className="block text-sm font-medium text-gray-700">
                          Appeal Status
                        </label>
                        <p className="mt-1 text-sm text-gray-900">
                          {caseData.appealOutcome ? `Outcome: ${caseData.appealOutcome}` : "Pending"}
                        </p>
                      </div>
                      {caseData.appealDate && (
                        <div>
                          <label className="block text-sm font-medium text-gray-700">
                            Appeal Date
                          </label>
                          <div className="mt-1 flex items-center text-sm text-gray-900">
                            <CalendarIcon className="h-4 w-4 mr-1" />
                            {new Date(caseData.appealDate).toLocaleDateString()}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Workflow Progress */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Workflow Progress
            </h3>
            <div className="space-y-4">
              {/* Case Opened */}
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="h-8 w-8 rounded-full bg-green-500 flex items-center justify-center">
                    <CheckCircleIcon className="h-4 w-4 text-white" />
                  </div>
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium text-gray-900">Case Opened</p>
                  <p className="text-xs text-gray-500">{new Date(caseData.createdAt).toLocaleDateString()}</p>
                </div>
              </div>

              {/* Investigation */}
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className={`h-8 w-8 rounded-full flex items-center justify-center ${
                    caseData.investigationStartDate ? 'bg-green-500' : 'bg-gray-300'
                  }`}>
                    <ClockIcon className="h-4 w-4 text-white" />
                  </div>
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium text-gray-900">Investigation</p>
                  <p className="text-xs text-gray-500">
                    {caseData.investigationStartDate 
                      ? `Started ${new Date(caseData.investigationStartDate).toLocaleDateString()}`
                      : 'Not started'
                    }
                  </p>
                </div>
              </div>

              {/* Hearing */}
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className={`h-8 w-8 rounded-full flex items-center justify-center ${
                    caseData.hearingDate ? 'bg-green-500' : 'bg-gray-300'
                  }`}>
                    <ScaleIcon className="h-4 w-4 text-white" />
                  </div>
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium text-gray-900">Hearing</p>
                  <p className="text-xs text-gray-500">
                    {caseData.hearingDate 
                      ? `Scheduled ${new Date(caseData.hearingDate).toLocaleDateString()}`
                      : 'Not scheduled'
                    }
                  </p>
                </div>
              </div>

              {/* Decision */}
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className={`h-8 w-8 rounded-full flex items-center justify-center ${
                    caseData.decision ? 'bg-green-500' : 'bg-gray-300'
                  }`}>
                    <ScaleIcon className="h-4 w-4 text-white" />
                  </div>
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium text-gray-900">Decision</p>
                  <p className="text-xs text-gray-500">
                    {caseData.decision 
                      ? `${caseData.decision.replace('_', ' ').toUpperCase()} - ${caseData.decisionDate ? new Date(caseData.decisionDate).toLocaleDateString() : 'Date not specified'}`
                      : 'Not made'
                    }
                  </p>
                </div>
              </div>

              {/* Appeal */}
              {caseData.appealFiled && (
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="h-8 w-8 rounded-full bg-orange-500 flex items-center justify-center">
                      <ExclamationTriangleIcon className="h-4 w-4 text-white" />
                    </div>
                  </div>
                  <div className="ml-3">
                    <p className="text-sm font-medium text-gray-900">Appeal</p>
                    <p className="text-xs text-gray-500">
                      {caseData.appealOutcome 
                        ? `Outcome: ${caseData.appealOutcome}`
                        : 'Pending'
                      }
                    </p>
                  </div>
                </div>
              )}

              {/* Current Status */}
              <div className="border-t pt-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-700">Current Status:</span>
                  {getStatusBadge(caseData.status)}
                </div>
              </div>
            </div>
          </div>

          {/* Case Summary */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Case Summary</h3>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-600">
                    {caseData.witnesses?.length || 0}
                  </div>
                  <div className="text-sm text-gray-500">Witnesses</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">
                    {caseData.investigations?.length || 0}
                  </div>
                  <div className="text-sm text-gray-500">Investigations</div>
                </div>
              </div>
              
              {caseData.investigations && caseData.investigations.length > 0 && (
                <div className="border-t pt-4">
                  <h4 className="text-sm font-medium text-gray-700 mb-2">Investigation Status</h4>
                  <div className="space-y-2">
                    {caseData.investigations.map((investigation, index) => (
                      <div key={index} className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">{investigation.investigator}</span>
                        <span className={`px-2 py-1 rounded-full text-xs ${
                          investigation.status === 'completed' 
                            ? 'bg-green-100 text-green-800'
                            : investigation.status === 'in_progress'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}>
                          {investigation.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {caseData.witnesses && caseData.witnesses.length > 0 && (
                <div className="border-t pt-4">
                  <h4 className="text-sm font-medium text-gray-700 mb-2">Witness Status</h4>
                  <div className="space-y-2">
                    {caseData.witnesses.slice(0, 3).map((witness, index) => (
                      <div key={index} className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">{witness.firstName} {witness.lastName}</span>
                        <span className={`px-2 py-1 rounded-full text-xs ${
                          witness.status === 'interviewed' 
                            ? 'bg-green-100 text-green-800'
                            : witness.status === 'contacted'
                            ? 'bg-blue-100 text-blue-800'
                            : witness.status === 'unavailable'
                            ? 'bg-red-100 text-red-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}>
                          {witness.status}
                        </span>
                      </div>
                    ))}
                    {caseData.witnesses.length > 3 && (
                      <div className="text-xs text-gray-500 text-center">
                        +{caseData.witnesses.length - 3} more witnesses
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Actions</h3>
            <div className="space-y-3">
              <Link
                to={`/personnel/disciplinary/${caseData.id}/witnesses`}
                className="w-full flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700"
              >
                <UserIcon className="h-4 w-4 mr-2" />
                Manage Witnesses ({caseData.witnesses?.length || 0})
              </Link>
              <Link
                to={`/personnel/disciplinary/${caseData.id}/investigations`}
                className="w-full flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-green-600 border border-transparent rounded-md hover:bg-green-700"
              >
                <DocumentTextIcon className="h-4 w-4 mr-2" />
                Manage Investigations ({caseData.investigations?.length || 0})
              </Link>
              <Link
                to={`/personnel/disciplinary/${caseData.id}/documents`}
                className="w-full flex items-center justify-center px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
              >
                <DocumentTextIcon className="h-4 w-4 mr-2" />
                View Documents
              </Link>
            </div>
          </div>

          {/* Case Details */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Case Details
            </h3>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-gray-500 uppercase tracking-wide">
                  Reported By
                </label>
                <p className="mt-1 text-sm text-gray-900">
                  {caseData.reportedBy}
                </p>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 uppercase tracking-wide">
                  Last Updated
                </label>
                <p className="mt-1 text-sm text-gray-900">
                  {new Date(caseData.updatedAt).toLocaleDateString()}
                </p>
              </div>
              {caseData.createdByUser && (
                <div>
                  <label className="block text-xs font-medium text-gray-500 uppercase tracking-wide">
                    Created By
                  </label>
                  <p className="mt-1 text-sm text-gray-900">
                    {caseData.createdByUser.firstName}{" "}
                    {caseData.createdByUser.lastName}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Witnesses */}
      {caseData.witnesses && caseData.witnesses.length > 0 && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">Witnesses</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Contact
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Interview Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {caseData.witnesses.map((witness) => (
                  <tr key={witness.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {witness.firstName} {witness.lastName}
                      </div>
                      <div className="text-sm text-gray-500">
                        {witness.isEmployee ? "Employee" : "External"}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {witness.contactInfo?.phone || "N/A"}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {witness.statementDate
                        ? new Date(witness.statementDate).toLocaleDateString()
                        : "Not scheduled"}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getStatusBadge(witness.status)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Investigations */}
      {caseData.investigations && caseData.investigations.length > 0 && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-medium text-gray-900">Investigation Logs</h3>
              <Link
                to={`/personnel/disciplinary/${caseData.id}/investigations`}
                className="text-sm text-blue-600 hover:text-blue-800"
              >
                View All Investigations
              </Link>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Investigator
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Start Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    End Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Duration
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {caseData.investigations.map((investigation) => (
                  <tr key={investigation.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {investigation.investigator}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {new Date(investigation.startDate).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {investigation.endDate
                        ? new Date(investigation.endDate).toLocaleDateString()
                        : "Ongoing"}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getInvestigationStatusBadge(investigation.status)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {investigation.endDate
                        ? `${Math.ceil((new Date(investigation.endDate) - new Date(investigation.startDate)) / (1000 * 60 * 60 * 24))} days`
                        : `${Math.ceil((new Date() - new Date(investigation.startDate)) / (1000 * 60 * 60 * 24))} days`}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Status Update Modal */}
      {showStatusModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900">Update Case Status</h3>
                <button
                  onClick={() => setShowStatusModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <XMarkIcon className="h-6 w-6" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Current Status
                  </label>
                  <div className="p-3 bg-gray-50 rounded-md">
                    {getStatusBadge(caseData.status)}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    New Status
                  </label>
                  <select
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value)}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="">Select new status</option>
                    {getNextStatusOptions(caseData.status).map((status) => (
                      <option key={status} value={status}>
                        {status.replace('_', ' ').toUpperCase()}
                      </option>
                    ))}
                  </select>
                </div>

                {newStatus && (
                  <div className="p-3 bg-blue-50 rounded-md">
                    <p className="text-sm text-blue-800">
                      <strong>Note:</strong> Changing the status to "{newStatus.replace('_', ' ').toUpperCase()}" will update the case workflow.
                    </p>
                  </div>
                )}
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <button
                  onClick={() => setShowStatusModal(false)}
                  className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleStatusUpdate}
                  disabled={!newStatus || updatingStatus}
                  className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50"
                >
                  {updatingStatus ? "Updating..." : "Update Status"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={showDeleteDialog}
        onClose={() => setShowDeleteDialog(false)}
        onConfirm={handleDelete}
        title="Delete Case"
        message={`Are you sure you want to delete case "${caseData.caseNumber}"? This action cannot be undone.`}
        confirmText="Delete"
        confirmVariant="danger"
        loading={deleting}
      />
    </div>
  );
};

export default DisciplinaryDetail;
