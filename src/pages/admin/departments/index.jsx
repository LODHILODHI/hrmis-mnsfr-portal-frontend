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
import { getDepartments, deleteDepartment } from "../../../api/departments";

const Departments = () => {
  const { hasPermission } = usePermissions();
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deleteModal, setDeleteModal] = useState({
    show: false,
    department: null,
  });
  const { user } = useAuth();

  useEffect(() => {
    fetchDepartments();
  }, []);

  const fetchDepartments = async () => {
    try {
      setLoading(true);
      const response = await getDepartments();
      setDepartments(response.data.data.departments);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch departments");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    try {
      await deleteDepartment(deleteModal.department.id);
      setDepartments(
        departments.filter((d) => d.id !== deleteModal.department.id)
      );
      setDeleteModal({ show: false, department: null });
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete department");
    }
  };

  const columns = [
    {
      key: "name",
      label: "Name",
      render: (department) => (
        <div>
          <div className="font-medium text-gray-900">{department.name}</div>
          <div className="text-sm text-gray-500">Code: {department.code}</div>
        </div>
      ),
    },
    {
      key: "agency",
      label: "Agency",
      render: (department) => (
        <div className="text-sm text-gray-600">
          {department.agency?.name || "N/A"}
        </div>
      ),
    },
    {
      key: "ministry",
      label: "Ministry",
      render: (department) => (
        <div className="text-sm text-gray-600">
          {department?.agency?.ministry?.name || "N/A"}
        </div>
      ),
    },
    {
      key: "description",
      label: "Description",
      render: (department) => (
        <div className="text-sm text-gray-600 truncate max-w-xs">
          {department.description || "No description"}
        </div>
      ),
    },
    {
      key: "status",
      label: "Status",
      render: (department) => (
        <Badge variant={department.status === "Active" ? "success" : "warning"}>
          {department.status}
        </Badge>
      ),
    },
    {
      key: "actions",
      label: "Actions",
      render: (department) => (
        <div className="flex space-x-2">
          {hasPermission('admin_management', 'read') && (
            <Link
              to={`/admin/departments/${department.id}`}
              className="text-blue-600 hover:text-blue-800 text-sm font-medium"
            >
              View
            </Link>
          )}
          {hasPermission('admin_management', 'update') && (
            <Link
              to={`/admin/departments/${department.id}/edit`}
              className="text-green-600 hover:text-green-800 text-sm font-medium"
            >
              Edit
            </Link>
          )}
          {hasPermission('admin_management', 'delete') && (
            <button
              onClick={() => setDeleteModal({ show: true, department })}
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
          <h1 className="text-2xl font-bold text-gray-900">Departments</h1>
          <p className="text-gray-600">
            Manage government departments and their structure
          </p>
        </div>
        {hasPermission('admin_management', 'create') && (
          <Link to="/admin/departments/create">
            <Button variant="primary">Add Department</Button>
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
          data={departments}
          columns={columns}
          emptyMessage="No departments found"
        />
      </Card>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={deleteModal.show}
        onClose={() => setDeleteModal({ show: false, department: null })}
        title="Delete Department"
      >
        <div className="space-y-4">
          <p>
            Are you sure you want to delete{" "}
            <strong>{deleteModal.department?.name}</strong>?
          </p>
          <p className="text-sm text-gray-600">This action cannot be undone.</p>
          <div className="flex justify-end space-x-3">
            <Button
              variant="secondary"
              onClick={() => setDeleteModal({ show: false, department: null })}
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

export default Departments;
