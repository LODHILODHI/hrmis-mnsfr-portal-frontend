import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { interviewsAPI, usersAPI } from "../../../../api";
import { usePermissions } from "../../../../hooks/usePermissions";
import { Button, Alert, Badge } from "../../../../components/shared";
import {
  ArrowLeftIcon,
  PencilIcon,
  TrashIcon,
  UserGroupIcon,
  CalendarIcon,
  ClockIcon,
  MapPinIcon,
  DocumentTextIcon,
} from "@heroicons/react/24/outline";

const InterviewPanelsDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const { hasPermission } = usePermissions();
  const [panel, setPanel] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [users, setUsers] = useState([]);

  useEffect(() => {
    fetchPanel();
    fetchUsers();
  }, [id]);

  const fetchPanel = async () => {
    try {
      setLoading(true);
      console.log("Fetching panel with ID:", id);
      console.log(
        "Auth token:",
        localStorage.getItem("token") ? "Present" : "Missing"
      );
      const response = await interviewsAPI.getPanelById(id);
      console.log("Panel response:", response);
      setPanel(response.data);
    } catch (err) {
      console.error("Error fetching panel:", err);
      console.error("Error status:", err.response?.status);
      console.error("Error message:", err.response?.data?.message);
      setError(
        err.response?.data?.message || "Failed to fetch interview panel"
      );
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      const response = await usersAPI.getAll({ limit: 100 });
      console.log("Detail - Users API Response:", response); // Debug log
      if (response.data && response.data.users) {
        setUsers(response.data.users);
        console.log("Detail - Users set:", response.data.users); // Debug log
      }
    } catch (err) {
      console.error("Failed to fetch users:", err);
    }
  };

  const handleEdit = () => {
    navigate(`/interviews/panels/${id}/edit`);
  };

  const handleDelete = async () => {
    try {
      await interviewsAPI.deletePanel(id);
      navigate("/interviews");
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to delete interview panel"
      );
    }
  };

  const handleGenerateEvaluationSheet = async () => {
    try {
      console.log("Generating evaluation sheet for panel:", id);
      console.log("Auth token present:", !!localStorage.getItem("token"));

      const response = await interviewsAPI.generateEvalSheet(id);
      console.log("Evaluation sheet response:", response);

      if (response.data.evalSheetUrl) {
        // Construct full URL for the PDF
        const baseURL = import.meta.env.VITE_API_URL || "http://localhost:5001";
        const fullUrl = `${baseURL.replace("/api", "")}${
          response.data.evalSheetUrl
        }`;
        console.log("Opening evaluation sheet URL:", fullUrl);
        // Open the generated sheet in a new tab
        window.open(fullUrl, "_blank");
      } else {
        console.error("No evalSheetUrl in response:", response);
        setError("Evaluation sheet URL not found in response");
      }
      fetchPanel(); // Refresh to update the generated status
    } catch (err) {
      console.error("Error generating evaluation sheet:", err);
      console.error("Error status:", err.response?.status);
      console.error("Error response:", err.response?.data);
      setError(
        err.response?.data?.message || "Failed to generate evaluation sheet"
      );
    }
  };

  const handleGenerateAttendanceSheet = async () => {
    try {
      const response = await interviewsAPI.generateAttendanceSheet(id);
      if (response.data.attendanceSheetUrl) {
        // Construct full URL for the PDF
        const baseURL = import.meta.env.VITE_API_URL || "http://localhost:5001";
        const fullUrl = `${baseURL.replace("/api", "")}${
          response.data.attendanceSheetUrl
        }`;
        // Open the generated sheet in a new tab
        window.open(fullUrl, "_blank");
      }
      fetchPanel(); // Refresh to update the generated status
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to generate attendance sheet"
      );
    }
  };

  const handleBack = () => {
    navigate("/interviews");
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      scheduled: { color: "blue", text: "Scheduled" },
      completed: { color: "green", text: "Completed" },
      cancelled: { color: "red", text: "Cancelled" },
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

  if (!panel) {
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
        <Alert color="red">Interview panel not found</Alert>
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
            Interview Panel Details
          </h1>
        </div>
        <div className="flex space-x-2">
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
          {hasPermission('job_management', 'action') && (
            <Button
              variant="outline"
              color="blue"
              onClick={handleGenerateEvaluationSheet}
              className="flex items-center"
            >
              <DocumentTextIcon className="h-4 w-4 mr-2" />
              Generate Eval Sheet
            </Button>
          )}
          {hasPermission('job_management', 'action') && (
            <Button
              variant="outline"
              color="green"
              onClick={handleGenerateAttendanceSheet}
              className="flex items-center"
            >
              <DocumentTextIcon className="h-4 w-4 mr-2" />
              Generate Attendance Sheet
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
              {panel.panelName}
            </h2>
            <div className="flex space-x-2">{getStatusBadge(panel.status)}</div>
          </div>
        </div>

        <div className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex items-start space-x-3">
              <UserGroupIcon className="h-5 w-5 text-gray-400 mt-1" />
              <div>
                <h3 className="text-sm font-medium text-gray-500">
                  Panel Name
                </h3>
                <p className="text-sm text-gray-900">{panel.panelName}</p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <UserGroupIcon className="h-5 w-5 text-gray-400 mt-1" />
              <div>
                <h3 className="text-sm font-medium text-gray-500">Job</h3>
                <p className="text-sm text-gray-900">
                  {panel.job?.title || "N/A"}
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <CalendarIcon className="h-5 w-5 text-gray-400 mt-1" />
              <div>
                <h3 className="text-sm font-medium text-gray-500">
                  Interview Date
                </h3>
                <p className="text-sm text-gray-900">
                  {new Date(panel.interviewDate).toLocaleDateString()}
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <ClockIcon className="h-5 w-5 text-gray-400 mt-1" />
              <div>
                <h3 className="text-sm font-medium text-gray-500">
                  Interview Time
                </h3>
                <p className="text-sm text-gray-900">{panel.interviewTime}</p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <MapPinIcon className="h-5 w-5 text-gray-400 mt-1" />
              <div>
                <h3 className="text-sm font-medium text-gray-500">
                  Interview Location
                </h3>
                <p className="text-sm text-gray-900">
                  {panel.interviewLocation}
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <CalendarIcon className="h-5 w-5 text-gray-400 mt-1" />
              <div>
                <h3 className="text-sm font-medium text-gray-500">Created</h3>
                <p className="text-sm text-gray-900">
                  {new Date(panel.createdAt).toLocaleDateString()}
                </p>
              </div>
            </div>
          </div>

          {/* Internal Interviewers */}
          {panel.internalInterviewers &&
            panel.internalInterviewers.length > 0 && (
              <div>
                <h3 className="text-sm font-medium text-gray-500 mb-2">
                  Internal Interviewers
                </h3>
                <div className="bg-gray-50 rounded-md p-4">
                  <div className="space-y-1">
                    {panel.internalInterviewers.map((userId, index) => {
                      // Try multiple comparison methods to handle type mismatches
                      const user = users.find((u) => 
                        u.id === userId || 
                        String(u.id) === String(userId) || 
                        Number(u.id) === Number(userId)
                      );
                      console.log("Detail - Looking for user with ID:", userId, "Type:", typeof userId); // Debug log
                      console.log("Detail - Available users:", users.map(u => ({ id: u.id, type: typeof u.id, name: `${u.firstName} ${u.lastName}` }))); // Debug log
                      console.log("Detail - Found user:", user); // Debug log
                      return (
                        <div key={index} className="text-sm text-gray-900">
                          • {user && user.firstName && user.lastName
                            ? `${user.firstName} ${user.lastName}`
                            : `User ID: ${userId}`}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

          {/* External Interviewers */}
          {panel.externalInterviewers &&
            panel.externalInterviewers.length > 0 && (
              <div>
                <h3 className="text-sm font-medium text-gray-500 mb-2">
                  External Interviewers
                </h3>
                <div className="bg-gray-50 rounded-md p-4">
                  <div className="space-y-1">
                    {panel.externalInterviewers.map((name, index) => (
                      <div key={index} className="text-sm text-gray-900">
                        • {name}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

          {/* Sheet Generation Status */}
          <div>
            <h3 className="text-sm font-medium text-gray-500 mb-2">
              Generated Sheets
            </h3>
            <div className="bg-gray-50 rounded-md p-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-900">
                    Evaluation Sheet:
                  </span>
                  <div className="flex items-center space-x-2">
                    {panel.evalSheetGenerated ? (
                      <>
                        <Badge color="green">Generated</Badge>
                        {panel.evalSheetUrl && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              const baseURL =
                                import.meta.env.VITE_API_URL ||
                                "http://localhost:5001";
                              const fullUrl = `${baseURL.replace("/api", "")}${
                                panel.evalSheetUrl
                              }`;
                              window.open(fullUrl, "_blank");
                            }}
                          >
                            View
                          </Button>
                        )}
                      </>
                    ) : (
                      <Badge color="yellow">Not Generated</Badge>
                    )}
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-900">
                    Attendance Sheet:
                  </span>
                  <div className="flex items-center space-x-2">
                    {panel.attendanceSheetGenerated ? (
                      <>
                        <Badge color="green">Generated</Badge>
                        {panel.attendanceSheetUrl && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              const baseURL =
                                import.meta.env.VITE_API_URL ||
                                "http://localhost:5001";
                              const fullUrl = `${baseURL.replace("/api", "")}${
                                panel.attendanceSheetUrl
                              }`;
                              window.open(fullUrl, "_blank");
                            }}
                          >
                            View
                          </Button>
                        )}
                      </>
                    ) : (
                      <Badge color="yellow">Not Generated</Badge>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {panel.notes && (
            <div>
              <h3 className="text-sm font-medium text-gray-500 mb-2">Notes</h3>
              <div className="bg-gray-50 rounded-md p-4">
                <p className="text-sm text-gray-900 whitespace-pre-wrap">
                  {panel.notes}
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
                Delete Interview Panel
              </h3>
              <p className="text-sm text-gray-500 mb-6">
                Are you sure you want to delete the interview panel "
                {panel.panelName}"? This action cannot be undone.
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
    </div>
  );
};

export default InterviewPanelsDetail;
