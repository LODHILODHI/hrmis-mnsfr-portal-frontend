import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { jobsAPI } from "../../../api";
import { usePermissions } from "../../../hooks/usePermissions";
import { Button, Alert, Badge } from "../../../components/shared";
import {
  ArrowLeftIcon,
  PencilIcon,
  TrashIcon,
  BriefcaseIcon,
  BuildingOfficeIcon,
  CalendarIcon,
  MapPinIcon,
  CurrencyDollarIcon,
  ClockIcon,
  DocumentTextIcon,
  UserIcon,
  ClipboardDocumentListIcon,
} from "@heroicons/react/24/outline";

const JobsDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const { hasPermission } = usePermissions();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  useEffect(() => {
    fetchJob();
  }, [id]);

  const fetchJob = async () => {
    try {
      setLoading(true);
      const response = await jobsAPI.getById(id);
      setJob(response.data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch job posting");
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = () => {
    navigate(`/jobs/${id}/edit`);
  };

  const handleDelete = async () => {
    try {
      await jobsAPI.delete(id);
      navigate("/jobs");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete job posting");
    }
  };

  const handlePublish = async () => {
    try {
      await jobsAPI.publish(id);
      fetchJob();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to publish job posting");
    }
  };

  const handleClose = async () => {
    try {
      await jobsAPI.close(id);
      fetchJob();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to close job posting");
    }
  };

  const handleBack = () => {
    navigate("/jobs");
  };

  const getTypeBadge = (type) => {
    const typeConfig = {
      contractual: { color: "blue", text: "Contractual" },
      pensionable: { color: "green", text: "Pensionable" },
    };
    const config = typeConfig[type] || { color: "gray", text: type };
    return <Badge color={config.color}>{config.text}</Badge>;
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      draft: { color: "gray", text: "Draft" },
      open: { color: "green", text: "Open" },
      closed: { color: "red", text: "Closed" },
      cancelled: { color: "yellow", text: "Cancelled" },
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

  if (!job) {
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
        <Alert color="red">Job posting not found</Alert>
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
            Job Posting Details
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
          {hasPermission('job_management', 'action') && job.status === "draft" && (
            <Button
              variant="outline"
              color="green"
              onClick={handlePublish}
              className="flex items-center"
            >
              Publish
            </Button>
          )}
          {hasPermission('job_management', 'action') && job.status === "open" && (
            <Button
              variant="outline"
              color="red"
              onClick={handleClose}
              className="flex items-center"
            >
              Close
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
            <h2 className="text-lg font-medium text-gray-900">{job.title}</h2>
            <div className="flex space-x-2">
              {getTypeBadge(job.type)}
              {getStatusBadge(job.status)}
            </div>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* Basic Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex items-start space-x-3">
              <BriefcaseIcon className="h-5 w-5 text-gray-400 mt-1" />
              <div>
                <h3 className="text-sm font-medium text-gray-500">Job Title</h3>
                <p className="text-sm text-gray-900">{job.title}</p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <BuildingOfficeIcon className="h-5 w-5 text-gray-400 mt-1" />
              <div>
                <h3 className="text-sm font-medium text-gray-500">
                  Department
                </h3>
                <p className="text-sm text-gray-900">
                  {job.inventory?.department?.name || "N/A"}
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <CurrencyDollarIcon className="h-5 w-5 text-gray-400 mt-1" />
              <div>
                <h3 className="text-sm font-medium text-gray-500">
                  Salary Range
                </h3>
                <p className="text-sm text-gray-900">
                  {job.salaryRange || "N/A"}
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <ClockIcon className="h-5 w-5 text-gray-400 mt-1" />
              <div>
                <h3 className="text-sm font-medium text-gray-500">Duration</h3>
                <p className="text-sm text-gray-900">{job.duration || "N/A"}</p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <CalendarIcon className="h-5 w-5 text-gray-400 mt-1" />
              <div>
                <h3 className="text-sm font-medium text-gray-500">
                  Posting Start
                </h3>
                <p className="text-sm text-gray-900">
                  {job.postingStart
                    ? new Date(job.postingStart).toLocaleString()
                    : "N/A"}
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <CalendarIcon className="h-5 w-5 text-gray-400 mt-1" />
              <div>
                <h3 className="text-sm font-medium text-gray-500">
                  Posting End
                </h3>
                <p className="text-sm text-gray-900">
                  {job.postingEnd
                    ? new Date(job.postingEnd).toLocaleString()
                    : "N/A"}
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <CalendarIcon className="h-5 w-5 text-gray-400 mt-1" />
              <div>
                <h3 className="text-sm font-medium text-gray-500">
                  Application Deadline (Days)
                </h3>
                <p className="text-sm text-gray-900">
                  {job.applicationDeadline || "N/A"}
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <CalendarIcon className="h-5 w-5 text-gray-400 mt-1" />
              <div>
                <h3 className="text-sm font-medium text-gray-500">Created</h3>
                <p className="text-sm text-gray-900">
                  {new Date(job.createdAt).toLocaleDateString()}
                </p>
              </div>
            </div>
          </div>

          {/* Job Description */}
          <div>
            <h3 className="text-sm font-medium text-gray-500 mb-2 flex items-center">
              <DocumentTextIcon className="h-4 w-4 mr-2" />
              Job Description
            </h3>
            <div className="bg-gray-50 rounded-md p-4">
              <div 
                className="text-sm text-gray-900 prose prose-sm max-w-none"
                dangerouslySetInnerHTML={{ __html: job.jobDescription || "No description provided" }}
              />
            </div>
          </div>

          {/* Qualifications */}
          <div>
            <h3 className="text-sm font-medium text-gray-500 mb-2 flex items-center">
              <ClipboardDocumentListIcon className="h-4 w-4 mr-2" />
              Qualifications
            </h3>
            <div className="bg-gray-50 rounded-md p-4">
              <div 
                className="text-sm text-gray-900 prose prose-sm max-w-none"
                dangerouslySetInnerHTML={{ __html: job.qualifications || "No qualifications specified" }}
              />
            </div>
          </div>

          {/* TOR Details */}
          {job.torDetails && (
            <div>
              <h3 className="text-sm font-medium text-gray-500 mb-2">
                TOR Details
              </h3>
              <div className="bg-gray-50 rounded-md p-4">
                <div 
                  className="text-sm text-gray-900 prose prose-sm max-w-none"
                  dangerouslySetInnerHTML={{ __html: job.torDetails }}
                />
              </div>
            </div>
          )}

          {/* Responsibilities */}
          {job.responsibilities && (
            <div>
              <h3 className="text-sm font-medium text-gray-500 mb-2">
                Responsibilities
              </h3>
              <div className="bg-gray-50 rounded-md p-4">
                <div 
                  className="text-sm text-gray-900 prose prose-sm max-w-none"
                  dangerouslySetInnerHTML={{ __html: job.responsibilities }}
                />
              </div>
            </div>
          )}

          {/* Job Inventory Information */}
          <div>
            <h3 className="text-sm font-medium text-gray-500 mb-2 flex items-center">
              <BriefcaseIcon className="h-4 w-4 mr-2" />
              Job Inventory Information
            </h3>
            <div className="bg-gray-50 rounded-md p-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <h4 className="text-xs font-medium text-gray-600">
                    Job Title
                  </h4>
                  <p className="text-sm text-gray-900">
                    {job.inventory?.jobTitle || "N/A"}
                  </p>
                </div>
                <div>
                  <h4 className="text-xs font-medium text-gray-600">
                    Department
                  </h4>
                  <p className="text-sm text-gray-900">
                    {job.inventory?.department?.name || "N/A"}
                  </p>
                </div>
                <div className="md:col-span-2">
                  <h4 className="text-xs font-medium text-gray-600">
                    Requirements
                  </h4>
                  <div 
                    className="text-sm text-gray-900 prose prose-sm max-w-none"
                    dangerouslySetInnerHTML={{ __html: job.inventory?.requirements || "N/A" }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Memo Information */}
          <div>
            <h3 className="text-sm font-medium text-gray-500 mb-2 flex items-center">
              <DocumentTextIcon className="h-4 w-4 mr-2" />
              Memo Information
            </h3>
            <div className="bg-gray-50 rounded-md p-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <h4 className="text-xs font-medium text-gray-600">Subject</h4>
                  <p className="text-sm text-gray-900">
                    {job.memo?.subject || "N/A"}
                  </p>
                </div>
                <div>
                  <h4 className="text-xs font-medium text-gray-600">Type</h4>
                  <p className="text-sm text-gray-900">
                    {job.memo?.type || "N/A"}
                  </p>
                </div>
                <div>
                  <h4 className="text-xs font-medium text-gray-600">Status</h4>
                  <p className="text-sm text-gray-900">
                    {job.memo?.status || "N/A"}
                  </p>
                </div>
                <div className="md:col-span-2">
                  <h4 className="text-xs font-medium text-gray-600">Content</h4>
                  <div 
                    className="text-sm text-gray-900 prose prose-sm max-w-none"
                    dangerouslySetInnerHTML={{ __html: job.memo?.content || "N/A" }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Audit Information */}
          <div>
            <h3 className="text-sm font-medium text-gray-500 mb-2 flex items-center">
              <UserIcon className="h-4 w-4 mr-2" />
              Audit Information
            </h3>
            <div className="bg-gray-50 rounded-md p-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <h4 className="text-xs font-medium text-gray-600">
                    Created By
                  </h4>
                  <p className="text-sm text-gray-900">
                    {job.creator
                      ? `${job.creator.firstName} ${job.creator.lastName}`
                      : "N/A"}
                  </p>
                </div>
                <div>
                  <h4 className="text-xs font-medium text-gray-600">
                    Updated By
                  </h4>
                  <p className="text-sm text-gray-900">
                    {job.updater
                      ? `${job.updater.firstName} ${job.updater.lastName}`
                      : "N/A"}
                  </p>
                </div>
                <div>
                  <h4 className="text-xs font-medium text-gray-600">
                    Created At
                  </h4>
                  <p className="text-sm text-gray-900">
                    {new Date(job.createdAt).toLocaleString()}
                  </p>
                </div>
                <div>
                  <h4 className="text-xs font-medium text-gray-600">
                    Updated At
                  </h4>
                  <p className="text-sm text-gray-900">
                    {new Date(job.updatedAt).toLocaleString()}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3 text-center">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                Delete Job Posting
              </h3>
              <p className="text-sm text-gray-500 mb-6">
                Are you sure you want to delete "{job.title}"? This action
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

export default JobsDetail;
