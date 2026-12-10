import React, { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { jobsAPI } from "../../../api";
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
  PlusIcon,
  MagnifyingGlassIcon,
  EyeIcon,
  PencilIcon,
  TrashIcon,
  DocumentTextIcon,
} from "@heroicons/react/24/outline";

const JobsIndex = () => {
  const { user } = useSelector((state) => state.auth);
  const navigate = useNavigate();
  const { hasPermission } = usePermissions();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({
    search: "",
    type: "",
    status: "",
  });
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
  });
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showPublishModal, setShowPublishModal] = useState(false);
  const [showCloseModal, setShowCloseModal] = useState(false);
  const [selectedJob, setSelectedJob] = useState(null);

  useEffect(() => {
    fetchJobs();
  }, [pagination.page, pagination.limit, filters]);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const params = {
        page: pagination.page,
        limit: pagination.limit,
        ...filters,
      };
      const response = await jobsAPI.getAll(params);
      setJobs(response.data || []);
      setPagination((prev) => ({
        ...prev,
        total: response.total,
      }));
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch jobs");
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    navigate("/jobs/create");
  };

  const handleView = (id) => {
    navigate(`/jobs/${id}`);
  };

  const handleEdit = (id) => {
    navigate(`/jobs/${id}/edit`);
  };

  const handleDelete = async (id) => {
    const job = jobs.find((j) => j.id === id);
    setSelectedJob(job);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    try {
      await jobsAPI.delete(selectedJob.id);
      setShowDeleteModal(false);
      setSelectedJob(null);
      fetchJobs();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete job posting");
    }
  };

  const handlePublish = async (id) => {
    const job = jobs.find((j) => j.id === id);
    setSelectedJob(job);
    setShowPublishModal(true);
  };

  const confirmPublish = async () => {
    try {
      await jobsAPI.publish(selectedJob.id);
      setShowPublishModal(false);
      setSelectedJob(null);
      fetchJobs();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to publish job posting");
    }
  };

  const handleClose = async (id) => {
    const job = jobs.find((j) => j.id === id);
    setSelectedJob(job);
    setShowCloseModal(true);
  };

  const confirmClose = async () => {
    try {
      await jobsAPI.close(selectedJob.id);
      setShowCloseModal(false);
      setSelectedJob(null);
      fetchJobs();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to close job posting");
    }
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

  const columns = [
    {
      key: "title",
      label: "Job Title",
      render: (item) => (
        <div>
          <div className="font-medium">{item.title}</div>
          <div className="text-sm text-gray-500">
            <div 
              className="prose prose-sm max-w-none line-clamp-2"
              dangerouslySetInnerHTML={{ 
                __html: item.jobDescription?.slice(0, 100) + '...' || 'No description available'
              }}
            />
          </div>
        </div>
      ),
    },
    {
      key: "type",
      label: "Type",
      render: (item) => getTypeBadge(item.type),
    },
    {
      key: "department",
      label: "Department",
      render: (item) => item.inventory?.department?.name || "N/A",
    },
    {
      key: "status",
      label: "Status",
      render: (item) => getStatusBadge(item.status),
    },
    {
      key: "postingEnd",
      label: "Application Deadline",
      render: (item) =>
        item.postingEnd
          ? new Date(item.postingEnd).toLocaleDateString()
          : "N/A",
    },
    {
      key: "memo",
      label: "Memo",
      render: (item) =>
        item.memo ? (
          <div>
            <div className="text-sm font-medium">{item.memo.subject}</div>
            <div className="text-xs text-gray-500">{item.memo.status}</div>
          </div>
        ) : (
          "N/A"
        ),
    },
    {
      key: "actions",
      label: "Actions",
      render: (item) => {
        const canView = hasPermission('job_management', 'read');
        const canEdit = hasPermission('job_management', 'update');
        const canDelete = hasPermission('job_management', 'delete');
        const canAction = hasPermission('job_management', 'action');
        
        return (
          <div className="flex space-x-2">
            {canView && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleView(item.id)}
                title="View Job Details"
              >
                <EyeIcon className="h-4 w-4" />
              </Button>
            )}
            {canEdit && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleEdit(item.id)}
                title="Edit Job"
              >
                <PencilIcon className="h-4 w-4" />
              </Button>
            )}
            {canAction && item.status === "draft" && (
              <Button
                size="sm"
                variant="outline"
                color="green"
                onClick={() => handlePublish(item.id)}
                title="Publish Job"
              >
                <DocumentTextIcon className="h-4 w-4" />
              </Button>
            )}
            {canAction && item.status === "open" && (
              <Button
                size="sm"
                variant="outline"
                color="red"
                onClick={() => handleClose(item.id)}
                title="Close Job"
              >
                <DocumentTextIcon className="h-4 w-4" />
              </Button>
            )}
            {canDelete && (
              <Button
                size="sm"
                variant="outline"
                color="red"
                onClick={() => handleDelete(item.id)}
                title="Delete Job"
              >
                <TrashIcon className="h-4 w-4" />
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
        <h1 className="text-2xl font-bold text-gray-900">Job Postings</h1>
        {hasPermission('job_management', 'create') && (
          <Button onClick={handleCreate}>
            <PlusIcon className="h-5 w-5 mr-2" />
            Add Job Posting
          </Button>
        )}
      </div>

      {error && (
        <Alert color="red" onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      <Card>
        <div className="p-6">
          <div className="flex gap-4 mb-6">
            <div className="flex-1">
              <Input
                placeholder="Search job titles..."
                value={filters.search}
                onChange={(e) =>
                  setFilters((prev) => ({ ...prev, search: e.target.value }))
                }
                icon={<MagnifyingGlassIcon className="h-5 w-5" />}
              />
            </div>
            <Select
              placeholder="Job Type"
              value={filters.type}
              onChange={(value) =>
                setFilters((prev) => ({ ...prev, type: value }))
              }
              options={[
                { value: "contractual", label: "Contractual" },
                { value: "pensionable", label: "Pensionable" },
              ]}
            />
            <Select
              placeholder="Status"
              value={filters.status}
              onChange={(value) =>
                setFilters((prev) => ({ ...prev, status: value }))
              }
              options={[
                { value: "draft", label: "Draft" },
                { value: "open", label: "Open" },
                { value: "closed", label: "Closed" },
                { value: "cancelled", label: "Cancelled" },
              ]}
            />
          </div>

          <Table
            columns={columns}
            data={jobs}
            loading={loading}
            pagination={pagination}
            onPageChange={(page) =>
              setPagination((prev) => ({ ...prev, page }))
            }
          />
        </div>
      </Card>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && selectedJob && hasPermission('job_management', 'delete') && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3 text-center">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                Delete Job Posting
              </h3>
              <p className="text-sm text-gray-500 mb-6">
                Are you sure you want to delete "{selectedJob.title}"? This
                action cannot be undone.
              </p>
              <div className="flex justify-center space-x-3">
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowDeleteModal(false);
                    setSelectedJob(null);
                  }}
                >
                  Cancel
                </Button>
                <Button color="red" onClick={confirmDelete}>
                  Delete
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Publish Confirmation Modal */}
      {showPublishModal && selectedJob && hasPermission('job_management', 'action') && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3 text-center">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                Publish Job Posting
              </h3>
              <p className="text-sm text-gray-500 mb-6">
                Are you sure you want to publish "{selectedJob.title}"? This
                will make the job posting visible to applicants.
              </p>
              <div className="flex justify-center space-x-3">
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowPublishModal(false);
                    setSelectedJob(null);
                  }}
                >
                  Cancel
                </Button>
                <Button color="green" onClick={confirmPublish}>
                  Publish
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Close Confirmation Modal */}
      {showCloseModal && selectedJob && hasPermission('job_management', 'action') && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3 text-center">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                Close Job Posting
              </h3>
              <p className="text-sm text-gray-500 mb-6">
                Are you sure you want to close "{selectedJob.title}"? This will
                stop accepting new applications.
              </p>
              <div className="flex justify-center space-x-3">
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowCloseModal(false);
                    setSelectedJob(null);
                  }}
                >
                  Cancel
                </Button>
                <Button color="red" onClick={confirmClose}>
                  Close
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default JobsIndex;
