import React, { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { jobInventoryAPI } from "../../../api";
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
} from "@heroicons/react/24/outline";

const JobInventoryIndex = () => {
  const { user } = useSelector((state) => state.auth);
  const navigate = useNavigate();
  const { hasPermission } = usePermissions();
  const [jobInventories, setJobInventories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({
    search: "",
    department: "",
    status: "",
  });
  const [departments, setDepartments] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
  });
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedInventory, setSelectedInventory] = useState(null);

  useEffect(() => {
    fetchJobInventories();
    fetchDepartments();
  }, [pagination.page, pagination.limit, filters]);

  const fetchJobInventories = async () => {
    try {
      setLoading(true);
      const params = {
        page: pagination.page,
        limit: pagination.limit,
        ...filters,
      };
      const response = await jobInventoryAPI.getAll(params);
      console.log("Job Inventory Response:", response);
      setJobInventories(response.data.inventory || []);
      setPagination((prev) => ({
        ...prev,
        total: response.results || 0,
        totalPages: response.totalPages || 1,
        currentPage: response.currentPage || 1,
      }));
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to fetch job inventories"
      );
    } finally {
      setLoading(false);
    }
  };

  const fetchDepartments = async () => {
    try {
      const response = await jobInventoryAPI.getDepartments();
      setDepartments(response.data.departments);
    } catch (err) {
      console.error("Failed to fetch departments:", err);
    }
  };

  const handleCreate = () => {
    navigate("/job-inventory/create");
  };

  const handleView = (id) => {
    navigate(`/job-inventory/${id}`);
  };

  const handleEdit = (id) => {
    navigate(`/job-inventory/${id}/edit`);
  };

  const handleDelete = async (id) => {
    const inventory = jobInventories.find((inv) => inv.id === id);
    setSelectedInventory(inventory);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    try {
      await jobInventoryAPI.delete(selectedInventory.id);
      setShowDeleteModal(false);
      setSelectedInventory(null);
      fetchJobInventories();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete job inventory");
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      active: { color: "green", text: "Active" },
      inactive: { color: "gray", text: "Inactive" },
      draft: { color: "yellow", text: "Draft" },
      open: { color: "blue", text: "Open" },
      closed: { color: "red", text: "Closed" },
    };
    const config = statusConfig[status] || { color: "gray", text: status };
    return <Badge color={config.color}>{config.text}</Badge>;
  };

  const columns = [
    {
      key: "jobTitle",
      label: "Job Title",
      render: (row) => row.jobTitle,
    },
    {
      key: "description",
      label: "Description",
      render: (row) => (
        <div className="max-w-xs">
          <div 
            className="text-sm text-gray-600 prose prose-sm max-w-none line-clamp-2"
            dangerouslySetInnerHTML={{ 
              __html: row.description?.slice(0, 100) + '...' || 'No description available'
            }}
          />
        </div>
      ),
    },
    {
      key: "department",
      label: "Department",
      render: (row) => row.department?.name || "N/A",
    },
    {
      key: "vacancies",
      label: "Vacancies",
      render: (row) => row.vacancies,
    },
    {
      key: "status",
      label: "Status",
      render: (row) => getStatusBadge(row.status),
    },
    {
      key: "createdAt",
      label: "Created",
      render: (row) => new Date(row.createdAt).toLocaleDateString(),
    },
    {
      key: "actions",
      label: "Actions",
      render: (row) => {
        const canView = hasPermission('job_management', 'read');
        const canEdit = hasPermission('job_management', 'update');
        const canDelete = hasPermission('job_management', 'delete');
        
        return (
          <div className="flex space-x-2">
            {canView && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleView(row.id)}
                title="View Inventory Details"
              >
                <EyeIcon className="h-4 w-4" />
              </Button>
            )}
            {canEdit && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleEdit(row.id)}
                title="Edit Inventory"
              >
                <PencilIcon className="h-4 w-4" />
              </Button>
            )}
            {canDelete && (
              <Button
                size="sm"
                variant="outline"
                color="red"
                onClick={() => handleDelete(row.id)}
                title="Delete Inventory"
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
        <h1 className="text-2xl font-bold text-gray-900">Job Inventory</h1>
        {hasPermission('job_management', 'create') && (
          <Button onClick={handleCreate}>
            <PlusIcon className="h-5 w-5 mr-2" />
            Add Job Inventory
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
              placeholder="Department"
              value={filters.department}
              onChange={(value) =>
                setFilters((prev) => ({ ...prev, department: value }))
              }
              options={departments.map((dept) => ({
                value: dept.id,
                label: dept.name,
              }))}
            />
            <Select
              placeholder="Status"
              value={filters.status}
              onChange={(value) =>
                setFilters((prev) => ({ ...prev, status: value }))
              }
              options={[
                { value: "active", label: "Active" },
                { value: "inactive", label: "Inactive" },
                { value: "draft", label: "Draft" },
                { value: "open", label: "Open" },
                { value: "closed", label: "Closed" },
              ]}
            />
          </div>

          <div>
            {console.log("Job Inventories Data:", jobInventories)}
            <Table
              columns={columns}
              data={jobInventories}
              isLoading={loading}
            />
            {jobInventories.length > 0 && (
              <div className="mt-4 text-sm text-gray-600">
                Showing {jobInventories.length} of {pagination.total} items
              </div>
            )}
          </div>
        </div>
      </Card>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && selectedInventory && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3 text-center">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                Delete Job Inventory
              </h3>
              <p className="text-sm text-gray-500 mb-6">
                Are you sure you want to delete "{selectedInventory.jobTitle}"?
                This action cannot be undone.
              </p>
              <div className="flex justify-center space-x-3">
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowDeleteModal(false);
                    setSelectedInventory(null);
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
    </div>
  );
};

export default JobInventoryIndex;
