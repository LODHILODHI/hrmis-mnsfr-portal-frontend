import React, { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { applicationsAPI, jobsAPI } from "../../../api";
import { usePermissions } from "../../../hooks/usePermissions";
import {
  Button,
  Card,
  Input,
  Select,
  Table,
  Badge,
  Alert,
} from "../../../components/shared";
import {
  MagnifyingGlassIcon,
  EyeIcon,
  CheckIcon,
  XMarkIcon,
  ClockIcon,
  UserIcon,
} from "@heroicons/react/24/outline";

const ApplicationsIndex = () => {
  const { user } = useSelector((state) => state.auth);
  const navigate = useNavigate();
  const { hasPermission } = usePermissions();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({
    search: "",
    status: "",
    jobId: "",
    applicantType: "",
  });
  const [jobs, setJobs] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
  });
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [statusUpdate, setStatusUpdate] = useState({
    status: "",
    reviewNotes: "",
  });

  useEffect(() => {
    fetchApplications();
  }, [pagination.page, pagination.limit, filters]);

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    try {
      const response = await jobsAPI.getAll({ limit: 100 });
      if (response.data && response.data.jobs) {
        setJobs(response.data.jobs);
      }
    } catch (err) {
      console.error("Failed to fetch jobs:", err);
    }
  };

  const fetchApplications = async () => {
    try {
      setLoading(true);
      const params = {
        page: pagination.page,
        limit: pagination.limit,
        ...filters,
      };
      const response = await applicationsAPI.getAll(params);
      setApplications(response.data.applications || []);
      setPagination((prev) => ({
        ...prev,
        total: response.data.pagination?.totalItems || 0,
      }));
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch applications");
    } finally {
      setLoading(false);
    }
  };

  const handleView = (id) => {
    navigate(`/applications/${id}`);
  };

  const handleStatusUpdate = async (id) => {
    const application = applications.find((app) => app.id === id);
    setSelectedApplication(application);
    setStatusUpdate({
      status: application.status,
      reviewNotes: application.reviewNotes || "",
    });
    setShowStatusModal(true);
  };

  const confirmStatusUpdate = async () => {
    try {
      await applicationsAPI.updateStatus(
        selectedApplication.id,
        statusUpdate.status,
        statusUpdate.reviewNotes
      );
      setShowStatusModal(false);
      setSelectedApplication(null);
      setStatusUpdate({ status: "", reviewNotes: "" });
      fetchApplications();
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to update application status"
      );
    }
  };

  const getStatusBadge = (status, application) => {
    const statusConfig = {
      pending: { color: "yellow", text: "Pending Review", icon: ClockIcon },
      reviewed: { color: "blue", text: "Reviewed", icon: EyeIcon },
      shortlisted: { color: "green", text: "Shortlisted", icon: CheckIcon },
      rejected: { color: "red", text: "Rejected", icon: XMarkIcon },
      hired: { color: "purple", text: "Hired", icon: UserIcon },
    };
    const config = statusConfig[status] || {
      color: "gray",
      text: status,
      icon: ClockIcon,
    };
    const IconComponent = config.icon;
    
    // Check if user has action permission for job management
    const canUpdateStatus = hasPermission('job_management', 'action');
    
    return (
      <Badge
        color={config.color}
        className={canUpdateStatus ? "cursor-pointer hover:opacity-80 transition-opacity" : "cursor-default"}
        onClick={canUpdateStatus ? () => handleStatusUpdate(application.id) : undefined}
        title={canUpdateStatus ? "Click to update status" : "No permission to update status"}
      >
        <IconComponent className="h-3 w-3 mr-1" />
        {config.text}
      </Badge>
    );
  };

  const getApplicantTypeBadge = (type) => {
    const typeConfig = {
      internal: { color: "blue", text: "Internal" },
      external: { color: "green", text: "External" },
    };
    const config = typeConfig[type] || { color: "gray", text: type };
    return <Badge color={config.color}>{config.text}</Badge>;
  };

  const columns = [
    {
      key: "applicant",
      label: "Applicant",
      render: (item) => (
        <div>
          <div className="font-medium">
            {item.firstName} {item.lastName}
          </div>
          <div className="text-sm text-gray-500">{item.email}</div>
          <div className="text-xs text-gray-400">{item.phone}</div>
          <div className="mt-1">
            {getApplicantTypeBadge(item.applicantType)}
          </div>
        </div>
      ),
    },
    {
      key: "job",
      label: "Job Position",
      render: (item) => (
        <div>
          <div className="font-medium text-blue-600">
            {item.job?.title || "Job Title Not Available"}
          </div>
          <div className="text-sm text-gray-500">
            Department: {item.job?.inventory?.department || "N/A"}
          </div>
          <div className="text-xs text-gray-400">
            Job Status: {item.job?.status || "N/A"}
          </div>
        </div>
      ),
    },
    {
      key: "status",
      label: "Application Status",
      render: (item) => getStatusBadge(item.status, item),
    },
    {
      key: "submitted",
      label: "Submitted",
      render: (item) => (
        <div>
          <div className="text-sm font-medium">
            {new Date(item.createdAt).toLocaleDateString()}
          </div>
          <div className="text-xs text-gray-500">
            {new Date(item.createdAt).toLocaleTimeString()}
          </div>
        </div>
      ),
    },
    {
      key: "reviewed",
      label: "Reviewed",
      render: (item) => (
        <div>
          {item.reviewedAt ? (
            <>
              <div className="text-sm font-medium">
                {new Date(item.reviewedAt).toLocaleDateString()}
              </div>
              <div className="text-xs text-gray-500">
                by {item.reviewer?.firstName} {item.reviewer?.lastName}
              </div>
            </>
          ) : (
            <span className="text-sm text-gray-400">Not reviewed</span>
          )}
        </div>
      ),
    },
    {
      key: "actions",
      label: "Actions",
      render: (item) => {
        const canView = hasPermission('job_management', 'read');
        const canUpdate = hasPermission('job_management', 'update');
        const canDelete = hasPermission('job_management', 'delete');
        
        return (
          <div className="flex space-x-2">
            {canView && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleView(item.id)}
                title="View Details"
              >
                <EyeIcon className="h-4 w-4" />
              </Button>
            )}
            {canUpdate && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleStatusUpdate(item.id)}
                title="Update Status"
              >
                <ClockIcon className="h-4 w-4" />
              </Button>
            )}
            {canDelete && (
              <Button
                size="sm"
                variant="outline"
                className="text-red-600 hover:text-red-700"
                onClick={() => {
                  if (window.confirm('Are you sure you want to delete this application?')) {
                    // TODO: Implement delete functionality
                    console.log('Delete application:', item.id);
                  }
                }}
                title="Delete Application"
              >
                <XMarkIcon className="h-4 w-4" />
              </Button>
            )}
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Job Applications</h1>
        <div className="flex items-center space-x-4">
          <div className="text-sm text-gray-500">
            Total Applications: {pagination.total}
          </div>
          {hasPermission('job_management', 'create') && (
            <Button
              onClick={() => navigate('/applications/create')}
              className="bg-blue-600 hover:bg-blue-700"
            >
              Create Application
            </Button>
          )}
        </div>
      </div>

      {error && (
        <Alert color="red" onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
        <Card>
          <div className="p-4 text-center">
            <div className="text-2xl font-bold text-blue-600">
              {applications.filter((app) => app.status === "pending").length}
            </div>
            <div className="text-sm text-gray-500">Pending Review</div>
          </div>
        </Card>
        <Card>
          <div className="p-4 text-center">
            <div className="text-2xl font-bold text-blue-600">
              {applications.filter((app) => app.status === "reviewed").length}
            </div>
            <div className="text-sm text-gray-500">Reviewed</div>
          </div>
        </Card>
        <Card>
          <div className="p-4 text-center">
            <div className="text-2xl font-bold text-green-600">
              {
                applications.filter((app) => app.status === "shortlisted")
                  .length
              }
            </div>
            <div className="text-sm text-gray-500">Shortlisted</div>
          </div>
        </Card>
        <Card>
          <div className="p-4 text-center">
            <div className="text-2xl font-bold text-red-600">
              {applications.filter((app) => app.status === "rejected").length}
            </div>
            <div className="text-sm text-gray-500">Rejected</div>
          </div>
        </Card>
        <Card>
          <div className="p-4 text-center">
            <div className="text-2xl font-bold text-purple-600">
              {applications.filter((app) => app.status === "hired").length}
            </div>
            <div className="text-sm text-gray-500">Hired</div>
          </div>
        </Card>
      </div>

      <Card>
        <div className="p-6">
          <div className="flex gap-4 mb-6">
            <div className="flex-1">
              <Input
                placeholder="Search applicants..."
                value={filters.search}
                onChange={(e) =>
                  setFilters((prev) => ({ ...prev, search: e.target.value }))
                }
                icon={<MagnifyingGlassIcon className="h-5 w-5" />}
              />
            </div>
            <Select
              placeholder="Job Position"
              value={filters.jobId}
              onChange={(value) =>
                setFilters((prev) => ({ ...prev, jobId: value }))
              }
              options={[
                { value: "", label: "All Jobs" },
                ...jobs.map((job) => ({
                  value: job.id,
                  label: `${job.title} - ${job.inventory?.department || "N/A"}`,
                })),
              ]}
            />
            <Select
              placeholder="Status"
              value={filters.status}
              onChange={(value) =>
                setFilters((prev) => ({ ...prev, status: value }))
              }
              options={[
                { value: "", label: "All Statuses" },
                { value: "pending", label: "Pending Review" },
                { value: "reviewed", label: "Reviewed" },
                { value: "shortlisted", label: "Shortlisted" },
                { value: "rejected", label: "Rejected" },
                { value: "hired", label: "Hired" },
              ]}
            />
            <Select
              placeholder="Applicant Type"
              value={filters.applicantType}
              onChange={(value) =>
                setFilters((prev) => ({ ...prev, applicantType: value }))
              }
              options={[
                { value: "", label: "All Types" },
                { value: "external", label: "External" },
                { value: "internal", label: "Internal" },
              ]}
            />
          </div>

          <Table
            columns={columns}
            data={applications}
            loading={loading}
            pagination={pagination}
            onPageChange={(page) =>
              setPagination((prev) => ({ ...prev, page }))
            }
          />
        </div>
      </Card>

      {/* Status Update Modal */}
      {showStatusModal && selectedApplication && hasPermission('job_management', 'action') && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                Update Application Status
              </h3>
              <div className="mb-4">
                <p className="text-sm text-gray-600">
                  <strong>Applicant:</strong> {selectedApplication.firstName}{" "}
                  {selectedApplication.lastName}
                </p>
                <p className="text-sm text-gray-600">
                  <strong>Current Status:</strong>{" "}
                  {getStatusBadge(
                    selectedApplication.status,
                    selectedApplication
                  )}
                </p>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    New Status
                  </label>
                  <Select
                    value={statusUpdate.status}
                    onChange={(value) =>
                      setStatusUpdate((prev) => ({ ...prev, status: value }))
                    }
                    options={[
                      { value: "pending", label: "Pending Review" },
                      { value: "reviewed", label: "Reviewed" },
                      { value: "shortlisted", label: "Shortlisted" },
                      { value: "rejected", label: "Rejected" },
                      { value: "hired", label: "Hired" },
                    ]}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Review Notes (Optional)
                  </label>
                  <TextArea
                    value={statusUpdate.reviewNotes}
                    onChange={(e) =>
                      setStatusUpdate((prev) => ({
                        ...prev,
                        reviewNotes: e.target.value,
                      }))
                    }
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Add review notes..."
                  />
                </div>
              </div>
              <div className="flex justify-end space-x-3 mt-6">
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowStatusModal(false);
                    setSelectedApplication(null);
                    setStatusUpdate({ status: "", reviewNotes: "" });
                  }}
                >
                  Cancel
                </Button>
                <Button onClick={confirmStatusUpdate}>Update Status</Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ApplicationsIndex;
