import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Card, Button, Badge, Alert } from "../../components/shared";
import { jobsAPI, applicationsAPI } from "../../api";
import { 
  ArrowLeftIcon,
  BriefcaseIcon,
  CalendarIcon,
  ClockIcon,
  BuildingOfficeIcon,
  MapPinIcon,
  UserIcon,
  DocumentTextIcon,
  CheckCircleIcon
} from "@heroicons/react/24/outline";
import { toast } from "react-hot-toast";
import { Input } from "../../components/shared";
const EmployeeJobDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [hasApplied, setHasApplied] = useState(false);
  const [appliedApplication, setAppliedApplication] = useState(null);

  useEffect(() => {
    if (id) {
      fetchJobDetails();
      checkExistingApplication();
    }
  }, [id]);

  const fetchJobDetails = async () => {
    setLoading(true);
    try {
      const response = await jobsAPI.getById(id);
      console.log("Job Details Response:", response);
      setJob(response.data);
    } catch (err) {
      console.error("Error fetching job details:", err);
      setError("Failed to load job details");
      toast.error("Failed to load job details");
    } finally {
      setLoading(false);
    }
  };

  const checkExistingApplication = async () => {
    try {
      const response = await applicationsAPI.getMyApplications();
      console.log("My applications response:", response);
      
      if (response.data?.applications) {
        const existingApplication = response.data.applications.find(app => app.jobId === parseInt(id));
        if (existingApplication) {
          setHasApplied(true);
          setAppliedApplication(existingApplication);
          console.log("User has already applied for this job:", existingApplication);
        }
      }
    } catch (err) {
      console.error("Error checking existing application:", err);
      // Don't show error to user as this is not critical
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const getStatusColor = (status) => {
    const colors = {
      open: "bg-green-100 text-green-800",
      draft: "bg-gray-100 text-gray-800",
      closed: "bg-red-100 text-red-800",
      cancelled: "bg-yellow-100 text-yellow-800",
    };
    return colors[status] || "bg-gray-100 text-gray-800";
  };

  const getApplicationStatusColor = (status) => {
    const colors = {
      pending: "bg-yellow-100 text-yellow-800",
      reviewed: "bg-blue-100 text-blue-800",
      shortlisted: "bg-green-100 text-green-800",
      rejected: "bg-red-100 text-red-800",
      hired: "bg-purple-100 text-purple-800",
    };
    return colors[status] || "bg-gray-100 text-gray-800";
  };

  const handleApply = () => {
    if (hasApplied) {
      toast.error("You have already applied for this position!");
      return;
    }
    navigate(`/employee/jobs/${id}/apply`);
  };

  const handleViewApplication = () => {
    if (appliedApplication) {
      navigate(`/employee/applications/${appliedApplication.id}`);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="max-w-md mx-auto text-center">
          <Alert color="red" className="mb-4">
            {error || "Job not found"}
          </Alert>
          <Button onClick={() => navigate("/employee/jobs")}>
            Back to Job Listings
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
            onClick={() => navigate("/employee/jobs")}
            className="mb-4 flex items-center"
          >
            <ArrowLeftIcon className="h-4 w-4 mr-2" />
            Back to Job Listings
          </Button>
          
          <div className="text-center">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              {job.title}
            </h1>
            <div className="flex items-center justify-center space-x-4 mb-4">
              <Badge className={getStatusColor(job.status)}>
                {job.status}
              </Badge>
              <Badge className="bg-blue-100 text-blue-800">
                {job.type}
              </Badge>
              {hasApplied && appliedApplication && (
                <Badge className={getApplicationStatusColor(appliedApplication.status)}>
                  ✓ Applied - {appliedApplication.status}
                </Badge>
              )}
            </div>
            <p className="text-gray-600">
              {job.inventory?.department?.name || 'Department not specified'}
            </p>
          </div>
        </div>

        {/* Application Status Alert */}
        {hasApplied && appliedApplication && (
          <Card className="mb-8">
            <div className="p-6">
              <div className="flex items-center">
                <CheckCircleIcon className="h-6 w-6 text-green-500 mr-3" />
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900">
                    You have already applied for this position
                  </h3>
                  <p className="text-gray-600 mt-1">
                    Application Status: <span className="font-medium">{appliedApplication.status}</span>
                  </p>
                  <p className="text-sm text-gray-500 mt-1">
                    Applied on: {formatDate(appliedApplication.createdAt)}
                  </p>
                </div>
                <Button
                  onClick={handleViewApplication}
                  className="ml-4"
                >
                  View Application
                </Button>
              </div>
            </div>
          </Card>
        )}

        {/* Job Information */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Job Description */}
            <Card>
              <div className="p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <DocumentTextIcon className="h-5 w-5 mr-2" />
                  Job Description
                </h3>
                {job.jobDescription ? (
                  <div 
                    className="prose prose-sm max-w-none prose-headings:text-gray-900 prose-p:text-gray-700 prose-strong:text-gray-900 prose-ul:text-gray-700 prose-ol:text-gray-700 prose-li:text-gray-700"
                    style={{
                      lineHeight: '1.6',
                      fontSize: '14px'
                    }}
                    dangerouslySetInnerHTML={{ __html: job.jobDescription }}
                  />
                ) : (
                  <p className="text-gray-500 italic">No job description provided</p>
                )}
              </div>
            </Card>

            {/* Qualifications */}
            {job.qualifications && (
              <Card>
                <div className="p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                    <UserIcon className="h-5 w-5 mr-2" />
                    Required Qualifications
                  </h3>
                  <div 
                    className="prose prose-sm max-w-none prose-headings:text-gray-900 prose-p:text-gray-700 prose-strong:text-gray-900 prose-ul:text-gray-700 prose-ol:text-gray-700 prose-li:text-gray-700"
                    style={{
                      lineHeight: '1.6',
                      fontSize: '14px'
                    }}
                    dangerouslySetInnerHTML={{ __html: job.qualifications }}
                  />
                </div>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Job Details */}
            <Card>
              <div className="p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <BriefcaseIcon className="h-5 w-5 mr-2" />
                  Job Details
                </h3>
                
                <div className="space-y-4">
                  <div className="flex items-start">
                    <BuildingOfficeIcon className="h-5 w-5 text-gray-400 mt-1 mr-3" />
                    <div>
                      <p className="text-sm font-medium text-gray-500">Department</p>
                      <p className="text-gray-900">{job.inventory?.department?.name || 'N/A'}</p>
                    </div>
                  </div>

                  <div className="flex items-start">
                    <BriefcaseIcon className="h-5 w-5 text-gray-400 mt-1 mr-3" />
                    <div>
                      <p className="text-sm font-medium text-gray-500">Job Type</p>
                      <p className="text-gray-900">{job.type}</p>
                    </div>
                  </div>

                  <div className="flex items-start">
                    <CalendarIcon className="h-5 w-5 text-gray-400 mt-1 mr-3" />
                    <div>
                      <p className="text-sm font-medium text-gray-500">Posted Date</p>
                      <p className="text-gray-900">{formatDate(job.createdAt)}</p>
                    </div>
                  </div>

                  {job.postingEnd && (
                    <div className="flex items-start">
                      <ClockIcon className="h-5 w-5 text-gray-400 mt-1 mr-3" />
                      <div>
                        <p className="text-sm font-medium text-gray-500">Application Deadline</p>
                        <p className="text-gray-900">{formatDate(job.postingEnd)}</p>
                      </div>
                    </div>
                  )}

                  {job.location && (
                    <div className="flex items-start">
                      <MapPinIcon className="h-5 w-5 text-gray-400 mt-1 mr-3" />
                      <div>
                        <p className="text-sm font-medium text-gray-500">Location</p>
                        <p className="text-gray-900">{job.location}</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </Card>

            {/* Application Actions */}
            <Card>
              <div className="p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  Application
                </h3>
                
                {hasApplied ? (
                  <div className="space-y-4">
                    <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                      <div className="flex items-center">
                        <CheckCircleIcon className="h-5 w-5 text-green-500 mr-2" />
                        <span className="text-sm font-medium text-green-800">
                          You have already applied for this position
                        </span>
                      </div>
                    </div>
                    <Button
                      onClick={handleViewApplication}
                      className="w-full"
                    >
                      View My Application
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <p className="text-sm text-gray-600">
                      Ready to apply for this position? Click the button below to start your application.
                    </p>
                    <Button
                      onClick={handleApply}
                      className="w-full"
                    >
                      Apply Now
                    </Button>
                  </div>
                )}
              </div>
            </Card>
          </div>
        </div>

        {/* Additional Information */}
        {job.requirements && (
          <Card className="mt-8">
            <div className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Additional Requirements
              </h3>
              <div 
                className="prose prose-sm max-w-none prose-headings:text-gray-900 prose-p:text-gray-700 prose-strong:text-gray-900 prose-ul:text-gray-700 prose-ol:text-gray-700 prose-li:text-gray-700"
                style={{
                  lineHeight: '1.6',
                  fontSize: '14px'
                }}
                dangerouslySetInnerHTML={{ __html: job.requirements }}
              />
            </div>
          </Card>
        )}

        {/* Benefits */}
        {job.benefits && (
          <Card className="mt-8">
            <div className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Benefits & Perks
              </h3>
              <div 
                className="prose prose-sm max-w-none prose-headings:text-gray-900 prose-p:text-gray-700 prose-strong:text-gray-900 prose-ul:text-gray-700 prose-ol:text-gray-700 prose-li:text-gray-700"
                style={{
                  lineHeight: '1.6',
                  fontSize: '14px'
                }}
                dangerouslySetInnerHTML={{ __html: job.benefits }}
              />
            </div>
          </Card>
        )}
      </div>
    </div>
  );
};

export default EmployeeJobDetails;
