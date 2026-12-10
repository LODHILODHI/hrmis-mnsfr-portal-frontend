import React, { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { shortlistsAPI } from "../../../api";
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
  UserIcon,
  CalendarIcon,
} from "@heroicons/react/24/outline";

const ShortlistsIndex = () => {
  const { user } = useSelector((state) => state.auth);
  const navigate = useNavigate();
  const { hasPermission } = usePermissions();
  const [shortlists, setShortlists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({
    search: "",
    jobId: "",
  });
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
  });

  useEffect(() => {
    fetchShortlists();
  }, [pagination.page, pagination.limit, filters]);

  const fetchShortlists = async () => {
    try {
      setLoading(true);
      const params = {
        page: pagination.page,
        limit: pagination.limit,
        ...filters,
      };
      const response = await shortlistsAPI.getAll(params);
      setShortlists(response.data);
      setPagination((prev) => ({
        ...prev,
        total: response.total,
      }));
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch shortlists");
    } finally {
      setLoading(false);
    }
  };

  const handleView = (id) => {
    navigate(`/shortlists/${id}`);
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this shortlist?")) {
      try {
        await shortlistsAPI.delete(id);
        fetchShortlists();
      } catch (err) {
        setError(err.response?.data?.message || "Failed to delete shortlist");
      }
    }
  };

  const handleCancelShortlist = async (id, comments) => {
    try {
      await shortlistsAPI.cancel(id, comments);
      fetchShortlists();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to cancel shortlist");
    }
  };

  const handleScheduleInterview = async (id, interviewData) => {
    try {
      await shortlistsAPI.scheduleInterview(id, interviewData);
      fetchShortlists();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to schedule interview");
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      shortlisted: { color: "green", text: "Shortlisted" },
      pending: { color: "yellow", text: "Pending" },
      reviewed: { color: "blue", text: "Reviewed" },
      rejected: { color: "red", text: "Rejected" },
      hired: { color: "purple", text: "Hired" },
    };
    const config = statusConfig[status] || { color: "gray", text: status };
    return <Badge color={config.color}>{config.text}</Badge>;
  };

  const columns = [
    {
      key: "applicantName",
      label: "Applicant Name",
      render: (item) => (
        <div className="flex items-center">
          <UserIcon className="h-5 w-5 mr-2 text-gray-400" />
          <span className="font-medium">
            {item.firstName} {item.lastName}
          </span>
        </div>
      ),
    },
    {
      key: "jobTitle",
      label: "Job Title",
      render: (item) => item.job?.title || "N/A",
    },
    {
      key: "interviewInfo",
      label: "Interview Details",
      render: (item) => (
        <div className="space-y-1">
          {item.interviewDate ||
          item.interviewTime ||
          item.interviewLocation ? (
            <>
              {item.interviewDate && (
                <div className="flex items-center text-sm">
                  <CalendarIcon className="h-4 w-4 mr-1 text-gray-400" />
                  <span>
                    {new Date(item.interviewDate).toLocaleDateString()}
                  </span>
                </div>
              )}
              {item.interviewTime && (
                <div className="text-sm text-gray-600">
                  Time: {item.interviewTime}
                </div>
              )}
              {item.interviewLocation && (
                <div className="text-sm text-gray-600">
                  Location: {item.interviewLocation}
                </div>
              )}
            </>
          ) : (
            <span className="text-sm text-gray-400">Not scheduled</span>
          )}
        </div>
      ),
    },
    {
      key: "status",
      label: "Status",
      render: (item) => getStatusBadge(item.status),
    },
    {
      key: "createdAt",
      label: "Created",
      render: (item) => new Date(item.createdAt).toLocaleDateString(),
    },
    {
      key: "actions",
      label: "Actions",
      render: (item) => {
        const canView = hasPermission('job_management', 'read');
        const canDelete = hasPermission('job_management', 'delete');
        
        return (
          <div className="flex space-x-2">
            {canView && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleView(item.id)}
                title="View Shortlist Details"
              >
                <EyeIcon className="h-4 w-4" />
              </Button>
            )}

            {canDelete && (
              <Button
                size="sm"
                variant="outline"
                color="red"
                onClick={() => handleDelete(item.id)}
                title="Delete Shortlist"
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
        <h1 className="text-2xl font-bold text-gray-900">Shortlists</h1>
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
                placeholder="Search applicant names..."
                value={filters.search}
                onChange={(e) =>
                  setFilters((prev) => ({ ...prev, search: e.target.value }))
                }
                icon={<MagnifyingGlassIcon className="h-5 w-5" />}
              />
            </div>
            <Select
              placeholder="Job"
              value={filters.jobId}
              onChange={(value) =>
                setFilters((prev) => ({ ...prev, jobId: value }))
              }
              options={[
                { value: "", label: "All Jobs" },
                // This would need to be populated with actual job options
              ]}
            />
          </div>

          <Table
            columns={columns}
            data={shortlists}
            loading={loading}
            pagination={pagination}
            onPageChange={(page) =>
              setPagination((prev) => ({ ...prev, page }))
            }
          />
        </div>
      </Card>
    </div>
  );
};

export default ShortlistsIndex;
