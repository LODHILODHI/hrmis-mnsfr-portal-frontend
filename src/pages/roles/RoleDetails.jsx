import React, { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { usePermissions } from "../../hooks/usePermissions";
import {
  PencilIcon,
  TrashIcon,
  ArrowLeftIcon,
  UserGroupIcon,
  ShieldCheckIcon,
} from "@heroicons/react/24/outline";
import Alert from "../../components/shared/Alert";
import Modal from "../../components/shared/Modal";
import { rolesAPI } from "../../api";
import { toast } from "react-hot-toast";

const permissionGroups = {
  cases: {
    name: "Cases",
    permissions: [
      { id: "cases.view", name: "View Cases" },
      { id: "cases.create", name: "Create Cases" },
      { id: "cases.edit", name: "Edit Cases" },
      { id: "cases.delete", name: "Delete Cases" },
    ],
  },
  evidence: {
    name: "Evidence",
    permissions: [
      { id: "evidence.view", name: "View Evidence" },
      { id: "evidence.create", name: "Create Evidence" },
      { id: "evidence.edit", name: "Edit Evidence" },
      { id: "evidence.delete", name: "Delete Evidence" },
    ],
  },
  intelligence: {
    name: "Intelligence",
    permissions: [
      { id: "intelligence.view", name: "View Intelligence" },
      { id: "intelligence.create", name: "Create Intelligence" },
      { id: "intelligence.edit", name: "Edit Intelligence" },
      { id: "intelligence.delete", name: "Delete Intelligence" },
    ],
  },
  users: {
    name: "Users",
    permissions: [
      { id: "users.view", name: "View Users" },
      { id: "users.create", name: "Create Users" },
      { id: "users.edit", name: "Edit Users" },
      { id: "users.delete", name: "Delete Users" },
    ],
  },
  roles: {
    name: "Roles",
    permissions: [
      { id: "roles.view", name: "View Roles" },
      { id: "roles.create", name: "Create Roles" },
      { id: "roles.edit", name: "Edit Roles" },
      { id: "roles.delete", name: "Delete Roles" },
    ],
  },
  system: {
    name: "System",
    permissions: [
      { id: "system.settings", name: "Manage System Settings" },
      { id: "system.logs", name: "View System Logs" },
      { id: "system.backup", name: "Manage Backups" },
    ],
  },
};

const RoleDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { hasPermission } = usePermissions();
  const [roleData, setRoleData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  useEffect(() => {
    fetchRoleDetails();
  }, [id]);

  const fetchRoleDetails = async () => {
    try {
      const response = await rolesAPI.getById(id);
      setRoleData(response.data.role);
      console.log(response.data);
    } catch (error) {
      console.error("Error fetching role details:", error);
      toast.error("Failed to fetch role details");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    try {
      await rolesAPI.delete(id);
      toast.success("Role deleted successfully");
      navigate("/roles");
    } catch (error) {
      console.error("Error deleting role:", error);
      toast.error("Failed to delete role");
    }
  };

  if (loading) {
    return <div className="p-4">Loading...</div>;
  }

  if (error) {
    return <Alert type="error" message={error} />;
  }

  if (!roleData) {
    return <div className="p-4">Role not found</div>;
  }

  const users = Array.isArray(roleData.users) ? roleData.users : [];
  const permissions = (roleData.permissions || []).map(
    (perm) => `${perm.module}.${perm.action}`
  );

  return (
    <div className="p-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => navigate("/roles")}
              className="text-gray-500 hover:text-gray-700"
            >
              <ArrowLeftIcon className="h-6 w-6" />
            </button>
            <h1 className="text-2xl font-bold text-gray-900">
              Role Details: {roleData.name}
            </h1>
          </div>
          <div className="flex space-x-3">
            {hasPermission('admin_management', 'update') && (
              <button
                onClick={() => navigate(`/roles/${id}/edit`)}
                className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
              >
                <PencilIcon className="h-5 w-5 mr-2" />
                Edit
              </button>
            )}
            {hasPermission('admin_management', 'delete') && (
              <button
                onClick={() => setShowDeleteModal(true)}
                className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-red-600 hover:bg-red-700"
              >
                <TrashIcon className="h-5 w-5 mr-2" />
                Delete
              </button>
            )}
          </div>
        </div>

        <div className="bg-white shadow rounded-lg overflow-hidden">
          <div className="px-4 py-5 sm:p-6">
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-medium text-gray-900">
                  Basic Information
                </h3>
                <dl className="mt-4 space-y-4">
                  <div>
                    <dt className="text-sm font-medium text-gray-500">Name</dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      {roleData.name}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-500">
                      Description
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      {roleData.description || "No description provided"}
                    </dd>
                  </div>
                </dl>
              </div>

              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-4">
                  Permissions
                </h3>
                <div className="space-y-6">
                  {Object.entries(permissionGroups).map(([group, data]) => {
                    const backendPermissions = (roleData.permissions || []).map(
                      (perm) => `${perm.module}.${perm.action}`
                    );
                    const groupPermissions = data.permissions.filter((p) =>
                      backendPermissions.includes(p.id)
                    );
                    if (groupPermissions.length === 0) return null;

                    return (
                      <div key={group} className="border rounded-lg p-4">
                        <h4 className="text-sm font-medium text-gray-900 mb-3">
                          {data.name}
                        </h4>
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                          {groupPermissions.map((permission) => (
                            <div
                              key={permission.id}
                              className="flex items-center text-sm text-gray-600"
                            >
                              <ShieldCheckIcon className="h-5 w-5 text-green-500 mr-2" />
                              {permission.name}
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-4">
                  Assigned Users
                </h3>
                {users.length > 0 ? (
                  <div className="border rounded-lg overflow-hidden">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th
                            scope="col"
                            className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                          >
                            Username
                          </th>
                          <th
                            scope="col"
                            className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                          >
                            Email
                          </th>
                          <th
                            scope="col"
                            className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                          >
                            Status
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {users.map((user) => (
                          <tr key={user.id}>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-primary-600">
                              <Link to={`/users/${user.id}`}>
                                {user.username}
                              </Link>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {user.email}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span
                                className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                  user.status === "active"
                                    ? "bg-green-100 text-green-800"
                                    : user.status === "inactive"
                                    ? "bg-red-100 text-red-800"
                                    : user.status === "pending"
                                    ? "bg-yellow-100 text-yellow-800"
                                    : "bg-gray-100 text-gray-800"
                                }`}
                              >
                                {user.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="text-center py-4 text-gray-500">
                    <UserGroupIcon className="mx-auto h-12 w-12 text-gray-400" />
                    <h3 className="mt-2 text-sm font-medium text-gray-900">
                      No users assigned
                    </h3>
                    <p className="mt-1 text-sm text-gray-500">
                      This role is not assigned to any users yet.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        title="Delete Role"
        description="Are you sure you want to delete this role? This action cannot be undone."
      >
        <div className="mt-5 sm:mt-6 sm:grid sm:grid-cols-2 sm:gap-3 sm:grid-flow-row-dense">
          <button
            type="button"
            className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-red-600 text-base font-medium text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 sm:col-start-2 sm:text-sm"
            onClick={handleDelete}
          >
            Delete
          </button>
          <button
            type="button"
            className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 sm:mt-0 sm:col-start-1 sm:text-sm"
            onClick={() => setShowDeleteModal(false)}
          >
            Cancel
          </button>
        </div>
      </Modal>
    </div>
  );
};

export default RoleDetails;
