import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { applicationsAPI, offerLettersAPI, interviewsAPI } from "../../../api";
import { usePermissions } from "../../../hooks/usePermissions";
import { Button, Alert, Badge, TextArea, Input } from "../../../components/shared";
import {
  ArrowLeftIcon,
  PencilIcon,
  TrashIcon,
  UserIcon,
  EnvelopeIcon,
  PhoneIcon,
  BriefcaseIcon,
  CalendarIcon,
  AcademicCapIcon,
  DocumentTextIcon,
  TrophyIcon,
  DocumentArrowDownIcon,
  DocumentCheckIcon,
  CheckCircleIcon,
  XCircleIcon,
  ClockIcon,
} from "@heroicons/react/24/outline";
import { toast } from "react-hot-toast";

const ApplicationsDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const { hasPermission } = usePermissions();
  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [selectedAction, setSelectedAction] = useState(null);
  const [statusReason, setStatusReason] = useState("");
  const [showInterviewModal, setShowInterviewModal] = useState(false);
  const [interviewData, setInterviewData] = useState({
    interviewDate: "",
    interviewTime: "",
    interviewLocation: "",
    sendEmailNow: true,
    emailSubject: "",
    emailBody: "",
  });
  const [showOfferLetterModal, setShowOfferLetterModal] = useState(false);
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [offerLetterData, setOfferLetterData] = useState({
    jobTitle: "",
    employmentType: "",
    department: "",
    reportingTo: "",
    startDate: "",
    endDate: "",
    salary: "",
    benefits: "",
    probationPeriod: "",
    terms: "",
  });
  const [emailData, setEmailData] = useState({
    emailSubject: "",
    emailBody: "",
  });
  const [interviewResult, setInterviewResult] = useState(null);

  useEffect(() => {
    fetchApplication();
    fetchInterviewResult();
  }, [id]);

  const fetchApplication = async () => {
    try {
      setLoading(true);
      const response = await applicationsAPI.getById(id);
      setApplication(response.data.application);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch application");
    } finally {
      setLoading(false);
    }
  };

  const fetchInterviewResult = async () => {
    try {
      console.log("Fetching interview result for application ID:", id);
      const response = await interviewsAPI.getResultsByApplication(id);
      console.log("Interview result response:", response);

      if (response.data && response.data.length > 0) {
        // Get the most recent result for this specific application
        const mostRecentResult = response.data[0]; // Results are ordered by createdAt DESC
        console.log("Setting interview result:", mostRecentResult);
        setInterviewResult(mostRecentResult);
      } else {
        console.log("No interview results found for this application");
        setInterviewResult(null);
      }
    } catch (err) {
      // Interview result might not exist, which is fine
      console.log("Error fetching interview result:", err);
      console.log("No interview result found for this application");
      setInterviewResult(null);
    }
  };

  const handleEdit = () => {
    navigate(`/applications/${id}/edit`);
  };

  const handleDelete = async () => {
    try {
      await applicationsAPI.delete(id);
      navigate("/applications");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete application");
    }
  };

  const handleStatusUpdate = async (status) => {
    try {
      await applicationsAPI.updateStatus(id, status, statusReason);
      toast.success("Application status updated successfully!");
      setShowStatusModal(false);
      setSelectedAction(null);
      setStatusReason("");
      fetchApplication();
    } catch (err) {
      const errorMessage =
        err.response?.data?.message || "Failed to update application status";
      setError(errorMessage);
      toast.error(errorMessage);
    }
  };

  const handleShortlistWithInterview = async () => {
    try {
      // If application is not already shortlisted, update status first
      if (application.status !== "shortlisted") {
        await applicationsAPI.updateStatus(id, "shortlisted", statusReason);
      }

      // Schedule/update the interview if details are provided
      if (
        interviewData.interviewDate ||
        interviewData.interviewTime ||
        interviewData.interviewLocation
      ) {
        await applicationsAPI.scheduleInterview(id, {
          interviewDate: interviewData.interviewDate,
          interviewTime: interviewData.interviewTime,
          interviewLocation: interviewData.interviewLocation,
          sendEmailNow: interviewData.sendEmailNow,
          emailSubject: interviewData.emailSubject,
          emailBody: interviewData.emailBody,
        });
      }

      toast.success(
        "Application shortlisted and interview scheduled successfully!"
      );
      setShowInterviewModal(false);
      setInterviewData({
        interviewDate: "",
        interviewTime: "",
        interviewLocation: "",
        sendEmailNow: true,
        emailSubject: "",
        emailBody: "",
      });
      setStatusReason("");
      fetchApplication();
    } catch (err) {
      const errorMessage =
        err.response?.data?.message || "Failed to update interview details";
      setError(errorMessage);
      toast.error(errorMessage);
    }
  };

  const openStatusModal = (action, newStatus) => {
    setSelectedAction({ action, newStatus });
    setStatusReason("");
    setShowStatusModal(true);
  };

  const openInterviewModal = () => {
    // Pre-fill with existing interview details if available
    setInterviewData({
      interviewDate: application?.interviewDate || "",
      interviewTime: application?.interviewTime || "",
      interviewLocation: application?.interviewLocation || "",
      sendEmailNow: true,
      emailSubject: `Interview Invitation - ${
        application?.job?.title || "Position"
      }`,
      emailBody: `Dear ${application?.firstName} ${application?.lastName},

We are pleased to inform you that your application for the position of ${
        application?.job?.title || "the position"
      } has been shortlisted.

We would like to invite you for an interview.

Best regards,
${user?.firstName} ${user?.lastName}`,
    });
    setShowInterviewModal(true);
  };

  const getActionConfig = (action) => {
    const configs = {
      review: {
        title: "Mark as Reviewed",
        message: "Are you sure you want to mark this application as reviewed?",
        color: "blue",
        requireReason: false,
      },
      shortlist: {
        title: "Shortlist Application",
        message: "Are you sure you want to shortlist this application?",
        color: "green",
        requireReason: true,
        reasonLabel: "Reason for shortlisting",
        reasonPlaceholder:
          "Please provide a reason for shortlisting this candidate...",
      },
      reject: {
        title: "Reject Application",
        message: "Are you sure you want to reject this application?",
        color: "red",
        requireReason: true,
        reasonLabel: "Reason for rejection",
        reasonPlaceholder:
          "Please provide a reason for rejecting this candidate...",
      },
      hire: {
        title: "Mark as Hired",
        message:
          "Are you sure you want to mark this application as hired? Note: This requires a completed interview result with 'selected' decision.",
        color: "purple",
        requireReason: true,
        reasonLabel: "Reason for hiring",
        reasonPlaceholder:
          "Please provide a reason for hiring this candidate...",
      },
    };
    return configs[action] || {};
  };

  const handleBack = () => {
    navigate("/applications");
  };

  const getApplicantTypeBadge = (type) => {
    const typeConfig = {
      internal: { color: "blue", text: "Internal" },
      external: { color: "green", text: "External" },
    };
    const config = typeConfig[type] || { color: "gray", text: type };
    return <Badge color={config.color}>{config.text}</Badge>;
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      pending: { color: "yellow", text: "Pending Review" },
      reviewed: { color: "blue", text: "Reviewed" },
      shortlisted: { color: "green", text: "Shortlisted" },
      rejected: { color: "red", text: "Rejected" },
      hired: { color: "purple", text: "Hired" },
      offer_letter_issued: { color: "blue", text: "Offer Letter Issued" },
      offer_accepted: { color: "green", text: "Offer Accepted" },
      offer_declined: { color: "red", text: "Offer Declined" },
      submitted: { color: "yellow", text: "Submitted" },
      under_review: { color: "blue", text: "Under Review" },
      withdrawn: { color: "gray", text: "Withdrawn" },
    };
    const config = statusConfig[status] || { color: "gray", text: status };
    return <Badge color={config.color}>{config.text}</Badge>;
  };

  // Offer Letter Functions
  const openOfferLetterModal = () => {
    // Pre-fill with job details if available
    setOfferLetterData({
      jobTitle: application?.job?.title || "",
      employmentType: application?.job?.type || "",
      department: "",
      reportingTo: "",
      startDate: "",
      endDate: "",
      salary: "",
      benefits: "",
      probationPeriod: "3 months",
      terms: "Standard company terms and conditions apply.",
    });
    setShowOfferLetterModal(true);
  };

  const handleGenerateOfferLetter = async () => {
    try {
      await offerLettersAPI.generateOfferLetter(id, offerLetterData);
      toast.success("Offer letter generated successfully!");
      setShowOfferLetterModal(false);
      fetchApplication(); // Refresh to get updated data
    } catch (err) {
      const errorMessage =
        err.response?.data?.message || "Failed to generate offer letter";
      setError(errorMessage);
      toast.error(errorMessage);
    }
  };

  const openEmailModal = () => {
    setEmailData({
      emailSubject: `Offer Letter - ${application?.job?.title || "Position"}`,
      emailBody: `Dear ${application?.firstName} ${application?.lastName},

We are pleased to offer you the position of ${
        application?.job?.title || "the position"
      }.

Please find attached the offer letter with all the details.

Best regards,
${user?.firstName} ${user?.lastName}`,
    });
    setShowEmailModal(true);
  };

  const handleSendOfferLetterEmail = async () => {
    try {
      await offerLettersAPI.sendOfferLetter(id, emailData);
      toast.success("Offer letter email sent successfully!");
      setShowEmailModal(false);
    } catch (err) {
      const errorMessage =
        err.response?.data?.message || "Failed to send offer letter email";
      setError(errorMessage);
      toast.error(errorMessage);
    }
  };

  const handleDownloadOfferLetter = async () => {
    try {
      // Check if offer letter exists before attempting download
      if (!application.offerLetterUrl) {
        toast.error("Offer letter not found. Please generate the offer letter first.");
        return;
      }

      const blob = await offerLettersAPI.downloadOfferLetter(id);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `offer-letter-${application.firstName}-${application.lastName}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      toast.success("Offer letter downloaded successfully!");
    } catch (err) {
      const errorMessage = err.response?.data?.message || "Failed to download offer letter";
      
      // Provide more specific error messages
      if (err.response?.status === 404) {
        toast.error("Offer letter not found. Please generate the offer letter first.");
      } else {
        toast.error(errorMessage);
      }
      setError(errorMessage);
    }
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

  if (!application) {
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
        <Alert color="red">Application not found</Alert>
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
            Application Details
          </h1>
        </div>
        <div className="flex space-x-2">
          {/* Status Update Buttons */}
          {hasPermission('job_management', 'action') && application.status === "pending" && (
            <Button
              variant="outline"
              color="blue"
              onClick={() => openStatusModal("review", "reviewed")}
              className="flex items-center"
            >
              Mark as Reviewed
            </Button>
          )}
          {hasPermission('job_management', 'action') && application.status === "reviewed" && (
            <>
              <Button
                variant="outline"
                color="green"
                onClick={() => openInterviewModal()}
                className="flex items-center"
              >
                Shortlist & Schedule Interview
              </Button>
              <Button
                variant="outline"
                color="red"
                onClick={() => openStatusModal("reject", "rejected")}
                className="flex items-center"
              >
                Reject
              </Button>
            </>
          )}
          {hasPermission('job_management', 'action') && application.status === "shortlisted" && (
            <>
              <Button
                variant="outline"
                color="purple"
                onClick={() => openStatusModal("hire", "hired")}
                className="flex items-center"
              >
                Mark as Hired
              </Button>
              <Button
                variant="outline"
                color="blue"
                onClick={() => openOfferLetterModal()}
                className="flex items-center"
              >
                <DocumentArrowDownIcon className="h-4 w-4 mr-2" />
                Generate Offer Letter
              </Button>
            </>
          )}
          {hasPermission('job_management', 'action') && application.status === "offer_letter_issued" && (
            <>
              <Button
                variant="outline"
                color="green"
                onClick={() => openEmailModal()}
                className="flex items-center"
              >
                <EnvelopeIcon className="h-4 w-4 mr-2" />
                Send Email
              </Button>
              <Button
                variant="outline"
                color="blue"
                onClick={() => handleDownloadOfferLetter()}
                className="flex items-center"
              >
                <DocumentArrowDownIcon className="h-4 w-4 mr-2" />
                Download PDF
              </Button>
            </>
          )}
          {/* Show download button if offer letter exists, regardless of status */}
          {hasPermission('job_management', 'read') && application.offerLetterUrl && application.status !== "offer_letter_issued" && (
            <Button
              variant="outline"
              color="blue"
              onClick={() => handleDownloadOfferLetter()}
              className="flex items-center"
            >
              <DocumentArrowDownIcon className="h-4 w-4 mr-2" />
              Download PDF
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
              {application.firstName} {application.lastName}
            </h2>
            <div className="flex space-x-2">
              {getStatusBadge(application.status)}
              {application.status === "shortlisted" && (
                <span
                  className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                    application.interviewDate &&
                    application.interviewTime &&
                    application.interviewLocation
                      ? "bg-green-100 text-green-800"
                      : "bg-yellow-100 text-yellow-800"
                  }`}
                >
                  {application.interviewDate &&
                  application.interviewTime &&
                  application.interviewLocation
                    ? "Interview Scheduled"
                    : "Interview Pending"}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* Applicant Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex items-start space-x-3">
              <UserIcon className="h-5 w-5 text-gray-400 mt-1" />
              <div>
                <h3 className="text-sm font-medium text-gray-500">
                  Applicant Name
                </h3>
                <p className="text-sm text-gray-900">
                  {application.firstName} {application.lastName}
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <EnvelopeIcon className="h-5 w-5 text-gray-400 mt-1" />
              <div>
                <h3 className="text-sm font-medium text-gray-500">Email</h3>
                <p className="text-sm text-gray-900">{application.email}</p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <PhoneIcon className="h-5 w-5 text-gray-400 mt-1" />
              <div>
                <h3 className="text-sm font-medium text-gray-500">Phone</h3>
                <p className="text-sm text-gray-900">{application.phone}</p>
              </div>
            </div>

            <div className="flex items-start space-x-3 md:col-span-2">
              <DocumentTextIcon className="h-5 w-5 text-gray-400 mt-1" />
              <div>
                <h3 className="text-sm font-medium text-gray-500">Address</h3>
                <p className="text-sm text-gray-900">{application.address}</p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <CalendarIcon className="h-5 w-5 text-gray-400 mt-1" />
              <div>
                <h3 className="text-sm font-medium text-gray-500">Submitted</h3>
                <p className="text-sm text-gray-900">
                  {new Date(application.createdAt).toLocaleString()}
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <UserIcon className="h-5 w-5 text-gray-400 mt-1" />
              <div>
                <h3 className="text-sm font-medium text-gray-500">
                  Applicant Type
                </h3>
                <p className="text-sm text-gray-900">
                  <span
                    className={`px-2 py-1 rounded-full text-xs font-medium ${
                      application.applicantType === "internal"
                        ? "bg-blue-100 text-blue-800"
                        : "bg-green-100 text-green-800"
                    }`}
                  >
                    {application.applicantType === "internal"
                      ? "Internal Employee"
                      : "External Candidate"}
                  </span>
                </p>
              </div>
            </div>

            {application.nationalId && (
              <div className="flex items-start space-x-3">
                <DocumentTextIcon className="h-5 w-5 text-gray-400 mt-1" />
                <div>
                  <h3 className="text-sm font-medium text-gray-500">
                    National ID
                  </h3>
                  <p className="text-sm text-gray-900">
                    {application.nationalId}
                  </p>
                </div>
              </div>
            )}

            {application.dateOfBirth && (
              <div className="flex items-start space-x-3">
                <CalendarIcon className="h-5 w-5 text-gray-400 mt-1" />
                <div>
                  <h3 className="text-sm font-medium text-gray-500">
                    Date of Birth
                  </h3>
                  <p className="text-sm text-gray-900">
                    {new Date(application.dateOfBirth).toLocaleDateString()}
                  </p>
                </div>
              </div>
            )}

            {application.employeeId && (
              <div className="flex items-start space-x-3">
                <UserIcon className="h-5 w-5 text-gray-400 mt-1" />
                <div>
                  <h3 className="text-sm font-medium text-gray-500">
                    Employee ID
                  </h3>
                  <p className="text-sm text-gray-900">
                    {application.employeeId}
                  </p>
                </div>
              </div>
            )}

            {application.resumeUrl && (
              <div className="flex items-start space-x-3">
                <DocumentTextIcon className="h-5 w-5 text-gray-400 mt-1" />
                <div>
                  <h3 className="text-sm font-medium text-gray-500">
                    Resume/CV
                  </h3>
                  <a
                    href={application.resumeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-blue-600 hover:text-blue-800"
                  >
                    View Resume
                  </a>
                </div>
              </div>
            )}
          </div>

          {/* Job Information */}
          <div className="border-t pt-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
              <BriefcaseIcon className="h-5 w-5 mr-2" />
              Job Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex items-start space-x-3">
                <BriefcaseIcon className="h-5 w-5 text-gray-400 mt-1" />
                <div>
                  <h3 className="text-sm font-medium text-gray-500">
                    Job Title
                  </h3>
                  <p className="text-sm text-gray-900 font-medium text-blue-600">
                    {application.job?.title || "Job Title Not Available"}
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <DocumentTextIcon className="h-5 w-5 text-gray-400 mt-1" />
                <div>
                  <h3 className="text-sm font-medium text-gray-500">
                    Job Status
                  </h3>
                  <p className="text-sm text-gray-900">
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${
                        application.job?.status === "open"
                          ? "bg-green-100 text-green-800"
                          : "bg-red-100 text-red-800"
                      }`}
                    >
                      {application.job?.status || "N/A"}
                    </span>
                  </p>
                </div>
              </div>
            </div>

            {application.job?.jobDescription && (
              <div className="mt-4">
                <h3 className="text-sm font-medium text-gray-500 mb-2">
                  Job Description
                </h3>
                <div className="bg-gray-50 rounded-md p-4">
                  <div 
                    className="prose prose-sm max-w-none prose-headings:text-gray-900 prose-p:text-gray-700 prose-strong:text-gray-900 prose-ul:text-gray-700 prose-ol:text-gray-700 prose-li:text-gray-700"
                    style={{
                      lineHeight: '1.6',
                      fontSize: '14px'
                    }}
                    dangerouslySetInnerHTML={{ __html: application.job.jobDescription }}
                  />
                </div>
              </div>
            )}

            {application.job?.qualifications && (
              <div className="mt-4">
                <h3 className="text-sm font-medium text-gray-500 mb-2">
                  Required Qualifications
                </h3>
                <div className="bg-gray-50 rounded-md p-4">
                  <div 
                    className="prose prose-sm max-w-none prose-headings:text-gray-900 prose-p:text-gray-700 prose-strong:text-gray-900 prose-ul:text-gray-700 prose-ol:text-gray-700 prose-li:text-gray-700"
                    style={{
                      lineHeight: '1.6',
                      fontSize: '14px'
                    }}
                    dangerouslySetInnerHTML={{ __html: application.job.qualifications }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Application Content */}
          <div className="border-t pt-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
              <DocumentTextIcon className="h-5 w-5 mr-2" />
              Application Content
            </h3>

            <div>
              <h3 className="text-sm font-medium text-gray-500 mb-2">
                Cover Letter
              </h3>
              <div className="bg-gray-50 rounded-md p-4">
                <div 
                  className="prose prose-sm max-w-none prose-headings:text-gray-900 prose-p:text-gray-700 prose-strong:text-gray-900 prose-ul:text-gray-700 prose-ol:text-gray-700 prose-li:text-gray-700"
                  style={{
                    lineHeight: '1.6',
                    fontSize: '14px'
                  }}
                  dangerouslySetInnerHTML={{ __html: application.coverLetter }}
                />
              </div>
            </div>

            {/* Education Background */}
            {application.education && (
              <div className="space-y-4">
                <h3 className="text-sm font-medium text-gray-500 mb-2 flex items-center">
                  <AcademicCapIcon className="h-4 w-4 mr-2" />
                  Educational Background
                </h3>
                {(() => {
                  try {
                    const educationData = JSON.parse(application.education);
                    return educationData.map((edu, index) => (
                      <div
                        key={index}
                        className="bg-gray-50 rounded-md p-4 border-l-4 border-blue-500"
                      >
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                          <div>
                            <p className="font-medium text-gray-900">
                              {edu.institution}
                            </p>
                            <p className="text-gray-600">{edu.degree}</p>
                            {edu.field && (
                              <p className="text-gray-500">
                                Field: {edu.field}
                              </p>
                            )}
                          </div>
                          <div>
                            <p className="text-gray-600">
                              {edu.fromYear} - {edu.toYear || "Present"}
                            </p>
                            {edu.grade && (
                              <p className="text-gray-500">
                                Grade: {edu.grade}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    ));
                  } catch (error) {
                    return (
                      <div className="bg-gray-50 rounded-md p-4">
                        <p className="text-sm text-gray-900 whitespace-pre-wrap">
                          {application.education}
                        </p>
                      </div>
                    );
                  }
                })()}
              </div>
            )}

            {/* Work Experience */}
            {application.experience && (
              <div className="space-y-4">
                <h3 className="text-sm font-medium text-gray-500 mb-2 flex items-center">
                  <BriefcaseIcon className="h-4 w-4 mr-2" />
                  Work Experience
                </h3>
                {(() => {
                  try {
                    const experienceData = JSON.parse(application.experience);
                    return experienceData.map((exp, index) => (
                      <div
                        key={index}
                        className="bg-gray-50 rounded-md p-4 border-l-4 border-green-500"
                      >
                        <div className="space-y-2">
                          <div className="flex justify-between items-start">
                            <div>
                              <p className="font-medium text-gray-900">
                                {exp.title}
                              </p>
                              <p className="text-gray-600">{exp.company}</p>
                            </div>
                            <div className="text-right">
                              <p className="text-sm text-gray-600">
                                {new Date(exp.fromDate).toLocaleDateString()} -
                                {exp.isOngoing
                                  ? " Present"
                                  : new Date(exp.toDate).toLocaleDateString()}
                              </p>
                              {exp.isOngoing && (
                                <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full">
                                  Ongoing
                                </span>
                              )}
                            </div>
                          </div>
                          {exp.responsibilities && (
                            <div className="mt-2">
                              <p className="text-sm text-gray-700 whitespace-pre-wrap">
                                {exp.responsibilities}
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    ));
                  } catch (error) {
                    return (
                      <div className="bg-gray-50 rounded-md p-4">
                        <p className="text-sm text-gray-900 whitespace-pre-wrap">
                          {application.experience}
                        </p>
                      </div>
                    );
                  }
                })()}
              </div>
            )}

            {/* Achievements & Awards */}
            {application.achievements && (
              <div className="space-y-4">
                <h3 className="text-sm font-medium text-gray-500 mb-2 flex items-center">
                  <TrophyIcon className="h-4 w-4 mr-2" />
                  Achievements & Awards
                </h3>
                {(() => {
                  try {
                    const achievementsData = JSON.parse(
                      application.achievements
                    );
                    if (achievementsData.length === 0) {
                      return (
                        <p className="text-sm text-gray-500 italic">
                          No achievements listed
                        </p>
                      );
                    }
                    return achievementsData.map((achievement, index) => (
                      <div
                        key={index}
                        className="bg-gray-50 rounded-md p-4 border-l-4 border-yellow-500"
                      >
                        <div className="space-y-1">
                          <p className="font-medium text-gray-900">
                            {achievement.title}
                          </p>
                          {achievement.year && (
                            <p className="text-sm text-gray-600">
                              Year: {achievement.year}
                            </p>
                          )}
                          {achievement.description && (
                            <p className="text-sm text-gray-700 whitespace-pre-wrap">
                              {achievement.description}
                            </p>
                          )}
                        </div>
                      </div>
                    ));
                  } catch (error) {
                    return (
                      <p className="text-sm text-gray-500 italic">
                        No achievements listed
                      </p>
                    );
                  }
                })()}
              </div>
            )}

            {/* Interview Details Section */}
            {application.status === "shortlisted" && (
              <div className="border-t pt-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
                  <CalendarIcon className="h-5 w-5 mr-2" />
                  Interview Details
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-4">
                  <div className="flex items-start space-x-3">
                    <CalendarIcon className="h-5 w-5 text-gray-400 mt-1" />
                    <div>
                      <h3 className="text-sm font-medium text-gray-500">
                        Interview Date
                      </h3>
                      <p className="text-sm text-gray-900">
                        {application.interviewDate
                          ? new Date(
                              application.interviewDate
                            ).toLocaleDateString()
                          : "Not scheduled"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start space-x-3">
                    <CalendarIcon className="h-5 w-5 text-gray-400 mt-1" />
                    <div>
                      <h3 className="text-sm font-medium text-gray-500">
                        Interview Time
                      </h3>
                      <p className="text-sm text-gray-900">
                        {application.interviewTime || "Not scheduled"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start space-x-3 md:col-span-2">
                    <CalendarIcon className="h-5 w-5 text-gray-400 mt-1" />
                    <div>
                      <h3 className="text-sm font-medium text-gray-500">
                        Interview Location
                      </h3>
                      <p className="text-sm text-gray-900">
                        {application.interviewLocation || "Not specified"}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Interview Status Badge */}
                <div className="mb-4">
                  <span
                    className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                      application.interviewDate &&
                      application.interviewTime &&
                      application.interviewLocation
                        ? "bg-green-100 text-green-800"
                        : "bg-yellow-100 text-yellow-800"
                    }`}
                  >
                    {application.interviewDate &&
                    application.interviewTime &&
                    application.interviewLocation
                      ? "Interview Details Sent"
                      : "Interview Details Pending"}
                  </span>
                </div>

                {/* Send Interview Details Button */}
                <div className="flex space-x-2">
                  <Button
                    variant="outline"
                    color="blue"
                    onClick={() => openInterviewModal()}
                    className="flex items-center"
                  >
                    <EnvelopeIcon className="h-4 w-4 mr-2" />
                    {application.interviewDate &&
                    application.interviewTime &&
                    application.interviewLocation
                      ? "Update Interview Details"
                      : "Send Interview Details"}
                  </Button>
                </div>
              </div>
            )}

            {/* No Interview Result Notice */}
            {!interviewResult && application.status === "shortlisted" && (
              <div className="border-t pt-6">
                <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-md">
                  <div className="flex items-center">
                    <ClockIcon className="h-5 w-5 text-yellow-600 mr-2" />
                    <span className="text-sm text-yellow-800 font-medium">
                      No interview result found. An interview result with
                      'selected' decision is required to mark this candidate as
                      hired.
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Interview Result Section */}
            {interviewResult && (
              <div className="border-t pt-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
                  <DocumentCheckIcon className="h-5 w-5 mr-2" />
                  Interview Result
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-4">
                  <div className="flex items-start space-x-3">
                    <DocumentCheckIcon className="h-5 w-5 text-gray-400 mt-1" />
                    <div>
                      <h3 className="text-sm font-medium text-gray-500">
                        Decision
                      </h3>
                      <p className="text-sm text-gray-900">
                        {interviewResult.decision ? (
                          <Badge
                            color={
                              interviewResult.decision === "selected"
                                ? "green"
                                : interviewResult.decision === "not_selected"
                                ? "red"
                                : "yellow"
                            }
                          >
                            {interviewResult.decision
                              .replace("_", " ")
                              .toUpperCase()}
                          </Badge>
                        ) : (
                          "Not available"
                        )}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start space-x-3">
                    <DocumentCheckIcon className="h-5 w-5 text-gray-400 mt-1" />
                    <div>
                      <h3 className="text-sm font-medium text-gray-500">
                        Overall Rating
                      </h3>
                      <p className="text-sm text-gray-900">
                        {interviewResult.overallRating || "Not rated"}
                      </p>
                    </div>
                  </div>

                  {interviewResult.totalScore && (
                    <div className="flex items-start space-x-3">
                      <DocumentCheckIcon className="h-5 w-5 text-gray-400 mt-1" />
                      <div>
                        <h3 className="text-sm font-medium text-gray-500">
                          Total Score
                        </h3>
                        <p className="text-sm text-gray-900">
                          {interviewResult.totalScore}
                        </p>
                      </div>
                    </div>
                  )}

                  {interviewResult.averageScore && (
                    <div className="flex items-start space-x-3">
                      <DocumentCheckIcon className="h-5 w-5 text-gray-400 mt-1" />
                      <div>
                        <h3 className="text-sm font-medium text-gray-500">
                          Average Score
                        </h3>
                        <p className="text-sm text-gray-900">
                          {interviewResult.averageScore}
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Hiring Eligibility Notice */}
                {interviewResult.decision === "selected" && (
                  <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-md">
                    <div className="flex items-center">
                      <CheckCircleIcon className="h-5 w-5 text-green-600 mr-2" />
                      <span className="text-sm text-green-800 font-medium">
                        This candidate is eligible to be marked as hired
                      </span>
                    </div>
                  </div>
                )}

                {interviewResult.decision === "not_selected" && (
                  <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md">
                    <div className="flex items-center">
                      <XCircleIcon className="h-5 w-5 text-red-600 mr-2" />
                      <span className="text-sm text-red-800 font-medium">
                        This candidate cannot be marked as hired (not selected
                        in interview)
                      </span>
                    </div>
                  </div>
                )}

                {interviewResult.decision === "on_hold" && (
                  <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-md">
                    <div className="flex items-center">
                      <ClockIcon className="h-5 w-5 text-yellow-600 mr-2" />
                      <span className="text-sm text-yellow-800 font-medium">
                        Interview decision is on hold - cannot mark as hired yet
                      </span>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Offer Letter Details Section */}
            {(application.status === "offer_letter_issued" ||
              application.status === "offer_accepted" ||
              application.status === "offer_declined") && (
              <div className="border-t pt-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
                  <DocumentArrowDownIcon className="h-5 w-5 mr-2" />
                  Offer Letter Details
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-4">
                  <div className="flex items-start space-x-3">
                    <CalendarIcon className="h-5 w-5 text-gray-400 mt-1" />
                    <div>
                      <h3 className="text-sm font-medium text-gray-500">
                        Offer Letter Sent Date
                      </h3>
                      <p className="text-sm text-gray-900">
                        {application.offerLetterSentAt
                          ? new Date(
                              application.offerLetterSentAt
                            ).toLocaleDateString()
                          : "Not sent"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start space-x-3">
                    <DocumentArrowDownIcon className="h-5 w-5 text-gray-400 mt-1" />
                    <div>
                      <h3 className="text-sm font-medium text-gray-500">
                        Offer Letter Status
                      </h3>
                      <p className="text-sm text-gray-900">
                        {getStatusBadge(application.status)}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Offer Letter Actions */}
                <div className="flex space-x-2">
                  {application.offerLetterUrl && (
                    <Button
                      variant="outline"
                      color="blue"
                      onClick={() => handleDownloadOfferLetter()}
                      className="flex items-center"
                    >
                      <DocumentArrowDownIcon className="h-4 w-4 mr-2" />
                      Download Offer Letter
                    </Button>
                  )}
                  {application.status === "offer_letter_issued" && (
                    <Button
                      variant="outline"
                      color="green"
                      onClick={() => openEmailModal()}
                      className="flex items-center"
                    >
                      <EnvelopeIcon className="h-4 w-4 mr-2" />
                      Send Email
                    </Button>
                  )}
                </div>

                {/* Offer Details */}
                {application.offerDetails && (
                  <div className="mt-6">
                    <h4 className="text-sm font-medium text-gray-700 mb-3">
                      Offer Details
                    </h4>
                    <div className="bg-gray-50 rounded-md p-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <span className="text-sm font-medium text-gray-600">
                            Job Title:
                          </span>
                          <p className="text-sm text-gray-900">
                            {application.offerDetails.jobTitle}
                          </p>
                        </div>
                        <div>
                          <span className="text-sm font-medium text-gray-600">
                            Employment Type:
                          </span>
                          <p className="text-sm text-gray-900">
                            {application.offerDetails.employmentType}
                          </p>
                        </div>
                        <div>
                          <span className="text-sm font-medium text-gray-600">
                            Department:
                          </span>
                          <p className="text-sm text-gray-900">
                            {application.offerDetails.department}
                          </p>
                        </div>
                        <div>
                          <span className="text-sm font-medium text-gray-600">
                            Salary:
                          </span>
                          <p className="text-sm text-gray-900">
                            {application.offerDetails.salary}
                          </p>
                        </div>
                        <div>
                          <span className="text-sm font-medium text-gray-600">
                            Start Date:
                          </span>
                          <p className="text-sm text-gray-900">
                            {application.offerDetails.startDate}
                          </p>
                        </div>
                        <div>
                          <span className="text-sm font-medium text-gray-600">
                            Probation Period:
                          </span>
                          <p className="text-sm text-gray-900">
                            {application.offerDetails.probationPeriod}
                          </p>
                        </div>
                      </div>
                      {application.offerDetails.benefits && (
                        <div className="mt-4">
                          <span className="text-sm font-medium text-gray-600">
                            Benefits:
                          </span>
                          <div 
                            className="mt-1 prose prose-sm max-w-none prose-headings:text-gray-900 prose-p:text-gray-700 prose-strong:text-gray-900 prose-ul:text-gray-700 prose-ol:text-gray-700 prose-li:text-gray-700"
                            style={{
                              lineHeight: '1.6',
                              fontSize: '14px'
                            }}
                            dangerouslySetInnerHTML={{ __html: application.offerDetails.benefits }}
                          />
                        </div>
                      )}
                      {application.offerDetails.terms && (
                        <div className="mt-4">
                          <span className="text-sm font-medium text-gray-600">
                            Terms & Conditions:
                          </span>
                          <div 
                            className="mt-1 prose prose-sm max-w-none prose-headings:text-gray-900 prose-p:text-gray-700 prose-strong:text-gray-900 prose-ul:text-gray-700 prose-ol:text-gray-700 prose-li:text-gray-700"
                            style={{
                              lineHeight: '1.6',
                              fontSize: '14px'
                            }}
                            dangerouslySetInnerHTML={{ __html: application.offerDetails.terms }}
                          />
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {application.reviewNotes && (
              <div>
                <h3 className="text-sm font-medium text-gray-500 mb-2 flex items-center">
                  <DocumentTextIcon className="h-4 w-4 mr-2" />
                  Review Notes
                </h3>
                <div className="bg-blue-50 rounded-md p-4">
                  <div 
                    className="prose prose-sm max-w-none prose-headings:text-gray-900 prose-p:text-gray-700 prose-strong:text-gray-900 prose-ul:text-gray-700 prose-ol:text-gray-700 prose-li:text-gray-700"
                    style={{
                      lineHeight: '1.6',
                      fontSize: '14px'
                    }}
                    dangerouslySetInnerHTML={{ __html: application.reviewNotes }}
                  />
                  {application.reviewedAt && (
                    <p className="text-xs text-gray-500 mt-2">
                      Reviewed on:{" "}
                      {new Date(application.reviewedAt).toLocaleString()}
                      {application.reviewer && (
                        <span>
                          {" "}
                          by {application.reviewer.firstName}{" "}
                          {application.reviewer.lastName}
                        </span>
                      )}
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Status Update Confirmation Modal */}
      {showStatusModal && selectedAction && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                {getActionConfig(selectedAction.action).title}
              </h3>
              <div className="mb-4">
                <p className="text-sm text-gray-600 mb-2">
                  <strong>Applicant:</strong> {application.firstName}{" "}
                  {application.lastName}
                </p>
                <p className="text-sm text-gray-600 mb-4">
                  {getActionConfig(selectedAction.action).message}
                </p>
                {getActionConfig(selectedAction.action).requireReason && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      {getActionConfig(selectedAction.action).reasonLabel}
                    </label>
                    <TextArea
                      value={statusReason}
                      onChange={(e) => setStatusReason(e.target.value)}
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder={
                        getActionConfig(selectedAction.action).reasonPlaceholder
                      }
                      required
                    />
                  </div>
                )}
              </div>
              <div className="flex justify-end space-x-3">
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowStatusModal(false);
                    setSelectedAction(null);
                    setStatusReason("");
                  }}
                >
                  Cancel
                </Button>
                <Button
                  color={getActionConfig(selectedAction.action).color}
                  onClick={() => handleStatusUpdate(selectedAction.newStatus)}
                  disabled={
                    getActionConfig(selectedAction.action).requireReason &&
                    !statusReason.trim()
                  }
                >
                  Confirm
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Interview Scheduling Modal */}
      {showInterviewModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-10 mx-auto p-5 border w-[600px] shadow-lg rounded-md bg-white max-h-[90vh] overflow-y-auto">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                {application.status === "shortlisted"
                  ? "Update Interview Details"
                  : "Shortlist & Schedule Interview"}
              </h3>
              <div className="mb-4">
                <p className="text-sm text-gray-600 mb-2">
                  <strong>Applicant:</strong> {application.firstName}{" "}
                  {application.lastName}
                </p>
                <p className="text-sm text-gray-600 mb-4">
                  <strong>Position:</strong> {application.job?.title || "N/A"}
                </p>
              </div>

              <div className="space-y-4">
                {/* Reason for shortlisting - only show if not already shortlisted */}
                {application.status !== "shortlisted" && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Reason for Shortlisting *
                    </label>
                    <TextArea
                      value={statusReason}
                      onChange={(e) => setStatusReason(e.target.value)}
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Please provide a reason for shortlisting this candidate..."
                      required
                    />
                  </div>
                )}

                {/* Interview Details */}
                <div className="border-t pt-4">
                  <h4 className="text-md font-medium text-gray-900 mb-3">
                    Interview Details (Optional)
                  </h4>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Interview Date
                      </label>
                      <Input
                        type="date"
                        value={interviewData.interviewDate}
                        onChange={(e) =>
                          setInterviewData((prev) => ({
                            ...prev,
                            interviewDate: e.target.value,
                          }))
                        }
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Interview Time
                      </label>
                      <Input
                        type="time"
                        value={interviewData.interviewTime}
                        onChange={(e) =>
                          setInterviewData((prev) => ({
                            ...prev,
                            interviewTime: e.target.value,
                          }))
                        }
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>

                  <div className="mt-4">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Interview Location
                    </label>
                    <Input
                      type="text"
                      value={interviewData.interviewLocation}
                      onChange={(e) =>
                        setInterviewData((prev) => ({
                          ...prev,
                          interviewLocation: e.target.value,
                        }))
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="e.g., Main Office, Conference Room A"
                    />
                  </div>
                </div>

                {/* Email Options */}
                <div className="border-t pt-4">
                  <h4 className="text-md font-medium text-gray-900 mb-3">
                    Email Notification
                  </h4>

                  <div className="flex items-center mb-4">
                    <Input
                      type="checkbox"
                      id="sendEmailNow"
                      checked={interviewData.sendEmailNow}
                      onChange={(e) =>
                        setInterviewData((prev) => ({
                          ...prev,
                          sendEmailNow: e.target.checked,
                        }))
                      }
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                    />
                    <label
                      htmlFor="sendEmailNow"
                      className="ml-2 block text-sm text-gray-900"
                    >
                      Send interview invitation email now
                    </label>
                  </div>

                  {interviewData.sendEmailNow && (
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Email Subject
                        </label>
                        <Input
                          type="text"
                          value={interviewData.emailSubject}
                          onChange={(e) =>
                            setInterviewData((prev) => ({
                              ...prev,
                              emailSubject: e.target.value,
                            }))
                          }
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Email Body
                        </label>
                        <TextArea
                          value={interviewData.emailBody}
                          onChange={(e) =>
                            setInterviewData((prev) => ({
                              ...prev,
                              emailBody: e.target.value,
                            }))
                          }
                          rows={6}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex justify-end space-x-3 mt-6">
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowInterviewModal(false);
                    setInterviewData({
                      interviewDate: "",
                      interviewTime: "",
                      interviewLocation: "",
                      sendEmailNow: true,
                      emailSubject: "",
                      emailBody: "",
                    });
                    setStatusReason("");
                  }}
                >
                  Cancel
                </Button>
                <Button
                  color="green"
                  onClick={handleShortlistWithInterview}
                  disabled={
                    application.status !== "shortlisted" && !statusReason.trim()
                  }
                >
                  {application.status === "shortlisted"
                    ? "Update Details"
                    : "Shortlist & Schedule"}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Offer Letter Generation Modal */}
      {showOfferLetterModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-10 mx-auto p-5 border w-full max-w-2xl shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                Generate Offer Letter
              </h3>
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Job Title
                    </label>
                    <Input
                      type="text"
                      value={offerLetterData.jobTitle}
                      onChange={(e) =>
                        setOfferLetterData((prev) => ({
                          ...prev,
                          jobTitle: e.target.value,
                        }))
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Employment Type
                    </label>
                    <select
                      value={offerLetterData.employmentType}
                      onChange={(e) =>
                        setOfferLetterData((prev) => ({
                          ...prev,
                          employmentType: e.target.value,
                        }))
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">Select Type</option>
                      <option value="permanent">Permanent</option>
                      <option value="contract">Contract</option>
                      <option value="temporary">Temporary</option>
                      <option value="internship">Internship</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Department
                    </label>
                    <Input
                      type="text"
                      value={offerLetterData.department}
                      onChange={(e) =>
                        setOfferLetterData((prev) => ({
                          ...prev,
                          department: e.target.value,
                        }))
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Reporting To
                    </label>
                    <Input
                      type="text"
                      value={offerLetterData.reportingTo}
                      onChange={(e) =>
                        setOfferLetterData((prev) => ({
                          ...prev,
                          reportingTo: e.target.value,
                        }))
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Start Date
                    </label>
                    <Input
                      type="date"
                      value={offerLetterData.startDate}
                      onChange={(e) =>
                        setOfferLetterData((prev) => ({
                          ...prev,
                          startDate: e.target.value,
                        }))
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      End Date (Optional)
                    </label>
                    <Input
                      type="date"
                      value={offerLetterData.endDate}
                      onChange={(e) =>
                        setOfferLetterData((prev) => ({
                          ...prev,
                          endDate: e.target.value,
                        }))
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Salary
                    </label>
                    <Input
                      type="text"
                      value={offerLetterData.salary}
                      onChange={(e) =>
                        setOfferLetterData((prev) => ({
                          ...prev,
                          salary: e.target.value,
                        }))
                      }
                      placeholder="e.g., $50,000 per annum"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Probation Period
                    </label>
                    <Input
                      type="text"
                      value={offerLetterData.probationPeriod}
                      onChange={(e) =>
                        setOfferLetterData((prev) => ({
                          ...prev,
                          probationPeriod: e.target.value,
                        }))
                      }
                      placeholder="e.g., 3 months"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Benefits
                  </label>
                  <TextArea
                    value={offerLetterData.benefits}
                    onChange={(e) =>
                      setOfferLetterData((prev) => ({
                        ...prev,
                        benefits: e.target.value,
                      }))
                    }
                    rows={3}
                    placeholder="Health insurance, paid time off, etc."
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Terms & Conditions
                  </label>
                  <TextArea
                    value={offerLetterData.terms}
                    onChange={(e) =>
                      setOfferLetterData((prev) => ({
                        ...prev,
                        terms: e.target.value,
                      }))
                    }
                    rows={4}
                    placeholder="Standard company terms and conditions apply."
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-3 mt-6">
                <Button
                  variant="outline"
                  onClick={() => setShowOfferLetterModal(false)}
                >
                  Cancel
                </Button>
                <Button color="blue" onClick={handleGenerateOfferLetter}>
                  Generate Offer Letter
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Email Modal */}
      {showEmailModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                Send Offer Letter Email
              </h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Email Subject
                  </label>
                  <Input
                    type="text"
                    value={emailData.emailSubject}
                    onChange={(e) =>
                      setEmailData((prev) => ({
                        ...prev,
                        emailSubject: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Email Body
                  </label>
                  <TextArea
                    value={emailData.emailBody}
                    onChange={(e) =>
                      setEmailData((prev) => ({
                        ...prev,
                        emailBody: e.target.value,
                      }))
                    }
                    rows={6}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-3 mt-6">
                <Button
                  variant="outline"
                  onClick={() => setShowEmailModal(false)}
                >
                  Cancel
                </Button>
                <Button color="green" onClick={handleSendOfferLetterEmail}>
                  Send Email
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3 text-center">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                Delete Application
              </h3>
              <p className="text-sm text-gray-500 mb-6">
                Are you sure you want to delete the application from "
                {application.firstName} {application.lastName}"? This action
                cannot be undone.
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

export default ApplicationsDetail;
