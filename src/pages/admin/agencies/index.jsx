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
import { getAgencies, deleteAgency } from "../../../api/agencies";

const Agencies = () => {
  const { hasPermission } = usePermissions();
  const [agencies, setAgencies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deleteModal, setDeleteModal] = useState({
    show: false,
    agency: null,
  });
  const { user } = useAuth();

  useEffect(() => {
    fetchAgencies();
  }, []);

  const fetchAgencies = async () => {
    try {
      setLoading(true);
      const response = await getAgencies();
      setAgencies(response.data.data.agencies);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch agencies");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    try {
      await deleteAgency(deleteModal.agency.id);
      setAgencies(agencies.filter((a) => a.id !== deleteModal.agency.id));
      setDeleteModal({ show: false, agency: null });
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete agency");
    }
  };

  const columns = [
    {
      key: "name",
      label: "Name",
      render: (agency) => (
        <div>
          <div className="font-medium text-gray-900">{agency.name}</div>
          <div className="text-sm text-gray-500">Code: {agency.code}</div>
        </div>
      ),
    },
    {
      key: "ministry",
      label: "Ministry",
      render: (agency) => (
        <div className="text-sm text-gray-600">
          {agency.ministry?.name || "N/A"}
        </div>
      ),
    },
    {
      key: "description",
      label: "Description",
      render: (agency) => (
        <div className="text-sm text-gray-600 truncate max-w-xs">
          {agency.description || "No description"}
        </div>
      ),
    },
    {
      key: "departments",
      label: "Departments",
      render: (agency) => (
        <Badge variant="info" className="text-xs">
          {agency.departments?.length || 0} departments
        </Badge>
      ),
    },
    {
      key: "status",
      label: "Status",
      render: (agency) => (
        <Badge variant={agency.status === "Active" ? "success" : "warning"}>
          {agency.status}
        </Badge>
      ),
    },
    {
      key: "actions",
      label: "Actions",
      render: (agency) => (
        <div className="flex space-x-2">
          {hasPermission('admin_management', 'read') && (
            <Link
              to={`/admin/agencies/${agency.id}`}
              className="text-blue-600 hover:text-blue-800 text-sm font-medium"
            >
              View
            </Link>
          )}
          {hasPermission('admin_management', 'update') && (
            <Link
              to={`/admin/agencies/${agency.id}/edit`}
              className="text-green-600 hover:text-green-800 text-sm font-medium"
            >
              Edit
            </Link>
          )}
          {hasPermission('admin_management', 'delete') && (
            <button
              onClick={() => setDeleteModal({ show: true, agency })}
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
          <h1 className="text-2xl font-bold text-gray-900">Agencies</h1>
          <p className="text-gray-600">
            Manage government agencies and their structure
          </p>
        </div>
        {hasPermission('admin_management', 'create') && (
          <Link to="/admin/agencies/create">
            <Button variant="primary">Add Agency</Button>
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
          data={agencies}
          columns={columns}
          emptyMessage="No agencies found"
        />
      </Card>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={deleteModal.show}
        onClose={() => setDeleteModal({ show: false, agency: null })}
        title="Delete Agency"
      >
        <div className="space-y-4">
          <p>
            Are you sure you want to delete{" "}
            <strong>{deleteModal.agency?.name}</strong>?
          </p>
          <p className="text-sm text-gray-600">
            This action cannot be undone. All associated departments will also
            be deleted.
          </p>
          <div className="flex justify-end space-x-3">
            <Button
              variant="secondary"
              onClick={() => setDeleteModal({ show: false, agency: null })}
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

export default Agencies;
