import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Button,
  Card,
  Input,
  Select,
  Table,
  Badge,
  Alert,
} from "../../components/shared";
import { usePermissions } from "../../hooks/usePermissions";
import {
  PlusIcon,
  MagnifyingGlassIcon,
  EyeIcon,
  PencilIcon,
  TrashIcon,
} from "@heroicons/react/24/outline";

const GenericIndex = ({
  title,
  api,
  columns,
  basePath,
  searchFields = ["name", "code"],
  filterOptions = {},
  statusField = "status",
}) => {
  const navigate = useNavigate();
  const { hasPermission } = usePermissions();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({});
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
  });
  const [deleteModal, setDeleteModal] = useState({ show: false, item: null });

  useEffect(() => {
    fetchData();
  }, [pagination.page, pagination.limit, filters]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const response = await api.getAll({
        page: pagination.page,
        limit: pagination.limit,
        ...filters,
      });

      // Handle nested data structure from backend
      const responseData = response.data.data;
      let items = [];
      let total = 0;
      let currentPage = 1;
      let totalPages = 1;

      if (responseData) {
        // Check if data is nested (e.g., responseData.countries)
        const dataKeys = Object.keys(responseData);
        const dataKey = dataKeys.find(
          (key) =>
            Array.isArray(responseData[key]) &&
            key !== "totalPages" &&
            key !== "currentPage" &&
            key !== "totalItems"
        );

        if (dataKey) {
          items = responseData[dataKey] || [];
          total = responseData.totalItems || 0;
          currentPage = responseData.currentPage || 1;
          totalPages = responseData.totalPages || 1;
        } else {
          // Fallback to direct array
          items = Array.isArray(responseData) ? responseData : [];
          total = response.data.total || 0;
          currentPage = response.data.currentPage || 1;
          totalPages = response.data.totalPages || 1;
        }
      }

      setData(items);
      setPagination((prev) => ({
        ...prev,
        total: total,
        currentPage: currentPage,
        totalPages: totalPages,
        limit: prev.limit, // Preserve the limit
      }));
    } catch (err) {
      setError(err.message || "Failed to fetch data");
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    navigate(`${basePath}/create`);
  };

  const handleView = (id) => {
    navigate(`${basePath}/${id}`);
  };

  const handleEdit = (id) => {
    navigate(`${basePath}/${id}/edit`);
  };

  const handleDelete = (item) => {
    setDeleteModal({ show: true, item });
  };

  const confirmDelete = async () => {
    try {
      await api.delete(deleteModal.item.id);
      setDeleteModal({ show: false, item: null });
      fetchData();
    } catch (err) {
      setError(err.message || "Failed to delete item");
    }
  };

  const handleSearch = (value) => {
    const searchFilter = {};
    searchFields.forEach((field) => {
      searchFilter[field] = value;
    });
    setFilters((prev) => ({ ...prev, search: value }));
    setPagination((prev) => ({ ...prev, page: 1 }));
  };

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setPagination((prev) => ({ ...prev, page: 1 }));
  };

  const handlePageChange = (page) => {
    setPagination((prev) => ({ ...prev, page }));
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      draft: { color: "bg-yellow-100 text-yellow-800", label: "Draft" },
      review: { color: "bg-orange-100 text-orange-800", label: "Under Review" },
      approved: { color: "bg-green-100 text-green-800", label: "Approved" },
      published: { color: "bg-blue-100 text-blue-800", label: "Published" },
      archived: { color: "bg-gray-100 text-gray-800", label: "Archived" },
    };
    const config = statusConfig[status] || {
      color: "bg-gray-100 text-gray-800",
      label: status,
    };
    return <Badge className={config.color}>{config.label}</Badge>;
  };

  if (loading && data.length === 0) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
        {hasPermission('hr_core', 'create') && (
          <Button
            onClick={handleCreate}
            className="bg-blue-600 hover:bg-blue-700"
          >
            <PlusIcon className="h-5 w-5 mr-2" />
            Create New
          </Button>
        )}
      </div>

      {/* Error Alert */}
      {error && (
        <Alert type="error" onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {/* Filters */}
      <Card>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Search
            </label>
            <Input
              placeholder="Search..."
              onChange={(e) => handleSearch(e.target.value)}
              icon={<MagnifyingGlassIcon className="h-5 w-5" />}
            />
          </div>
          {statusField && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Status
              </label>
              <Select
                value={filters[statusField] || ""}
                onChange={(e) =>
                  handleFilterChange(statusField, e.target.value)
                }
              >
                <option value="">All Status</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="archived">Archived</option>
              </Select>
            </div>
          )}
          {Object.entries(filterOptions).map(([key, options]) => (
            <div key={key}>
              <label className="block text-sm font-medium text-gray-700 mb-1 capitalize">
                {key.replace(/([A-Z])/g, " $1").trim()}
              </label>
              <Select
                value={filters[key] || ""}
                onChange={(e) => handleFilterChange(key, e.target.value)}
              >
                <option value="">All</option>
                {options.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </Select>
            </div>
          ))}
        </div>
      </Card>

      {/* Table */}
      <Card>
        <Table
          columns={columns}
          data={data}
          isLoading={loading}
          pagination={pagination}
          onPageChange={handlePageChange}
          actions={[
            hasPermission('hr_core', 'read') && {
              label: "View",
              icon: EyeIcon,
              onClick: (row) => handleView(row.id),
              className: "text-blue-600 hover:text-blue-800",
            },
            hasPermission('hr_core', 'update') && {
              label: "Edit",
              icon: PencilIcon,
              onClick: (row) => handleEdit(row.id),
              className: "text-green-600 hover:text-green-800",
            },
            hasPermission('hr_core', 'delete') && {
              label: "Delete",
              icon: TrashIcon,
              onClick: handleDelete,
              className: "text-red-600 hover:text-red-800",
            },
          ].filter(Boolean)}
        />
      </Card>

      {/* Delete Modal */}
      {deleteModal.show && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Confirm Delete
            </h3>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete this {title.toLowerCase()}? This
              action cannot be undone.
            </p>
            <div className="flex justify-end space-x-3">
              <Button
                onClick={() => setDeleteModal({ show: false, item: null })}
                variant="outline"
              >
                Cancel
              </Button>
              <Button
                onClick={confirmDelete}
                className="bg-red-600 hover:bg-red-700"
              >
                Delete
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GenericIndex;
