import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { interviewsAPI, shortlistsAPI } from "../../../../api";
import {
  Button,
  Input,
  Select,
  TextArea,
  Alert,
} from "../../../../components/shared";
import { ArrowLeftIcon } from "@heroicons/react/24/outline";

const InterviewResultsEdit = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const [formData, setFormData] = useState({
    shortlistId: "",
    interviewDate: "",
    score: "",
    decision: "pending",
    feedback: "",
    notes: "",
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState(null);
  const [shortlists, setShortlists] = useState([]);

  useEffect(() => {
    fetchResult();
    fetchShortlists();
  }, [id]);

  const fetchResult = async () => {
    try {
      setFetching(true);
      const response = await interviewsAPI.getResultById(id);
      const data = response.data;
      setFormData({
        shortlistId: data.shortlistId || "",
        interviewDate: data.interviewDate
          ? new Date(data.interviewDate).toISOString().split("T")[0]
          : "",
        score: data.score || "",
        decision: data.decision || "pending",
        feedback: data.feedback || "",
        notes: data.notes || "",
      });
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to fetch interview result"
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

  const validateForm = () => {
    const newErrors = {};

    if (!formData.shortlistId) {
      newErrors.shortlistId = "Shortlist is required";
    }

    if (!formData.interviewDate) {
      newErrors.interviewDate = "Interview date is required";
    }

    if (!formData.score) {
      newErrors.score = "Score is required";
    } else {
      const score = parseInt(formData.score);
      if (isNaN(score) || score < 0 || score > 100) {
        newErrors.score = "Score must be between 0 and 100";
      }
    }

    if (!formData.decision) {
      newErrors.decision = "Decision is required";
    }

    if (!formData.feedback.trim()) {
      newErrors.feedback = "Feedback is required";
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
      await interviewsAPI.updateResult(id, formData);
      navigate(`/interviews/results/${id}`);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to update interview result"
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

  const handleCancel = () => {
    navigate(`/interviews/results/${id}`);
  };

  const decisionOptions = [
    { value: "passed", label: "Passed" },
    { value: "failed", label: "Failed" },
    { value: "pending", label: "Pending" },
  ];

  const shortlistOptions = shortlists.map((shortlist) => ({
    value: shortlist.id,
    label: `${shortlist.applicantName} - ${shortlist.jobTitle}`,
  }));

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

  if (error && !formData.shortlistId) {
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
          Edit Interview Result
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
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <Select
                  label="Shortlist"
                  value={formData.shortlistId}
                  onChange={(value) => handleChange("shortlistId", value)}
                  options={shortlistOptions}
                  error={errors.shortlistId}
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
                  label="Score (0-100)"
                  type="number"
                  min="0"
                  max="100"
                  value={formData.score}
                  onChange={(e) => handleChange("score", e.target.value)}
                  error={errors.score}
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

            <div>
              <TextArea
                label="Feedback"
                value={formData.feedback}
                onChange={(e) => handleChange("feedback", e.target.value)}
                rows={4}
                placeholder="Enter detailed feedback about the interview..."
                error={errors.feedback}
                required
              />
            </div>

            <div>
              <TextArea
                label="Notes"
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
                Update Result
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default InterviewResultsEdit;
