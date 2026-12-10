import React, { useState, useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { toast } from "react-hot-toast";
import {
  MagnifyingGlassIcon,
  FunnelIcon,
  EyeIcon,
  PencilIcon,
  CheckCircleIcon,
  XMarkIcon,
  ClockIcon,
  UserIcon,
  CalendarIcon,
  DocumentTextIcon,
  ExclamationTriangleIcon,
  ShieldExclamationIcon,
  PlusIcon,
} from "@heroicons/react/24/outline";
import { disciplinaryAPI } from "../../../api/disciplinary";
import { LoadingSpinner, ConfirmDialog , Input, TextArea } from "../../../components/shared";

const InvestigationsManagement = () => {
  const { caseId } = useParams();
  const { user } = useSelector((state) => state.auth);
  const [caseData, setCaseData] = useState(null);
  const [investigations, setInvestigations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showInvestigationModal, setShowInvestigationModal] = useState(false);
  const [showHearingModal, setShowHearingModal] = useState(false);
  const [showDecisionModal, setShowDecisionModal] = useState(false);
  const [showViewInvestigationModal, setShowViewInvestigationModal] = useState(false);
  const [showEditInvestigationModal, setShowEditInvestigationModal] = useState(false);
  const [selectedInvestigation, setSelectedInvestigation] = useState(null);
  const [investigationData, setInvestigationData] = useState({
    investigator: "",
    startDate: new Date().toISOString().split('T')[0], // Today's date in YYYY-MM-DD format
    endDate: "",
    status: "pending",
    findings: "",
    recommendations: "",
    notes: "",
  });
  const [hearingData, setHearingData] = useState({
    hearingDate: "",
    hearingLocation: "",
    hearingPanel: "",
    hearingMinutes: "",
  });
  const [decisionData, setDecisionData] = useState({
    decisionDate: "",
    decision: "",
    decisionDetails: "",
    penalty: "",
  });

  useEffect(() => {
    if (caseId) {
      fetchCaseData();
    }
  }, [caseId]);

  const fetchCaseData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [caseResponse, investigationsResponse] = await Promise.all([
        disciplinaryAPI.getCase(caseId),
        disciplinaryAPI.getCaseInvestigations(caseId)
      ]);
      console.log("Case data:", caseResponse?.data?.case);
      console.log("Investigations data:", investigationsResponse?.data?.investigations);
      console.log("Investigations response structure:", investigationsResponse?.data);
      setCaseData(caseResponse?.data?.data?.case);
      setInvestigations(investigationsResponse?.data?.data?.investigations || investigationsResponse?.data?.investigations || []);
    } catch (error) {
      console.error("Error fetching case data:", error);
      setError("Failed to load case data. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleInvestigationSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await disciplinaryAPI.createInvestigation(caseId, investigationData);
      toast.success("Investigation created successfully");
      setShowInvestigationModal(false);
      setInvestigationData({
        investigator: "",
        startDate: new Date().toISOString().split('T')[0],
        endDate: "",
        status: "pending",
        findings: "",
        recommendations: "",
        notes: "",
      });
      fetchCaseData();
    } catch (error) {
      console.error("Error creating investigation:", error);
      toast.error(error.response?.data?.message || "Failed to create investigation");
    } finally {
      setLoading(false);
    }
  };

  const handleHearingSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await disciplinaryAPI.scheduleHearing(caseId, hearingData);
      toast.success("Hearing scheduled successfully");
      setShowHearingModal(false);
      setHearingData({
        hearingDate: "",
        hearingLocation: "",
        hearingPanel: "",
        hearingMinutes: "",
      });
      fetchCaseData();
    } catch (error) {
      console.error("Error scheduling hearing:", error);
      toast.error(error.response?.data?.message || "Failed to schedule hearing");
    } finally {
      setLoading(false);
    }
  };

  const handleDecisionSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      console.log("Submitting decision:", decisionData);
      // Remove decisionDate as backend sets it automatically
      const { decisionDate, ...decisionPayload } = decisionData;
      const response = await disciplinaryAPI.makeDecision(caseId, decisionPayload);
      console.log("Decision response:", response);
      toast.success("Decision recorded successfully");
      setShowDecisionModal(false);
      setDecisionData({
        decisionDate: "",
        decision: "",
        decisionDetails: "",
        penalty: "",
      });
      fetchCaseData();
    } catch (error) {
      console.error("Error recording decision:", error);
      toast.error(error.response?.data?.message || "Failed to record decision");
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e, setter) => {
    const { name, value } = e.target;
    setter((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      open: { color: "bg-red-100 text-red-800", label: "Open" },
      under_investigation: {
        color: "bg-yellow-100 text-yellow-800",
        label: "Under Investigation",
      },
      pending_hearing: {
        color: "bg-blue-100 text-blue-800",
        label: "Pending Hearing",
      },
      pending_decision: {
        color: "bg-purple-100 text-purple-800",
        label: "Pending Decision",
      },
      pending_appeal: {
        color: "bg-orange-100 text-orange-800",
        label: "Pending Appeal",
      },
      closed: { color: "bg-green-100 text-green-800", label: "Closed" },
      appealed: { color: "bg-orange-100 text-orange-800", label: "Appealed" },
    };
    const config = statusConfig[status] || statusConfig.open;
    return (
      <span
        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.color}`}
      >
        {config.label}
      </span>
    );
  };

  const getSeverityBadge = (severity) => {
    const severityConfig = {
      minor: { color: "bg-green-100 text-green-800", label: "Minor" },
      moderate: { color: "bg-yellow-100 text-yellow-800", label: "Moderate" },
      severe: { color: "bg-red-100 text-red-800", label: "Severe" },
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

  const formatDate = (dateString) => {
    if (!dateString) return "Not specified";
    try {
      return new Date(dateString).toLocaleDateString();
    } catch (error) {
      return "Invalid date";
    }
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

  const handleViewInvestigation = (investigation) => {
    setSelectedInvestigation(investigation);
    setShowViewInvestigationModal(true);
  };

  const handleEditInvestigation = (investigation) => {
    setSelectedInvestigation(investigation);
    setInvestigationData({
      investigator: investigation.investigator || "",
      startDate: investigation.startDate ? investigation.startDate.split('T')[0] : "",
      endDate: investigation.endDate ? investigation.endDate.split('T')[0] : "",
      status: investigation.status || "pending",
      findings: investigation.findings || "",
      recommendations: investigation.recommendations || "",
      notes: investigation.notes || "",
    });
    setShowEditInvestigationModal(true);
  };

  const handleUpdateInvestigation = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      console.log("Updating investigation:", { caseId, investigationId: selectedInvestigation.id, data: investigationData });
      await disciplinaryAPI.updateInvestigation(caseId, selectedInvestigation.id, investigationData);
      toast.success("Investigation updated successfully");
      setShowEditInvestigationModal(false);
      setSelectedInvestigation(null);
      setInvestigationData({
        investigator: "",
        startDate: new Date().toISOString().split('T')[0],
        endDate: "",
        status: "pending",
        findings: "",
        recommendations: "",
        notes: "",
      });
      fetchCaseData();
    } catch (error) {
      console.error("Error updating investigation:", error);
      toast.error(error.response?.data?.message || "Failed to update investigation");
    } finally {
      setLoading(false);
    }
  };

  const handleCompleteInvestigation = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      console.log("Completing investigation:", { investigationId: selectedInvestigation.id, data: {
        findings: investigationData.findings,
        recommendations: investigationData.recommendations,
      }});
      await disciplinaryAPI.completeInvestigation(selectedInvestigation.id, {
        findings: investigationData.findings,
        recommendations: investigationData.recommendations,
      });
      toast.success("Investigation completed successfully");
      setShowEditInvestigationModal(false);
      setSelectedInvestigation(null);
      setInvestigationData({
        investigator: "",
        startDate: new Date().toISOString().split('T')[0],
        endDate: "",
        status: "pending",
        findings: "",
        recommendations: "",
        notes: "",
      });
      fetchCaseData();
    } catch (error) {
      console.error("Error completing investigation:", error);
      toast.error(error.response?.data?.message || "Failed to complete investigation");
    } finally {
      setLoading(false);
    }
  };

  if (loading && !caseData) {
    return (
      <div className="flex justify-center items-center py-12">
        <LoadingSpinner />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-red-50 border border-red-200 rounded-md p-6 max-w-md">
          <div className="flex">
            <ExclamationTriangleIcon className="h-5 w-5 text-red-400" />
            <div className="ml-3">
              <h3 className="text-sm font-medium text-red-800">
                Error loading case data
              </h3>
              <div className="mt-2 text-sm text-red-700">
                <p>{error}</p>
              </div>
              <div className="mt-4">
                <button
                  onClick={fetchCaseData}
                  className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-red-700 bg-red-100 hover:bg-red-200"
                >
                  Try Again
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Investigation Management
              </h1>
              <p className="mt-2 text-gray-600">
                Manage investigation, hearing, and decision for case: {caseData?.caseNumber}
              </p>
            </div>
            <Link
              to={`/personnel/disciplinary/${caseId}`}
              className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md shadow-sm text-gray-700 bg-white hover:bg-gray-50"
            >
              Back to Case
            </Link>
          </div>
        </div>

        {/* Case Overview */}
        <div className="bg-white shadow rounded-lg mb-6">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">Case Overview</h3>
          </div>
          <div className="px-6 py-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <h4 className="text-sm font-medium text-gray-500">Employee</h4>
                <p className="mt-1 text-sm text-gray-900">
                  {caseData?.employee?.firstName} {caseData?.employee?.lastName}
                </p>
              </div>
              <div>
                <h4 className="text-sm font-medium text-gray-500">Status</h4>
                <div className="mt-1">{getStatusBadge(caseData?.status)}</div>
              </div>
              <div>
                <h4 className="text-sm font-medium text-gray-500">Severity</h4>
                <div className="mt-1">{getSeverityBadge(caseData?.severity)}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Investigations Section */}
        <div className="bg-white shadow rounded-lg mb-6">
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-medium text-gray-900">Investigations</h3>
              <button
                onClick={() => setShowInvestigationModal(true)}
                className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
              >
                <PlusIcon className="h-4 w-4 mr-2" />
                New Investigation
              </button>
            </div>
          </div>
          <div className="px-6 py-4">
            {investigations.length > 0 ? (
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
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {investigations.map((investigation) => (
                      <tr key={investigation.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">
                            {investigation.investigator}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {formatDate(investigation.startDate)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {investigation.endDate ? formatDate(investigation.endDate) : "Ongoing"}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {getInvestigationStatusBadge(investigation.status)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <div className="flex space-x-2">
                            <button
                              onClick={() => handleViewInvestigation(investigation)}
                              className="text-blue-600 hover:text-blue-900"
                            >
                              <EyeIcon className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => handleEditInvestigation(investigation)}
                              className="text-indigo-600 hover:text-indigo-900"
                            >
                              <PencilIcon className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-8">
                <DocumentTextIcon className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">No investigations</h3>
                <p className="mt-1 text-sm text-gray-500">
                  Get started by creating a new investigation.
                </p>
                <div className="mt-6">
                  <button
                    onClick={() => setShowInvestigationModal(true)}
                    className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
                  >
                    <PlusIcon className="h-4 w-4 mr-2" />
                    New Investigation
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Hearing Section */}
        <div className="bg-white shadow rounded-lg mb-6">
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-medium text-gray-900">Hearing</h3>
              {caseData?.status === "under_investigation" && (
                <button
                  onClick={() => setShowHearingModal(true)}
                  className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
                >
                  Schedule Hearing
                </button>
              )}
            </div>
          </div>
          <div className="px-6 py-4">
            {caseData?.hearingDate ? (
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <h4 className="text-sm font-medium text-gray-500">Hearing Date</h4>
                    <p className="mt-1 text-sm text-gray-900">
                      {formatDate(caseData.hearingDate)}
                    </p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-gray-500">Location</h4>
                    <p className="mt-1 text-sm text-gray-900">
                      {caseData.hearingLocation || "Not specified"}
                    </p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-gray-500">Panel</h4>
                    <p className="mt-1 text-sm text-gray-900">
                      {caseData.hearingPanel || "Not specified"}
                    </p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-gray-500">Status</h4>
                    <p className="mt-1 text-sm text-gray-900">
                      {caseData.hearingMinutes ? "Completed" : "Scheduled"}
                    </p>
                  </div>
                </div>
                {caseData.hearingMinutes && (
                  <div>
                    <h4 className="text-sm font-medium text-gray-500">Hearing Minutes</h4>
                    <p className="mt-1 text-sm text-gray-900 whitespace-pre-wrap">
                      {caseData.hearingMinutes}
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <p className="text-sm text-gray-500">No hearing scheduled yet.</p>
            )}
          </div>
        </div>

        {/* Decision Section */}
        <div className="bg-white shadow rounded-lg mb-6">
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-medium text-gray-900">Decision</h3>
              {(caseData?.status === "pending_decision" || 
                caseData?.status === "pending_appeal" ||
                (caseData?.status === "under_investigation" && investigations.some(inv => inv.status === "completed"))) && (
                <button
                  onClick={() => setShowDecisionModal(true)}
                  className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
                >
                  Record Decision
                </button>
              )}
            </div>
          </div>
          <div className="px-6 py-4">
            {caseData?.decisionDate || caseData?.decision || caseData?.decisionDetails ? (
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <h4 className="text-sm font-medium text-gray-500">Decision Date</h4>
                    <p className="mt-1 text-sm text-gray-900">
                      {caseData.decisionDate ? formatDate(caseData.decisionDate) : "Not specified"}
                    </p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-gray-500">Decision</h4>
                    <p className="mt-1 text-sm text-gray-900">
                      {caseData.decision ? caseData.decision.replace('_', ' ').toUpperCase() : "Not specified"}
                    </p>
                  </div>
                </div>
                {caseData.decisionDetails && (
                  <div>
                    <h4 className="text-sm font-medium text-gray-500">Decision Details</h4>
                    <p className="mt-1 text-sm text-gray-900 whitespace-pre-wrap">
                      {caseData.decisionDetails}
                    </p>
                  </div>
                )}
                {caseData.penalty && (
                  <div>
                    <h4 className="text-sm font-medium text-gray-500">Penalty</h4>
                    <p className="mt-1 text-sm text-gray-900">
                      {caseData.penalty}
                    </p>
                  </div>
                )}
                {caseData.decisionNotes && (
                  <div>
                    <h4 className="text-sm font-medium text-gray-500">Decision Notes</h4>
                    <p className="mt-1 text-sm text-gray-900 whitespace-pre-wrap">
                      {caseData.decisionNotes}
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-8">
                <DocumentTextIcon className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">No decision recorded yet</h3>
                <p className="mt-1 text-sm text-gray-500">
                  {caseData?.status === "under_investigation" 
                    ? "Complete the investigation to proceed with decision making."
                    : "Record a decision once the investigation is complete."}
                </p>
                {(caseData?.status === "pending_decision" || 
                  caseData?.status === "pending_appeal" ||
                  (caseData?.status === "under_investigation" && investigations.some(inv => inv.status === "completed"))) && (
                  <div className="mt-6">
                    <button
                      onClick={() => setShowDecisionModal(true)}
                      className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
                    >
                      Record Decision
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Investigation Modal */}
        {showInvestigationModal && (
          <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
            <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
              <div className="mt-3">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-medium text-gray-900">Start Investigation</h3>
                  <button
                    onClick={() => setShowInvestigationModal(false)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <XMarkIcon className="h-6 w-6" />
                  </button>
                </div>

                <form onSubmit={handleInvestigationSubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Investigator *
                    </label>
                    <Input
                      type="text"
                      name="investigator"
                      value={investigationData.investigator}
                      onChange={(e) => setInvestigationData(prev => ({ ...prev, [e.target.name]: e.target.value }))}
                      required
                      className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Start Date *
                    </label>
                    <Input
                      type="date"
                      name="startDate"
                      value={investigationData.startDate}
                      onChange={(e) => setInvestigationData(prev => ({ ...prev, [e.target.name]: e.target.value }))}
                      required
                      className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Expected End Date
                    </label>
                    <Input
                      type="date"
                      name="endDate"
                      value={investigationData.endDate}
                      onChange={(e) => setInvestigationData(prev => ({ ...prev, [e.target.name]: e.target.value }))}
                      className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Initial Notes
                    </label>
                    <TextArea
                      name="notes"
                      value={investigationData.notes}
                      onChange={(e) => setInvestigationData(prev => ({ ...prev, [e.target.name]: e.target.value }))}
                      rows={3}
                      className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>

                  <div className="flex justify-end space-x-3 pt-4">
                    <button
                      type="button"
                      onClick={() => setShowInvestigationModal(false)}
                      className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={loading}
                      className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50"
                    >
                      {loading ? "Starting..." : "Start Investigation"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* Hearing Modal */}
        {showHearingModal && (
          <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
            <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
              <div className="mt-3">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-medium text-gray-900">Schedule Hearing</h3>
                  <button
                    onClick={() => setShowHearingModal(false)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <XMarkIcon className="h-6 w-6" />
                  </button>
                </div>

                <form onSubmit={handleHearingSubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Hearing Date *
                    </label>
                    <Input
                      type="datetime-local"
                      name="hearingDate"
                      value={hearingData.hearingDate}
                      onChange={(e) => handleInputChange(e, setHearingData)}
                      required
                      className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Location *
                    </label>
                    <Input
                      type="text"
                      name="hearingLocation"
                      value={hearingData.hearingLocation}
                      onChange={(e) => handleInputChange(e, setHearingData)}
                      required
                      className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Hearing Panel
                    </label>
                    <TextArea
                      name="hearingPanel"
                      value={hearingData.hearingPanel}
                      onChange={(e) => handleInputChange(e, setHearingData)}
                      rows={2}
                      className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="List hearing panel members"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Hearing Minutes
                    </label>
                    <TextArea
                      name="hearingMinutes"
                      value={hearingData.hearingMinutes}
                      onChange={(e) => handleInputChange(e, setHearingData)}
                      rows={4}
                      className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Record hearing minutes"
                    />
                  </div>

                  <div className="flex justify-end space-x-3 pt-4">
                    <button
                      type="button"
                      onClick={() => setShowHearingModal(false)}
                      className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={loading}
                      className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50"
                    >
                      {loading ? "Scheduling..." : "Schedule Hearing"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* Decision Modal */}
        {showDecisionModal && (
          <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
            <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
              <div className="mt-3">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-medium text-gray-900">Record Decision</h3>
                  <button
                    onClick={() => setShowDecisionModal(false)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <XMarkIcon className="h-6 w-6" />
                  </button>
                </div>

                <form onSubmit={handleDecisionSubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Decision Date *
                    </label>
                    <Input
                      type="date"
                      name="decisionDate"
                      value={decisionData.decisionDate}
                      onChange={(e) => handleInputChange(e, setDecisionData)}
                      required
                      className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Decision *
                    </label>
                    <select
                      name="decision"
                      value={decisionData.decision}
                      onChange={(e) => handleInputChange(e, setDecisionData)}
                      required
                      className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="">Select decision</option>
                      <option value="no_action">No Action</option>
                      <option value="verbal_warning">Verbal Warning</option>
                      <option value="written_warning">Written Warning</option>
                      <option value="suspension">Suspension</option>
                      <option value="demotion">Demotion</option>
                      <option value="termination">Termination</option>
                      <option value="other">Other</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Decision Details *
                    </label>
                    <TextArea
                      name="decisionDetails"
                      value={decisionData.decisionDetails}
                      onChange={(e) => handleInputChange(e, setDecisionData)}
                      required
                      rows={4}
                      className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Provide detailed reasoning for the decision"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Penalty Details
                    </label>
                    <TextArea
                      name="penalty"
                      value={decisionData.penalty}
                      onChange={(e) => handleInputChange(e, setDecisionData)}
                      rows={3}
                      className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Details of any penalty imposed"
                    />
                  </div>

                  <div className="flex justify-end space-x-3 pt-4">
                    <button
                      type="button"
                      onClick={() => setShowDecisionModal(false)}
                      className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={loading}
                      className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50"
                    >
                      {loading ? "Recording..." : "Record Decision"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* View Investigation Modal */}
        {showViewInvestigationModal && selectedInvestigation && (
          <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
            <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
              <div className="mt-3">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-medium text-gray-900">Investigation Details</h3>
                  <button
                    onClick={() => setShowViewInvestigationModal(false)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <XMarkIcon className="h-6 w-6" />
                  </button>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Investigator</label>
                    <p className="mt-1 text-sm text-gray-900">{selectedInvestigation.investigator}</p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">Start Date</label>
                    <p className="mt-1 text-sm text-gray-900">{formatDate(selectedInvestigation.startDate)}</p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">End Date</label>
                    <p className="mt-1 text-sm text-gray-900">
                      {selectedInvestigation.endDate ? formatDate(selectedInvestigation.endDate) : "Ongoing"}
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">Status</label>
                    <div className="mt-1">{getInvestigationStatusBadge(selectedInvestigation.status)}</div>
                  </div>

                  {selectedInvestigation.findings && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Findings</label>
                      <p className="mt-1 text-sm text-gray-900 whitespace-pre-wrap">{selectedInvestigation.findings}</p>
                    </div>
                  )}

                  {selectedInvestigation.recommendations && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Recommendations</label>
                      <p className="mt-1 text-sm text-gray-900 whitespace-pre-wrap">{selectedInvestigation.recommendations}</p>
                    </div>
                  )}

                  {selectedInvestigation.notes && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Notes</label>
                      <p className="mt-1 text-sm text-gray-900 whitespace-pre-wrap">{selectedInvestigation.notes}</p>
                    </div>
                  )}
                </div>

                <div className="flex justify-end space-x-3 pt-4">
                  <button
                    onClick={() => setShowViewInvestigationModal(false)}
                    className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                  >
                    Close
                  </button>
                  <button
                    onClick={() => {
                      setShowViewInvestigationModal(false);
                      handleEditInvestigation(selectedInvestigation);
                    }}
                    className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
                  >
                    Edit Investigation
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Edit Investigation Modal */}
        {showEditInvestigationModal && selectedInvestigation && (
          <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
            <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
              <div className="mt-3">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-medium text-gray-900">Edit Investigation</h3>
                  <button
                    onClick={() => setShowEditInvestigationModal(false)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <XMarkIcon className="h-6 w-6" />
                  </button>
                </div>

                <form onSubmit={handleUpdateInvestigation} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Investigator *</label>
                    <Input
                      type="text"
                      name="investigator"
                      value={investigationData.investigator}
                      onChange={(e) => setInvestigationData(prev => ({ ...prev, [e.target.name]: e.target.value }))}
                      required
                      className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">Start Date *</label>
                    <Input
                      type="date"
                      name="startDate"
                      value={investigationData.startDate}
                      onChange={(e) => setInvestigationData(prev => ({ ...prev, [e.target.name]: e.target.value }))}
                      required
                      className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">End Date</label>
                    <Input
                      type="date"
                      name="endDate"
                      value={investigationData.endDate}
                      onChange={(e) => setInvestigationData(prev => ({ ...prev, [e.target.name]: e.target.value }))}
                      className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">Status</label>
                    <select
                      name="status"
                      value={investigationData.status}
                      onChange={(e) => setInvestigationData(prev => ({ ...prev, [e.target.name]: e.target.value }))}
                      className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="pending">Pending</option>
                      <option value="in_progress">In Progress</option>
                      <option value="completed">Completed</option>
                      <option value="suspended">Suspended</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">Findings</label>
                    <TextArea
                      name="findings"
                      value={investigationData.findings}
                      onChange={(e) => setInvestigationData(prev => ({ ...prev, [e.target.name]: e.target.value }))}
                      rows={4}
                      className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Record investigation findings"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">Recommendations</label>
                    <TextArea
                      name="recommendations"
                      value={investigationData.recommendations}
                      onChange={(e) => setInvestigationData(prev => ({ ...prev, [e.target.name]: e.target.value }))}
                      rows={4}
                      className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Record recommendations"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">Notes</label>
                    <TextArea
                      name="notes"
                      value={investigationData.notes}
                      onChange={(e) => setInvestigationData(prev => ({ ...prev, [e.target.name]: e.target.value }))}
                      rows={3}
                      className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Additional notes"
                    />
                  </div>

                  <div className="flex justify-end space-x-3 pt-4">
                    <button
                      type="button"
                      onClick={() => setShowEditInvestigationModal(false)}
                      className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleCompleteInvestigation}
                      disabled={loading}
                      className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700 disabled:opacity-50"
                    >
                      {loading ? "Completing..." : "Complete Investigation"}
                    </button>
                    <button
                      type="submit"
                      disabled={loading}
                      className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50"
                    >
                      {loading ? "Updating..." : "Update Investigation"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default InvestigationsManagement;
