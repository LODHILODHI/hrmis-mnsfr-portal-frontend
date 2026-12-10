import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button, Card, Badge, Alert } from "../../components/shared";
import { usePermissions } from "../../hooks/usePermissions";
import {
  ArrowLeftIcon,
  PencilIcon,
  TrashIcon,
} from "@heroicons/react/24/outline";

const GenericDetail = ({
  title,
  api,
  fields,
  basePath,
  getStatusBadge = null,
}) => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { hasPermission } = usePermissions();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deleteModal, setDeleteModal] = useState({ show: false });

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const response = await api.getById(id);
      
      // Handle nested data structure from backend
      const responseData = response.data.data;
      let itemData = {};

      if (responseData) {
        // Check if data is nested (e.g., responseData.leaveTypes)
        const dataKeys = Object.keys(responseData);
        const dataKey = dataKeys.find(
          (key) =>
            !Array.isArray(responseData[key]) &&
            key !== "totalPages" &&
            key !== "currentPage" &&
            key !== "totalItems" &&
            typeof responseData[key] === "object"
        );

        if (dataKey) {
          itemData = responseData[dataKey] || {};
        } else {
          // Fallback to direct object
          itemData = responseData;
        }
      }

      setData(itemData);
    } catch (err) {
      setError(err.message || "Failed to fetch data");
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = () => {
    navigate(`${basePath}/${id}/edit`);
  };

  const handleDelete = () => {
    setDeleteModal({ show: true });
  };

  const confirmDelete = async () => {
    try {
      await api.delete(id);
      setDeleteModal({ show: false });
      navigate(basePath);
    } catch (err) {
      setError(err.message || "Failed to delete item");
    }
  };

  const handleBack = () => {
    navigate(basePath);
  };

  const renderFieldValue = (field, value) => {
    const { name, type = "text", format } = field;

    if (value === null || value === undefined) {
      return <span className="text-gray-400">Not specified</span>;
    }

    // Custom formatting
    if (format) {
      return format(value);
    }

    // Type-based formatting
    switch (type) {
      case "date":
        return new Date(value).toLocaleDateString();

      case "datetime":
        return new Date(value).toLocaleString();

      case "time":
        return value;

      case "currency":
        return new Intl.NumberFormat("en-US", {
          style: "currency",
          currency: "USD",
        }).format(value);

      case "percentage":
        return `${value}%`;

      case "boolean":
        return value ? "Yes" : "No";

      case "json":
        return (
          <pre className="bg-gray-50 p-2 rounded text-sm overflow-auto">
            {JSON.stringify(value, null, 2)}
          </pre>
        );

      case "status":
        if (getStatusBadge) {
          return getStatusBadge(value);
        }
        return <Badge className="bg-blue-100 text-blue-800">{value}</Badge>;

      case "textarea":
        return <div className="whitespace-pre-wrap text-gray-700">{value}</div>;

      default:
        return value;
    }
  };

  const defaultGetStatusBadge = (status) => {
    const statusConfig = {
      active: { color: "bg-green-100 text-green-800", label: "Active" },
      inactive: { color: "bg-red-100 text-red-800", label: "Inactive" },
      archived: { color: "bg-gray-100 text-gray-800", label: "Archived" },
      draft: { color: "bg-yellow-100 text-yellow-800", label: "Draft" },
      published: { color: "bg-blue-100 text-blue-800", label: "Published" },
    };
    const config = statusConfig[status] || {
      color: "bg-gray-100 text-gray-800",
      label: status,
    };
    return <Badge className={config.color}>{config.label}</Badge>;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <Alert type="error" onClose={() => setError(null)}>
          {error}
        </Alert>
        <Button onClick={handleBack} variant="outline">
          <ArrowLeftIcon className="h-5 w-5 mr-2" />
          Back to List
        </Button>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="space-y-6">
        <Alert type="error">{title} not found</Alert>
        <Button onClick={handleBack} variant="outline">
          <ArrowLeftIcon className="h-5 w-5 mr-2" />
          Back to List
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div className="flex items-center space-x-4">
          <Button
            onClick={handleBack}
            variant="outline"
            className="flex items-center"
          >
            <ArrowLeftIcon className="h-5 w-5 mr-2" />
            Back
          </Button>
          <h1 className="text-2xl font-bold text-gray-900">{title} Details</h1>
        </div>
        <div className="flex space-x-3">
          {hasPermission('hr_core', 'update') && (
            <Button
              onClick={handleEdit}
              className="bg-blue-600 hover:bg-blue-700"
            >
              <PencilIcon className="h-5 w-5 mr-2" />
              Edit
            </Button>
          )}
          {hasPermission('hr_core', 'delete') && (
            <Button
              onClick={handleDelete}
              className="bg-red-600 hover:bg-red-700"
            >
              <TrashIcon className="h-5 w-5 mr-2" />
              Delete
            </Button>
          )}
        </div>
      </div>

      {/* Content */}
      <Card>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {fields.map((field) => (
            <div key={field.name} className="space-y-2">
              <label className="block text-sm font-medium text-gray-500 uppercase tracking-wide">
                {field.label}
              </label>
              <div className="text-gray-900">
                {renderFieldValue(field, data[field.name])}
              </div>
            </div>
          ))}
        </div>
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
                onClick={() => setDeleteModal({ show: false })}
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

export default GenericDetail;
