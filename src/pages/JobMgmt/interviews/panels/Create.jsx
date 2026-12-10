import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  interviewsAPI,
  shortlistsAPI,
  jobsAPI,
  usersAPI,
} from "../../../../api";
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
  UserGroupIcon,
} from "@heroicons/react/24/outline";
import { toast } from "react-hot-toast";

const InterviewPanelsCreate = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    panelName: "",
    jobId: "",
    interviewDate: "",
    interviewTime: "",
    interviewLocation: "",
    internalInterviewers: [],
    externalInterviewers: [],
    notes: "",
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [shortlists, setShortlists] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [users, setUsers] = useState([]);
  const [newExternalInterviewer, setNewExternalInterviewer] = useState("");

  useEffect(() => {
    fetchShortlists();
    fetchJobs();
    fetchUsers();
  }, []);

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
      console.log("Users API Response:", response); // Debug log
      if (response.data && response.data.users) {
        setUsers(response.data.users);
        console.log("Users set:", response.data.users); // Debug log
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
      const panelData = {
        ...formData,
        interviewDate: `${formData.interviewDate}T${formData.interviewTime}`,
      };
      await interviewsAPI.createPanel(panelData);
      toast.success("Interview panel created successfully!");
      navigate("/interviews");
    } catch (err) {
      const errorMessage =
        err.response?.data?.message || "Failed to create interview panel";
      setError(errorMessage);
      toast.error(errorMessage);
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
    console.log("Adding internal interviewer with ID:", userId, "Type:", typeof userId); // Debug log
    if (!formData.internalInterviewers.includes(userId)) {
      setFormData((prev) => ({
        ...prev,
        internalInterviewers: [...prev.internalInterviewers, userId],
      }));
      console.log("Added interviewer. New list:", [...formData.internalInterviewers, userId]); // Debug log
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
    navigate("/interviews");
  };

  const jobOptions = jobs.map((job) => ({
    value: job.id,
    label: `${job.title} - ${job.inventory?.department || "N/A"}`,
  }));

  const userOptions = users.map((user) => {
    console.log("Creating user option:", { id: user.id, name: `${user.firstName} ${user.lastName}` }); // Debug log
    return {
      value: user.id,
      label: `${user.firstName} ${user.lastName} - ${user.role?.name || "N/A"}`,
    };
  });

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
          Back to List
        </Button>
        <h1 className="text-2xl font-bold text-gray-900">
          Create Interview Panel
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
                          console.log("Looking for user with ID:", userId, "Type:", typeof userId); // Debug log
                          console.log("Available users:", users.map(u => ({ id: u.id, type: typeof u.id, name: `${u.firstName} ${u.lastName}` }))); // Debug log
                          console.log("Found user:", user); // Debug log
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
                Create Panel
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default InterviewPanelsCreate;
