import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Card, Button, Badge, Alert } from "../../components/shared";
import { applicationsAPI } from "../../api";
import { 
  ArrowLeftIcon,
  DocumentTextIcon,
  CalendarIcon,
  UserIcon,
  BuildingOfficeIcon,
  CheckCircleIcon,
  ClockIcon,
  XCircleIcon
} from "@heroicons/react/24/outline";
import { toast } from "react-hot-toast";
import { Input } from "../../components/shared";
const ApplicationTracking = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (id) {
      fetchApplicationDetails();
    }
  }, [id]);

  const fetchApplicationDetails = async () => {
    setLoading(true);
    try {
      const response = await applicationsAPI.getMyApplicationById(id);
      console.log("Application Details Response:", response); // Debug log
      setApplication(response.data?.application);
    } catch (err) {
      console.error("Error fetching application details:", err);
      setError("Failed to load application details");
      toast.error("Failed to load application details");
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: "bg-yellow-100 text-yellow-800",
      reviewed: "bg-blue-100 text-blue-800",
      shortlisted: "bg-green-100 text-green-800",
      rejected: "bg-red-100 text-red-800",
      hired: "bg-purple-100 text-purple-800",
    };
    return colors[status] || "bg-gray-100 text-gray-800";
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "pending":
        return <ClockIcon className="h-5 w-5" />;
      case "reviewed":
        return <DocumentTextIcon className="h-5 w-5" />;
      case "shortlisted":
        return <CheckCircleIcon className="h-5 w-5" />;
      case "rejected":
        return <XCircleIcon className="h-5 w-5" />;
      case "hired":
        return <CheckCircleIcon className="h-5 w-5" />;
      default:
        return <DocumentTextIcon className="h-5 w-5" />;
    }
  };

  const getStatusMessage = (status) => {
    switch (status) {
      case "pending":
        return "Your application is being reviewed by our HR team.";
      case "reviewed":
        return "Your application has been reviewed and is under consideration.";
      case "shortlisted":
        return "Congratulations! You have been shortlisted for this position.";
      case "rejected":
        return "Unfortunately, your application was not selected for this position.";
      case "hired":
        return "Congratulations! You have been selected for this position.";
      default:
        return "Application status is being processed.";
    }
  };

  const getNextSteps = (status) => {
    switch (status) {
      case "pending":
        return [
          "HR team will review your application",
          "You will be notified via email about the next steps",
          "Review process typically takes 3-5 business days"
        ];
      case "reviewed":
        return [
          "Your application is under final consideration",
          "You may be contacted for additional information",
          "Final decision will be communicated soon"
        ];
      case "shortlisted":
        return [
          "You may be contacted for an interview",
          "Prepare for potential interview questions",
          "Keep your contact information updated"
        ];
      case "rejected":
        return [
          "Consider applying for other available positions",
          "Review your application for future opportunities",
          "Continue to check for new job openings"
        ];
      case "hired":
        return [
          "HR will contact you with next steps",
          "Prepare for onboarding process",
          "Complete any required documentation"
        ];
      default:
        return ["Please wait for further updates"];
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!application) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="max-w-md mx-auto text-center">
          <Alert color="red" className="mb-4">
            {error || "Application not found"}
          </Alert>
          <Button onClick={() => navigate("/employee/applications")}>
            Back to Applications
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <Button
            variant="outline"
            onClick={() => navigate("/employee/applications")}
            className="mb-4 flex items-center"
          >
            <ArrowLeftIcon className="h-4 w-4 mr-2" />
            Back to Applications
          </Button>
          
          <div className="text-center">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Application Tracking
            </h1>
            <p className="text-gray-600">
              Track the status of your application for {application.job?.title}
            </p>
          </div>
        </div>

        {/* Application Status Card */}
        <Card className="mb-8">
          <div className="p-6">
            <div className="text-center">
              <div className="flex justify-center mb-4">
                <div className={`p-4 rounded-full ${getStatusColor(application.status).replace('text-', 'bg-').replace('bg-', 'bg-').replace('100', '100')}`}>
                  {getStatusIcon(application.status)}
                </div>
              </div>
              
              <h2 className="text-2xl font-semibold text-gray-900 mb-2">
                {application.job?.title}
              </h2>
              
              <Badge className={`${getStatusColor(application.status)} text-lg px-4 py-2 mb-4`}>
                {application.status.charAt(0).toUpperCase() + application.status.slice(1)}
              </Badge>
              
              <p className="text-gray-600 mb-6">
                {getStatusMessage(application.status)}
              </p>
            </div>
          </div>
        </Card>

        {/* Application Details */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Job Information */}
          <Card>
            <div className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <BuildingOfficeIcon className="h-5 w-5 mr-2" />
                Job Information
              </h3>
              
              <div className="space-y-3">
                <div>
                  <span className="text-sm font-medium text-gray-500">Position:</span>
                  <p className="text-gray-900">{application.job?.title}</p>
                </div>
                
                <div>
                  <span className="text-sm font-medium text-gray-500">Department:</span>
                  <p className="text-gray-900">{application.job?.inventory?.department?.name || 'N/A'}</p>
                </div>
                
                <div>
                  <span className="text-sm font-medium text-gray-500">Job Type:</span>
                  <p className="text-gray-900">{application.job?.type}</p>
                </div>
                
                <div>
                  <span className="text-sm font-medium text-gray-500">Application Deadline:</span>
                  <p className="text-gray-900">
                    {application.job?.postingEnd ? formatDate(application.job.postingEnd) : 'N/A'}
                  </p>
                </div>
              </div>
            </div>
          </Card>

          {/* Application Timeline */}
          <Card>
            <div className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <CalendarIcon className="h-5 w-5 mr-2" />
                Application Timeline
              </h3>
              
              <div className="space-y-4">
                <div className="flex items-start">
                  <div className="flex-shrink-0">
                    <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                  </div>
                  <div className="ml-3">
                    <p className="text-sm font-medium text-gray-900">Application Submitted</p>
                    <p className="text-sm text-gray-500">{formatDate(application.createdAt)}</p>
                  </div>
                </div>
                
                {application.reviewedAt && (
                  <div className="flex items-start">
                    <div className="flex-shrink-0">
                      <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                    </div>
                    <div className="ml-3">
                      <p className="text-sm font-medium text-gray-900">Application Reviewed</p>
                      <p className="text-sm text-gray-500">{formatDate(application.reviewedAt)}</p>
                      {application.reviewer && (
                        <p className="text-sm text-gray-500">
                          by {application.reviewer.firstName} {application.reviewer.lastName}
                        </p>
                      )}
                    </div>
                  </div>
                )}
                
                <div className="flex items-start">
                  <div className="flex-shrink-0">
                    <div className={`w-3 h-3 rounded-full ${
                      application.status === 'pending' ? 'bg-yellow-500' :
                      application.status === 'rejected' ? 'bg-red-500' :
                      'bg-green-500'
                    }`}></div>
                  </div>
                  <div className="ml-3">
                    <p className="text-sm font-medium text-gray-900">Current Status</p>
                    <p className="text-sm text-gray-500">
                      {application.status.charAt(0).toUpperCase() + application.status.slice(1)}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* Review Notes */}
        {application.reviewNotes && (
          <Card className="mt-8">
            <div className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <DocumentTextIcon className="h-5 w-5 mr-2" />
                Review Notes
              </h3>
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-gray-700">{application.reviewNotes}</p>
              </div>
            </div>
          </Card>
        )}

        {/* Next Steps */}
        <Card className="mt-8">
          <div className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              What's Next?
            </h3>
            <ul className="space-y-2">
              {getNextSteps(application.status).map((step, index) => (
                <li key={index} className="flex items-start">
                  <div className="flex-shrink-0">
                    <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                  </div>
                  <p className="ml-3 text-gray-700">{step}</p>
                </li>
              ))}
            </ul>
          </div>
        </Card>

        {/* Actions */}
        <div className="mt-8 flex justify-center space-x-4">
          <Button
            variant="outline"
            onClick={() => navigate("/employee/jobs")}
          >
            Browse More Jobs
          </Button>
          <Button
            onClick={() => navigate("/employee/applications")}
          >
            View All Applications
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ApplicationTracking;
