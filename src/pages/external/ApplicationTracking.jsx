import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, Button, Alert, Input } from "../../components/shared";
import { applicationsAPI } from "../../api";
import {
  MagnifyingGlassIcon,
  DocumentTextIcon,
  ClockIcon,
  CheckCircleIcon,
  XCircleIcon,
  ExclamationTriangleIcon,
  ArrowLeftIcon,
} from "@heroicons/react/24/outline";

const ApplicationTracking = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    nationalId: "",
    email: "",
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [applications, setApplications] = useState(null);
  const [error, setError] = useState("");

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    // Clear errors when user starts typing
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: null }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.nationalId.trim()) {
      newErrors.nationalId = "National ID is required";
    }
    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Please enter a valid email address";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setLoading(true);
    setError("");
    setApplications(null);

    try {
      const response = await applicationsAPI.track(
        formData.nationalId.trim(),
        formData.email.trim()
      );
      setApplications(response.applications || []);
    } catch (err) {
      console.error("Error tracking application:", err);
      if (err.response?.status === 404) {
        setError(
          "No applications found with the provided National ID and email."
        );
      } else {
        setError(
          err.response?.data?.message ||
            "Failed to track application. Please try again."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status) => {
    switch (status?.toLowerCase()) {
      case "pending":
        return <DocumentTextIcon className="w-5 h-5 text-blue-500" />;
      case "reviewed":
        return <ClockIcon className="w-5 h-5 text-yellow-500" />;
      case "shortlisted":
        return <CheckCircleIcon className="w-5 h-5 text-green-500" />;
      case "rejected":
        return <XCircleIcon className="w-5 h-5 text-red-500" />;
      case "hired":
        return <ExclamationTriangleIcon className="w-5 h-5 text-purple-500" />;
      case "offer_letter_issued":
        return <DocumentTextIcon className="w-5 h-5 text-purple-800" />;
      default:
        return <DocumentTextIcon className="w-5 h-5 text-gray-500" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case "pending":
        return "bg-blue-100 text-blue-800";
      case "reviewed":
        return "bg-yellow-100 text-yellow-800";
      case "shortlisted":
        return "bg-green-100 text-green-800";
      case "rejected":
        return "bg-red-100 text-red-800";
      case "hired":
        return "bg-purple-100 text-purple-800";
      case "offer_letter_issued":
        return "bg-purple-100 text-purple-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const handleBackToHome = () => {
    navigate("/external");
  };

  const handleViewJobs = () => {
    navigate("/external/jobs");
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <MagnifyingGlassIcon className="h-16 w-16 text-blue-600" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Track Your Application
          </h1>
          <p className="text-gray-600">
            Enter your National ID and email to check the status of your job
            applications
          </p>
        </div>

        {/* Tracking Form */}
        <Card className="mb-8">
          <div className="p-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label="National ID"
                  value={formData.nationalId}
                  onChange={(e) =>
                    handleInputChange("nationalId", e.target.value)
                  }
                  error={errors.nationalId}
                  placeholder="Enter your National ID"
                  required
                />
                <Input
                  label="Email Address"
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleInputChange("email", e.target.value)}
                  error={errors.email}
                  placeholder="Enter your email address"
                  required
                />
              </div>

              <div className="flex justify-center">
                <Button
                  type="submit"
                  disabled={loading}
                  className="flex items-center"
                >
                  {loading ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Tracking...
                    </>
                  ) : (
                    <>
                      <MagnifyingGlassIcon className="w-4 h-4 mr-2" />
                      Track Application
                    </>
                  )}
                </Button>
              </div>
            </form>
          </div>
        </Card>

        {/* Error Display */}
        {error && (
          <Alert color="red" className="mb-6">
            {error}
          </Alert>
        )}

        {/* Results */}
        {applications && (
          <Card>
            <div className="p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                Your Applications ({applications.length})
              </h2>

              {applications.length === 0 ? (
                <div className="text-center py-8">
                  <DocumentTextIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">No applications found.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {applications.map((application) => (
                    <div
                      key={application.id}
                      className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center mb-2">
                            {getStatusIcon(application.status)}
                            <h3 className="text-lg font-medium text-gray-900 ml-2">
                              {application.job?.title || "Unknown Position"}
                            </h3>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-600">
                            <div>
                              <span className="font-medium">
                                Application ID:
                              </span>
                              <br />
                              {application.id}
                            </div>
                            <div>
                              <span className="font-medium">Applied:</span>
                              <br />
                              {formatDate(application.createdAt)}
                            </div>
                            <div>
                              <span className="font-medium">Last Updated:</span>
                              <br />
                              {formatDate(application.updatedAt)}
                            </div>
                          </div>
                        </div>
                        <div className="ml-4">
                          <span
                            className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(
                              application.status
                            )}`}
                          >
                            {application.status === "pending" && "SUBMITTED"}
                            {application.status === "reviewed" &&
                              "UNDER REVIEW"}
                            {application.status === "shortlisted" &&
                              "SHORTLISTED"}
                            {application.status === "rejected" && "REJECTED"}
                            {application.status === "hired" && "HIRED"}
                            {application.status === "offer_letter_issued" &&
                              "Offer Letter Issued"}
                            {!application.status && "UNKNOWN"}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </Card>
        )}

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center mt-8">
          <Button
            variant="outline"
            onClick={handleBackToHome}
            className="flex items-center"
          >
            <ArrowLeftIcon className="w-4 h-4 mr-2" />
            Back to Home
          </Button>
          <Button onClick={handleViewJobs} className="flex items-center">
            <DocumentTextIcon className="w-4 h-4 mr-2" />
            View Job Opportunities
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ApplicationTracking;
