import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { interviewsAPI, shortlistsAPI, jobsAPI, usersAPI } from "../../../../api";
import {
  Button,
  Input,
  Select,
  TextArea,
  Alert,
  Card,
} from "../../../../components/shared";
import { 
  ArrowLeftIcon, 
  PlusIcon, 
  XMarkIcon, 
  UserIcon, 
  UserGroupIcon 
} from "@heroicons/react/24/outline";

const InterviewPanelsEdit = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const [formData, setFormData] = useState({
    panelName: "",
    jobId: "",
    interviewDate: "",
    interviewTime: "",
    interviewLocation: "",
    internalInterviewers: [],
    externalInterviewers: [],
    status: "scheduled",
    notes: "",
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState(null);
  const [shortlists, setShortlists] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [users, setUsers] = useState([]);
  const [newExternalInterviewer, setNewExternalInterviewer] = useState("");

  useEffect(() => {
    fetchPanel();
    fetchShortlists();
    fetchJobs();
    fetchUsers();
  }, [id]);

  const fetchPanel = async () => {
    try {
      setFetching(true);
      const response = await interviewsAPI.getPanelById(id);
      const data = response.data;
      setFormData({
        panelName: data.panelName || "",
        jobId: data.jobId || "",
        interviewDate: data.interviewDate
          ? new Date(data.interviewDate).toISOString().split("T")[0]
          : "",
        interviewTime: data.interviewTime || "",
        interviewLocation: data.interviewLocation || "",
        internalInterviewers: data.internalInterviewers || [],
        externalInterviewers: data.externalInterviewers || [],
        status: data.status || "scheduled",
        notes: data.notes || "",
      });
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to fetch interview panel"
      );
    } finally {
      setFetching(false);
    }
  };

  const fetchShortlists = async () => {
    try {
      const response = await shortlistsAPI.getAll({ status: "active" });
      setShortlists(response.data);
    } catch (err) {
      console.error("Failed to fetch shortlists:", err);
    }
  };

  const fetchJobs = async () => {
    try {
      const response = await jobsAPI.getAll({ limit: 100 });
      if (response.data) {
        setJobs(response.data);
      }
    } catch (err) {
      console.error("Failed to fetch jobs:", err);
    }
  };

  const fetchUsers = async () => {
    try {
      const response = await usersAPI.getAll({ limit: 100 });
      console.log("Edit - Users API Response:", response); // Debug log
      if (response.data && response.data.users) {
        setUsers(response.data.users);
        console.log("Edit - Users set:", response.data.users); // Debug log
      }
    } catch (err) {
      console.error("Failed to fetch users:", err);
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.panelName.trim()) {
      newErrors.panelName = "Panel name is required";
    }

    if (!formData.jobId) {
      newErrors.jobId = "Job is required";
    }

    if (!formData.interviewDate) {
      newErrors.interviewDate = "Interview date is required";
    }

    if (
      formData.interviewDate &&
      new Date(formData.interviewDate) <= new Date()
    ) {
      newErrors.interviewDate = "Interview date must be in the future";
    }

    if (!formData.interviewTime) {
      newErrors.interviewTime = "Interview time is required";
    }

    if (!formData.interviewLocation.trim()) {
      newErrors.interviewLocation = "Interview location is required";
    }

    if (
      formData.internalInterviewers.length === 0 &&
      formData.externalInterviewers.length === 0
    ) {
      newErrors.interviewers = "At least one interviewer is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setLoading(true);
    try {
      await interviewsAPI.updatePanel(id, formData);
      navigate(`/interviews/panels/${id}`);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to update interview panel"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));

    // Clear error when user starts typing
    if (errors[field]) {
      setErrors((prev) => ({
        ...prev,
        [field]: "",
      }));
    }
  };

  const addInternalInterviewer = (userId) => {
    console.log("Edit - Adding internal interviewer with ID:", userId, "Type:", typeof userId); // Debug log
    if (!formData.internalInterviewers.includes(userId)) {
      setFormData((prev) => ({
        ...prev,
        internalInterviewers: [...prev.internalInterviewers, userId],
      }));
      console.log("Edit - Added interviewer. New list:", [...formData.internalInterviewers, userId]); // Debug log
    }
    if (errors.interviewers) {
      setErrors((prev) => ({ ...prev, interviewers: "" }));
    }
  };

  const removeInternalInterviewer = (userId) => {
    setFormData((prev) => ({
      ...prev,
      internalInterviewers: prev.internalInterviewers.filter(
        (id) => id !== userId
      ),
    }));
  };

  const addExternalInterviewer = () => {
    if (
      newExternalInterviewer.trim() &&
      !formData.externalInterviewers.includes(newExternalInterviewer.trim())
    ) {
      setFormData((prev) => ({
        ...prev,
        externalInterviewers: [
          ...prev.externalInterviewers,
          newExternalInterviewer.trim(),
        ],
      }));
      setNewExternalInterviewer("");
      if (errors.interviewers) {
        setErrors((prev) => ({ ...prev, interviewers: "" }));
      }
    }
  };

  const removeExternalInterviewer = (name) => {
    setFormData((prev) => ({
      ...prev,
      externalInterviewers: prev.externalInterviewers.filter((n) => n !== name),
    }));
  };

  const handleCancel = () => {
    navigate(`/interviews/panels/${id}`);
  };

  const statusOptions = [
    { value: "scheduled", label: "Scheduled" },
    { value: "completed", label: "Completed" },
    { value: "cancelled", label: "Cancelled" },
  ];

  const jobOptions = jobs.map((job) => ({
    value: job.id,
    label: `${job.title} - ${job.inventory?.department || "N/A"}`,
  }));

  const userOptions = users.map((user) => {
    console.log("Edit - Creating user option:", { id: user.id, name: `${user.firstName} ${user.lastName}` }); // Debug log
    return {
      value: user.id,
      label: `${user.firstName} ${user.lastName} - ${user.role?.name || "N/A"}`,
    };
  });

  if (fetching) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-2 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (error && !formData.panelName) {
    return (
      <div className="space-y-6">
        <div className="flex items-center space-x-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate("/interviews")}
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

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-4">
        <Button
          variant="outline"
          size="sm"
          onClick={handleCancel}
          className="flex items-center"
        >
          <ArrowLeftIcon className="h-4 w-4 mr-2" />
          Back to Details
        </Button>
        <h1 className="text-2xl font-bold text-gray-900">
          Edit Interview Panel
        </h1>
      </div>

      {error && (
        <Alert color="red" onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-medium text-gray-900">Panel Details</h2>
        </div>
        <div className="p-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <Input
                  label="Panel Name"
                  value={formData.panelName}
                  onChange={(e) => handleChange("panelName", e.target.value)}
                  error={errors.panelName}
                  required
                />
              </div>

              <div>
                <Select
                  label="Job"
                  value={formData.jobId}
                  onChange={(value) => handleChange("jobId", value)}
                  options={jobOptions}
                  error={errors.jobId}
                  required
                />
              </div>

              <div>
                <Input
                  label="Interview Date"
                  type="date"
                  value={formData.interviewDate}
                  onChange={(e) =>
                    handleChange("interviewDate", e.target.value)
                  }
                  error={errors.interviewDate}
                  required
                />
              </div>

              <div>
                <Input
                  label="Interview Time"
                  type="time"
                  value={formData.interviewTime}
                  onChange={(e) =>
                    handleChange("interviewTime", e.target.value)
                  }
                  error={errors.interviewTime}
                  required
                />
              </div>

              <div className="md:col-span-2">
                <Input
                  label="Interview Location"
                  value={formData.interviewLocation}
                  onChange={(e) =>
                    handleChange("interviewLocation", e.target.value)
                  }
                  placeholder="e.g., Conference Room A, Building 2"
                  error={errors.interviewLocation}
                  required
                />
              </div>

              <div>
                <Select
                  label="Status"
                  value={formData.status}
                  onChange={(value) => handleChange("status", value)}
                  options={statusOptions}
                  error={errors.status}
                  required
                />
              </div>
            </div>

            {/* Interviewers Section */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-gray-900 flex items-center">
                <UserGroupIcon className="h-5 w-5 mr-2" />
                Interview Panel Members
              </h3>

              {errors.interviewers && (
                <div className="text-red-600 text-sm">
                  {errors.interviewers}
                </div>
              )}

              {/* Internal Interviewers */}
              <Card>
                <div className="p-4">
                  <h4 className="text-md font-medium text-gray-900 mb-3 flex items-center">
                    <UserIcon className="h-4 w-4 mr-2" />
                    Internal Interviewers
                  </h4>

                  <div className="space-y-3">
                    <div className="flex gap-2">
                      <Select
                        placeholder="Select internal interviewer"
                        value=""
                        onChange={(value) => addInternalInterviewer(value)}
                        options={userOptions.filter(
                          (user) =>
                            !formData.internalInterviewers.includes(user.value)
                        )}
                      />
                    </div>

                    {formData.internalInterviewers.length > 0 && (
                      <div className="space-y-2">
                        {formData.internalInterviewers.map((userId) => {
                          // Try multiple comparison methods to handle type mismatches
                          const user = users.find((u) => 
                            u.id === userId || 
                            String(u.id) === String(userId) || 
                            Number(u.id) === Number(userId)
                          );
                          console.log("Edit - Looking for user with ID:", userId, "Type:", typeof userId); // Debug log
                          console.log("Edit - Available users:", users.map(u => ({ id: u.id, type: typeof u.id, name: `${u.firstName} ${u.lastName}` }))); // Debug log
                          console.log("Edit - Found user:", user); // Debug log
                          return (
                            <div
                              key={userId}
                              className="flex items-center justify-between bg-gray-50 p-2 rounded"
                            >
                              <span className="text-sm">
                                {user && user.firstName && user.lastName
                                  ? `${user.firstName} ${user.lastName}`
                                  : `User ID: ${userId}`}
                              </span>
                              <Button
                                size="sm"
                                variant="outline"
                                color="red"
                                onClick={() =>
                                  removeInternalInterviewer(userId)
                                }
                              >
                                <XMarkIcon className="h-4 w-4" />
                              </Button>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              </Card>

              {/* External Interviewers */}
              <Card>
                <div className="p-4">
                  <h4 className="text-md font-medium text-gray-900 mb-3 flex items-center">
                    <UserIcon className="h-4 w-4 mr-2" />
                    External Interviewers
                  </h4>

                  <div className="space-y-3">
                    <div className="flex gap-2">
                      <Input
                        placeholder="Enter external interviewer name"
                        value={newExternalInterviewer}
                        onChange={(e) =>
                          setNewExternalInterviewer(e.target.value)
                        }
                        onKeyDown={(e) =>
                          e.key === "Enter" && addExternalInterviewer()
                        }
                      />
                      <Button
                        size="sm"
                        onClick={addExternalInterviewer}
                        disabled={!newExternalInterviewer.trim()}
                      >
                        <PlusIcon className="h-4 w-4" />
                      </Button>
                    </div>

                    {formData.externalInterviewers.length > 0 && (
                      <div className="space-y-2">
                        {formData.externalInterviewers.map((name, index) => (
                          <div
                            key={index}
                            className="flex items-center justify-between bg-gray-50 p-2 rounded"
                          >
                            <span className="text-sm">{name}</span>
                            <Button
                              size="sm"
                              variant="outline"
                              color="red"
                              onClick={() => removeExternalInterviewer(name)}
                            >
                              <XMarkIcon className="h-4 w-4" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </Card>
            </div>

            <div>
              <TextArea
                label="Notes"
                value={formData.notes}
                onChange={(e) => handleChange("notes", e.target.value)}
                rows={4}
                placeholder="Enter any additional notes about the interview panel..."
              />
            </div>

            <div className="flex justify-end space-x-3 pt-6 border-t">
              <Button
                type="button"
                variant="outline"
                onClick={handleCancel}
                disabled={loading}
              >
                Cancel
              </Button>
              <Button type="submit" loading={loading}>
                Update Panel
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default InterviewPanelsEdit;
