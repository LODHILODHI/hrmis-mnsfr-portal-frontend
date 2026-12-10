import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { usePermissions } from "../../../hooks/usePermissions";
import {
  Card,
  Button,
  Table,
  Badge,
  Modal,
  Alert,
} from "../../../components/shared";
import { useAuth } from "../../../context/AuthContext";
import { getMinistries, deleteMinistry } from "../../../api/ministries";

const Ministries = () => {
  const { hasPermission } = usePermissions();
  const [ministries, setMinistries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deleteModal, setDeleteModal] = useState({
    show: false,
    ministry: null,
  });
  const { user } = useAuth();

  useEffect(() => {
    fetchMinistries();
  }, []);

  const fetchMinistries = async () => {
    try {
      setLoading(true);
      const response = await getMinistries();
      setMinistries(response.data.data.ministries);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch ministries");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    try {
      await deleteMinistry(deleteModal.ministry.id);
      setMinistries(ministries.filter((m) => m.id !== deleteModal.ministry.id));
      setDeleteModal({ show: false, ministry: null });
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete ministry");
    }
  };

  const columns = [
    {
      key: "name",
      label: "Name",
      render: (ministry) => (
        <div>
          <div className="font-medium text-gray-900">{ministry.name}</div>
          <div className="text-sm text-gray-500">Code: {ministry.code}</div>
        </div>
      ),
    },
    {
      key: "description",
      label: "Description",
      render: (ministry) => (
        <div className="text-sm text-gray-600 truncate max-w-xs">
          {ministry.description || "No description"}
        </div>
      ),
    },
    {
      key: "agencies",
      label: "Agencies",
      render: (ministry) => (
        <Badge variant="info" className="text-xs">
          {ministry.agencies?.length || 0} agencies
        </Badge>
      ),
    },
    {
      key: "status",
      label: "Status",
      render: (ministry) => (
        <Badge variant={ministry.status === "Active" ? "success" : "warning"}>
          {ministry.status}
        </Badge>
      ),
    },
    {
      key: "actions",
      label: "Actions",
      render: (ministry) => (
        <div className="flex space-x-2">
          {hasPermission('admin_management', 'read') && (
            <Link
              to={`/admin/ministries/${ministry.id}`}
              className="text-blue-600 hover:text-blue-800 text-sm font-medium"
            >
              View
            </Link>
          )}
          {hasPermission('admin_management', 'update') && (
            <Link
              to={`/admin/ministries/${ministry.id}/edit`}
              className="text-green-600 hover:text-green-800 text-sm font-medium"
            >
              Edit
            </Link>
          )}
          {hasPermission('admin_management', 'delete') && (
            <button
              onClick={() => setDeleteModal({ show: true, ministry })}
              className="text-red-600 hover:text-red-800 text-sm font-medium"
            >
              Delete
            </button>
          )}
        </div>
      ),
    },
  ];

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Ministries</h1>
          <p className="text-gray-600">
            Manage government ministries and their structure
          </p>
        </div>
        {hasPermission('admin_management', 'create') && (
          <Link to="/admin/ministries/create">
            <Button variant="primary">Add Ministry</Button>
          </Link>
        )}
      </div>

      {error && (
        <Alert variant="error" onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      <Card>
        <Table
          data={ministries}
          columns={columns}
          emptyMessage="No ministries found"
        />
      </Card>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={deleteModal.show}
        onClose={() => setDeleteModal({ show: false, ministry: null })}
        title="Delete Ministry"
      >
        <div className="space-y-4">
          <p>
            Are you sure you want to delete{" "}
            <strong>{deleteModal.ministry?.name}</strong>?
          </p>
          <p className="text-sm text-gray-600">
            This action cannot be undone. All associated agencies and
            departments will also be deleted.
          </p>
          <div className="flex justify-end space-x-3">
            <Button
              variant="secondary"
              onClick={() => setDeleteModal({ show: false, ministry: null })}
            >
              Cancel
            </Button>
            <Button variant="danger" onClick={handleDelete}>
              Delete
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default Ministries;
