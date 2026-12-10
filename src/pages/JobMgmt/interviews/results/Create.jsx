import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { interviewsAPI, shortlistsAPI, applicationsAPI } from "../../../../api";
import {
  Button,
  Input,
  Select,
  TextArea,
  Alert,
  Card,
  FileInput,
} from "../../../../components/shared";
import {
  ArrowLeftIcon,
  UserIcon,
  CalendarIcon,
  ClockIcon,
  DocumentTextIcon,
  CheckIcon,
  XMarkIcon,
  PlusIcon,
} from "@heroicons/react/24/outline";
import { toast } from "react-hot-toast";

const InterviewResultsCreate = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    panelId: "",
    applicationId: "",
    interviewDate: "",
    attendance: false,
    attendanceTime: "",
    evalScores: {},
    totalScore: 0,
    averageScore: 0,
    overallRating: "",
    strengths: "",
    weaknesses: "",
    recommendations: "",
    decision: "on_hold",
    notes: "",
    physicalUploadUrl: "",
  });
  const [physicalFile, setPhysicalFile] = useState(null);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [panels, setPanels] = useState([]);
  const [applications, setApplications] = useState([]);
  const [selectedPanel, setSelectedPanel] = useState(null);
  const [selectedApplication, setSelectedApplication] = useState(null);

  useEffect(() => {
    fetchPanels();
    fetchApplications();
  }, []);

  const fetchPanels = async () => {
    try {
      const response = await interviewsAPI.getAllPanels({
        status: "scheduled",
      });
      setPanels(response.data);
    } catch (err) {
      console.error("Failed to fetch panels:", err);
    }
  };

  const fetchApplications = async () => {
    try {
      const response = await applicationsAPI.getAll({ status: "shortlisted" });
      setApplications(response.data.applications || []);
    } catch (err) {
      console.error("Failed to fetch applications:", err);
    }
  };

  // Evaluation criteria
  const evaluationCriteria = [
    { key: "technical_skills", label: "Technical Skills", maxScore: 25 },
    { key: "communication", label: "Communication Skills", maxScore: 20 },
    { key: "experience", label: "Relevant Experience", maxScore: 20 },
    { key: "problem_solving", label: "Problem Solving", maxScore: 15 },
    { key: "teamwork", label: "Teamwork & Collaboration", maxScore: 10 },
    { key: "motivation", label: "Motivation & Interest", maxScore: 10 },
  ];

  const ratingOptions = [
    { value: "excellent", label: "Excellent" },
    { value: "good", label: "Good" },
    { value: "average", label: "Average" },
    { value: "poor", label: "Poor" },
    { value: "unsatisfactory", label: "Unsatisfactory" },
  ];

  const decisionOptions = [
    { value: "selected", label: "Selected" },
    { value: "not_selected", label: "Not Selected" },
    { value: "on_hold", label: "On Hold" },
  ];

  const validateForm = () => {
    const newErrors = {};

    if (!formData.panelId) {
      newErrors.panelId = "Interview panel is required";
    }

    if (!formData.applicationId) {
      newErrors.applicationId = "Application is required";
    }

    if (!formData.interviewDate) {
      newErrors.interviewDate = "Interview date is required";
    }

    // Validate evaluation scores
    const totalScore = Object.values(formData.evalScores).reduce(
      (sum, score) => sum + (parseInt(score) || 0),
      0
    );
    if (totalScore === 0) {
      newErrors.evalScores = "At least one evaluation score is required";
    }

    if (!formData.overallRating) {
      newErrors.overallRating = "Overall rating is required";
    }

    if (!formData.decision) {
      newErrors.decision = "Decision is required";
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
      // Create a clean data object with only serializable values
      const resultData = {
        panelId: formData.panelId,
        applicationId: formData.applicationId,
        interviewDate: formData.interviewDate,
        attendance: formData.attendance,
        attendanceTime: formData.attendanceTime,
        evalScores: JSON.stringify(formData.evalScores),
        totalScore: formData.totalScore,
        averageScore: formData.averageScore,
        overallRating: formData.overallRating,
        strengths: formData.strengths,
        weaknesses: formData.weaknesses,
        recommendations: formData.recommendations,
        decision: formData.decision,
        notes: formData.notes,
        // physicalUploadUrl will be handled separately if needed
      };
      console.log("Sending result data:", resultData);
      await interviewsAPI.createResult(resultData);
      toast.success("Interview result created successfully!");
      navigate("/interviews");
    } catch (err) {
      const errorMessage = err.response?.data?.message || "Failed to create interview result";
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

  const handleScoreChange = (criteriaKey, score) => {
    const newScores = { ...formData.evalScores, [criteriaKey]: score };
    const totalScore = Object.values(newScores).reduce(
      (sum, s) => sum + (parseInt(s) || 0),
      0
    );
    const averageScore = totalScore / Object.keys(newScores).length;

    setFormData((prev) => ({
      ...prev,
      evalScores: newScores,
      totalScore,
      averageScore: Math.round(averageScore * 100) / 100,
    }));

    if (errors.evalScores) {
      setErrors((prev) => ({ ...prev, evalScores: "" }));
    }
  };

  const handlePanelChange = (panelId) => {
    setFormData((prev) => ({ ...prev, panelId }));
    const panel = panels.find((p) => p.id === panelId);
    setSelectedPanel(panel);
  };

  const handleApplicationChange = (applicationId) => {
    setFormData((prev) => ({ ...prev, applicationId }));
    const application = applications.find((a) => a.id === applicationId);
    setSelectedApplication(application);
  };

  const handleCancel = () => {
    navigate("/interviews");
  };

  const panelOptions = panels.map((panel) => ({
    value: panel.id,
    label: `${panel.panelName} - ${panel.job?.title || "N/A"}`,
  }));

  const applicationOptions = applications.map((app) => ({
    value: app.id,
    label: `${app.firstName} ${app.lastName} - ${app.job?.title || "N/A"}`,
  }));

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
          Create Interview Result
        </h1>
      </div>

      {error && (
        <Alert color="red" onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-medium text-gray-900">Result Details</h2>
        </div>
        <div className="p-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Basic Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <Select
                  label="Interview Panel"
                  value={formData.panelId}
                  onChange={(value) => handlePanelChange(value)}
                  options={panelOptions}
                  error={errors.panelId}
                  required
                />
              </div>

              <div>
                <Select
                  label="Applicant"
                  value={formData.applicationId}
                  onChange={(value) => handleApplicationChange(value)}
                  options={applicationOptions}
                  error={errors.applicationId}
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
                <Select
                  label="Decision"
                  value={formData.decision}
                  onChange={(value) => handleChange("decision", value)}
                  options={decisionOptions}
                  error={errors.decision}
                  required
                />
              </div>
            </div>

            {/* Attendance Section */}
            <Card>
              <div className="p-4">
                <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
                  <CheckIcon className="h-5 w-5 mr-2" />
                  Attendance
                </h3>

                <div className="space-y-4">
                  <div className="flex items-center">
                    <Input
                      type="checkbox"
                      id="attendance"
                      checked={formData.attendance}
                      onChange={(e) =>
                        handleChange("attendance", e.target.checked)
                      }
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                    />
                    <label
                      htmlFor="attendance"
                      className="ml-2 block text-sm text-gray-900"
                    >
                      Candidate attended the interview
                    </label>
                  </div>

                  {formData.attendance && (
                    <div>
                      <Input
                        label="Arrival Time"
                        type="time"
                        value={formData.attendanceTime}
                        onChange={(e) =>
                          handleChange("attendanceTime", e.target.value)
                        }
                        placeholder="When did the candidate arrive?"
                      />
                    </div>
                  )}
                </div>
              </div>
            </Card>

            {/* Evaluation Scoring */}
            <Card>
              <div className="p-4">
                <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
                  <DocumentTextIcon className="h-5 w-5 mr-2" />
                  Evaluation Scoring
                </h3>

                {errors.evalScores && (
                  <div className="text-red-600 text-sm mb-4">
                    {errors.evalScores}
                  </div>
                )}

                <div className="space-y-4">
                  {evaluationCriteria.map((criteria) => (
                    <div
                      key={criteria.key}
                      className="flex items-center justify-between p-3 bg-gray-50 rounded"
                    >
                      <div>
                        <label className="text-sm font-medium text-gray-900">
                          {criteria.label}
                        </label>
                        <p className="text-xs text-gray-500">
                          Max Score: {criteria.maxScore}
                        </p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Input
                          type="number"
                          min="0"
                          max={criteria.maxScore}
                          value={formData.evalScores[criteria.key] || ""}
                          onChange={(e) =>
                            handleScoreChange(criteria.key, e.target.value)
                          }
                          className="w-20"
                          placeholder="0"
                        />
                        <span className="text-sm text-gray-500">
                          / {criteria.maxScore}
                        </span>
                      </div>
                    </div>
                  ))}

                  <div className="flex items-center justify-between p-3 bg-blue-50 rounded border">
                    <span className="text-sm font-medium text-gray-900">
                      Total Score:
                    </span>
                    <span className="text-lg font-bold text-blue-600">
                      {formData.totalScore}/100
                    </span>
                  </div>

                  <div className="flex items-center justify-between p-3 bg-green-50 rounded border">
                    <span className="text-sm font-medium text-gray-900">
                      Average Score:
                    </span>
                    <span className="text-lg font-bold text-green-600">
                      {formData.averageScore}/100
                    </span>
                  </div>
                </div>
              </div>
            </Card>

            {/* Overall Assessment */}
            <Card>
              <div className="p-4">
                <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
                  <UserIcon className="h-5 w-5 mr-2" />
                  Overall Assessment
                </h3>

                <div className="space-y-4">
                  <div>
                    <Select
                      label="Overall Rating"
                      value={formData.overallRating}
                      onChange={(value) => handleChange("overallRating", value)}
                      options={ratingOptions}
                      error={errors.overallRating}
                      required
                    />
                  </div>

                  <div>
                    <TextArea
                      label="Strengths"
                      value={formData.strengths}
                      onChange={(e) =>
                        handleChange("strengths", e.target.value)
                      }
                      rows={3}
                      placeholder="List the candidate's key strengths..."
                    />
                  </div>

                  <div>
                    <TextArea
                      label="Areas for Improvement"
                      value={formData.weaknesses}
                      onChange={(e) =>
                        handleChange("weaknesses", e.target.value)
                      }
                      rows={3}
                      placeholder="List areas where the candidate can improve..."
                    />
                  </div>

                  <div>
                    <TextArea
                      label="Recommendations"
                      value={formData.recommendations}
                      onChange={(e) =>
                        handleChange("recommendations", e.target.value)
                      }
                      rows={3}
                      placeholder="Panel recommendations and next steps..."
                    />
                  </div>
                </div>
              </div>
            </Card>

            {/* Physical Upload */}
            <Card>
              <div className="p-4">
                <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
                  <DocumentTextIcon className="h-5 w-5 mr-2" />
                  Physical Documents (Optional)
                </h3>

                <div>
                  <FileInput
                    label="Upload Physical Evaluation Sheets"
                    name="physicalUpload"
                    accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                    onChange={(file) => setPhysicalFile(file)}
                    className="mb-4"
                  />
                  <p className="text-sm text-gray-500">
                    Upload scanned copies of physical evaluation sheets if
                    available
                  </p>
                </div>
              </div>
            </Card>

            {/* Additional Notes */}
            <div>
              <TextArea
                label="Additional Notes"
                value={formData.notes}
                onChange={(e) => handleChange("notes", e.target.value)}
                rows={4}
                placeholder="Enter any additional notes about the interview result..."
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
                Create Result
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default InterviewResultsCreate;
