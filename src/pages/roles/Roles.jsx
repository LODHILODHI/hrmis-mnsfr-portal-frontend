import React, { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import { usePermissions } from "../../hooks/usePermissions";
import {
  PlusIcon,
  MagnifyingGlassIcon,
  FunnelIcon,
  ChevronUpIcon,
  ChevronDownIcon,
  TrashIcon,
  PencilIcon,
  EyeIcon,
  ArrowDownTrayIcon,
  ShieldCheckIcon,
  XMarkIcon,
  CheckIcon,
} from "@heroicons/react/24/outline";
import Alert from "../../components/shared/Alert";
import Modal from "../../components/shared/Modal";
import Tooltip from "../../components/shared/Tooltip";
import { rolesAPI } from "../../api";
import EmptyState from "../../components/shared/EmptyState";
import { toast } from "react-hot-toast";
import { Input } from "../../components/shared";

const Roles = () => {
  const { hasPermission } = usePermissions();
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showPermissionsModal, setShowPermissionsModal] = useState(false);
  const [selectedRole, setSelectedRole] = useState(null);
  const [editingRole, setEditingRole] = useState(null);
  const [allPermissions, setAllPermissions] = useState([]);
  const [rolePermissions, setRolePermissions] = useState([]);
  const [filters, setFilters] = useState({
    type: "all",
  });
  const [sortConfig, setSortConfig] = useState({
    key: "name",
    direction: "asc",
  });
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  });

  // Group permissions by module
  const groupedPermissions = useMemo(() => {
    if (!allPermissions.length) return {};

    return allPermissions.reduce((groups, permission) => {
      const module = permission.module;
      if (!groups[module]) {
        groups[module] = {
          name: module.charAt(0).toUpperCase() + module.slice(1),
          permissions: [],
        };
      }
      groups[module].permissions.push(permission);
      return groups;
    }, {});
  }, [allPermissions]);

  useEffect(() => {
    fetchRoles();
  }, [filters, sortConfig, pagination.page]);

  const fetchRoles = async () => {
    try {
      setLoading(true);
      const response = await rolesAPI.getAll();
      setRoles(response.data.roles || []);
      setPagination({
        ...pagination,
        total: response.data.total || 0,
        totalPages: response.data.totalPages || 0,
      });
    } catch (error) {
      console.error("Error fetching roles:", error);
      setError("Failed to fetch roles. Please try again later.");
      toast.error("Failed to fetch roles");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await rolesAPI.delete(id);
      toast.success("Role deleted successfully");
      fetchRoles();
    } catch (error) {
      console.error("Error deleting role:", error);
      toast.error("Failed to delete role");
    }
  };

  const resetForm = () => {
    setEditingRole(null);
    setSelectedRole(null);
    setShowPermissionsModal(false);
    setShowDeleteModal(false);
  };

  const handleUpdateRole = async (roleId, updates) => {
    try {
      // Validate form data
      if (!updates.name.trim()) {
        setError("Role name is required");
        return;
      }

      const updatedRole = await rolesAPI.update(roleId, updates);
      setRoles((prevRoles) =>
        prevRoles.map((r) => (r.id === roleId ? updatedRole : r))
      );
      setEditingRole(null);
    } catch (err) {
      setError("Failed to update role. Please try again later.");
      console.error("Error updating role:", err);
    }
  };

  const handleOpenPermissionsModal = async (role) => {
    try {
      setSelectedRole(role);
      setLoading(true);
      // Fetch all permissions
      const allPermsRes = await rolesAPI.getAllPermissions();
      setAllPermissions(allPermsRes.data.permissions || []);
      // Fetch role's permissions
      const rolePermsRes = await rolesAPI.getPermissions(role.id);
      const perms = (rolePermsRes.data.permissions || []).map((p) => p.id);
      setRolePermissions(perms);
      setShowPermissionsModal(true);
    } catch (error) {
      console.error("Error fetching permissions:", error);
      toast.error("Failed to fetch permissions");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdatePermissions = async (roleId, permissions) => {
    try {
      await rolesAPI.updatePermissions(roleId, permissions);
      toast.success("Permissions updated successfully");
      setShowPermissionsModal(false);
      fetchRoles();
    } catch (error) {
      console.error("Error updating permissions:", error);
      toast.error("Failed to update permissions");
    }
  };

  const handleExport = async () => {
    try {
      const blob = await rolesAPI.exportRoles({
        ...filters,
        sortBy: sortConfig.key,
        sortDirection: sortConfig.direction,
        search: searchQuery,
      });

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute(
        "download",
        `roles-export-${new Date().toISOString()}.csv`
      );
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      setError("Failed to export roles. Please try again later.");
      console.error("Error exporting roles:", err);
    }
  };

  const handleSort = (key) => {
    setSortConfig((prevConfig) => ({
      key,
      direction:
        prevConfig.key === key && prevConfig.direction === "asc"
          ? "desc"
          : "asc",
    }));
  };

  const SortIcon = ({ column }) => {
    if (sortConfig.key !== column) return null;
    return sortConfig.direction === "asc" ? (
      <ChevronUpIcon className="h-4 w-4" />
    ) : (
      <ChevronDownIcon className="h-4 w-4" />
    );
  };

  if (loading) return <div className="p-4">Loading...</div>;

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Roles</h1>
        <div className="flex space-x-3">
          {hasPermission('admin_management', 'read') && (
            <Tooltip content="Export roles to CSV">
              <button
                onClick={handleExport}
                className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
              >
                <ArrowDownTrayIcon className="h-5 w-5 mr-2" />
                Export
              </button>
            </Tooltip>
          )}
          {hasPermission('admin_management', 'create') && (
            <Tooltip content="Create a new role">
              <Link
                to="/roles/new"
                className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700"
              >
                <PlusIcon className="h-5 w-5 mr-2" />
                New Role
              </Link>
            </Tooltip>
          )}
        </div>
      </div>

      {error && (
        <Alert type="error" message={error} onClose={() => setError(null)} />
      )}

      <div className="bg-white rounded-lg shadow">
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div className="flex-1 max-w-lg">
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <MagnifyingGlassIcon className="h-5 w-5 text-gray-400" />
                </div>
                <Input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search roles..."
                  className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                />
              </div>
            </div>
            <Tooltip content="Toggle filters">
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="ml-3 inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
              >
                <FunnelIcon className="h-5 w-5 mr-2" />
                Filters
              </button>
            </Tooltip>
          </div>
        </div>

        <div className="overflow-x-auto">
          {roles.length === 0 ? (
            <EmptyState
              title="No roles found"
              description="Get started by creating a new role"
              createButtonText="Create New Role"
              createButtonLink="/roles/new"
              hasFilters={
                searchQuery ||
                Object.values(filters).some((v) => v !== "all" && v !== null)
              }
            />
          ) : (
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    <Tooltip content="Sort by name">
                      <button
                        onClick={() => handleSort("name")}
                        className="flex items-center space-x-1"
                      >
                        <span>Name</span>
                        <SortIcon column="name" />
                      </button>
                    </Tooltip>
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    <Tooltip content="Sort by description">
                      <button
                        onClick={() => handleSort("description")}
                        className="flex items-center space-x-1"
                      >
                        <span>Description</span>
                        <SortIcon column="description" />
                      </button>
                    </Tooltip>
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    <Tooltip content="Sort by permissions count">
                      <button
                        onClick={() => handleSort("permissions")}
                        className="flex items-center space-x-1"
                      >
                        <span>Permissions</span>
                        <SortIcon column="permissions" />
                      </button>
                    </Tooltip>
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    <Tooltip content="Sort by role type (system or employee)">
                      <button
                        onClick={() => handleSort("type")}
                        className="flex items-center space-x-1"
                      >
                        <span>Type</span>
                        <SortIcon column="type" />
                      </button>
                    </Tooltip>
                  </th>
                  <th scope="col" className="relative px-6 py-3">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {roles.map((role) => (
                  <tr key={role.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-primary-600">
                      {editingRole?.id === role.id ? (
                        <Input
                          type="text"
                          value={editingRole.name}
                          onChange={(e) =>
                            setEditingRole({
                              ...editingRole,
                              name: e.target.value,
                            })
                          }
                          className={`block w-full rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 sm:text-sm ${
                            !editingRole.name.trim()
                              ? "border-red-300"
                              : "border-gray-300"
                          }`}
                          placeholder="Enter role name"
                          required
                        />
                      ) : (
                        <Link to={`/roles/${role.id}`}>{role.name}</Link>
                      )}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {editingRole?.id === role.id ? (
                        <Input
                          type="text"
                          value={editingRole.description}
                          onChange={(e) =>
                            setEditingRole({
                              ...editingRole,
                              description: e.target.value,
                            })
                          }
                          className="block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm"
                        />
                      ) : (
                        role.description
                      )}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {hasPermission('admin_management', 'update') ? (
                        <button
                          onClick={() => handleOpenPermissionsModal(role)}
                          className="text-primary-600 hover:text-primary-700"
                        >
                          {role.permissions?.length || 0} permissions
                        </button>
                      ) : (
                        <span className="text-primary-600">
                          {role.permissions?.length || 0} permissions
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                          role.type
                            ? "bg-blue-100 text-blue-800"
                            : "bg-gray-100 text-gray-800"
                        }`}
                      >
                          {role.type}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex justify-end space-x-2">
                        {hasPermission('admin_management', 'read') && (
                          <Tooltip content="View role details">
                            <Link
                              to={`/roles/${role.id}`}
                              className="text-gray-400 hover:text-gray-500"
                            >
                              <EyeIcon className="h-5 w-5" />
                            </Link>
                          </Tooltip>
                        )}
                        {!role.type && (
                          <>
                            {editingRole?.id === role.id ? (
                              <>
                                {hasPermission('admin_management', 'update') && (
                                  <Tooltip content="Save changes">
                                    <button
                                      onClick={() =>
                                        handleUpdateRole(role.id, editingRole)
                                      }
                                      className="text-green-400 hover:text-green-500"
                                    >
                                      <CheckIcon className="h-5 w-5" />
                                    </button>
                                  </Tooltip>
                                )}
                                <Tooltip content="Cancel editing">
                                  <button
                                    onClick={() => setEditingRole(null)}
                                    className="text-gray-400 hover:text-gray-500"
                                  >
                                    <XMarkIcon className="h-5 w-5" />
                                  </button>
                                </Tooltip>
                              </>
                            ) : (
                              hasPermission('admin_management', 'update') && (
                                <Tooltip content="Edit role">
                                  <button
                                    onClick={() => setEditingRole(role)}
                                    className="text-gray-400 hover:text-gray-500"
                                  >
                                    <PencilIcon className="h-5 w-5" />
                                  </button>
                                </Tooltip>
                              )
                            )}
                            {hasPermission('admin_management', 'delete') && (
                              <Tooltip content="Delete role">
                                <button
                                  onClick={() => {
                                    setSelectedRole(role);
                                    setShowDeleteModal(true);
                                  }}
                                  className="text-gray-400 hover:text-red-500"
                                >
                                  <TrashIcon className="h-5 w-5" />
                                </button>
                              </Tooltip>
                            )}
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Pagination */}
        {roles.length > 0 && (
          <div className="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6">
            <div className="flex-1 flex justify-between sm:hidden">
              <Tooltip content="Go to previous page">
                <button
                  onClick={() =>
                    setPagination((prev) => ({
                      ...prev,
                      page: Math.max(1, prev.page - 1),
                    }))
                  }
                  disabled={pagination.page === 1}
                  className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
                >
                  Previous
                </button>
              </Tooltip>
              <Tooltip content="Go to next page">
                <button
                  onClick={() =>
                    setPagination((prev) => ({
                      ...prev,
                      page: Math.min(prev.totalPages, prev.page + 1),
                    }))
                  }
                  disabled={pagination.page === pagination.totalPages}
                  className="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
                >
                  Next
                </button>
              </Tooltip>
            </div>
            <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
              <div>
                <p className="text-sm text-gray-700">
                  Showing{" "}
                  <span className="font-medium">
                    {(pagination.page - 1) * pagination.limit + 1}
                  </span>{" "}
                  to{" "}
                  <span className="font-medium">
                    {Math.min(
                      pagination.page * pagination.limit,
                      pagination.total
                    )}
                  </span>{" "}
                  of <span className="font-medium">{pagination.total}</span>{" "}
                  results
                </p>
              </div>
              <div>
                <nav
                  className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px"
                  aria-label="Pagination"
                >
                  <button
                    onClick={() =>
                      setPagination((prev) => ({
                        ...prev,
                        page: Math.max(1, prev.page - 1),
                      }))
                    }
                    disabled={pagination.page === 1}
                    className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50"
                  >
                    Previous
                  </button>
                  <button
                    onClick={() =>
                      setPagination((prev) => ({
                        ...prev,
                        page: Math.min(prev.totalPages, prev.page + 1),
                      }))
                    }
                    disabled={pagination.page === pagination.totalPages}
                    className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50"
                  >
                    Next
                  </button>
                </nav>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={showDeleteModal}
        onClose={() => {
          setShowDeleteModal(false);
          setSelectedRole(null);
        }}
        title="Delete Role"
        description="Are you sure you want to delete this role? This action cannot be undone."
      >
        <div className="mt-5 sm:mt-6 sm:grid sm:grid-cols-2 sm:gap-3 sm:grid-flow-row-dense">
          <button
            type="button"
            className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-red-600 text-base font-medium text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 sm:col-start-2 sm:text-sm"
            onClick={() => handleDelete(selectedRole.id)}
          >
            Delete
          </button>
          <button
            type="button"
            className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 sm:mt-0 sm:col-start-1 sm:text-sm"
            onClick={() => {
              setShowDeleteModal(false);
              setSelectedRole(null);
            }}
          >
            Cancel
          </button>
        </div>
      </Modal>

      {/* Permissions Modal */}
      <Modal
        isOpen={showPermissionsModal}
        onClose={() => {
          setShowPermissionsModal(false);
          setSelectedRole(null);
          setAllPermissions([]);
          setRolePermissions([]);
        }}
        title="Edit Permissions"
        description={`Manage permissions for role: ${selectedRole?.name || ""}`}
      >
        {loading ? (
          <div className="flex justify-center items-center p-4">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
          </div>
        ) : selectedRole ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleUpdatePermissions(selectedRole.id, rolePermissions);
            }}
          >
            <div
              className="mt-4 space-y-4"
              style={{ maxHeight: "60vh", overflowY: "auto" }}
            >
              {Object.entries(groupedPermissions).map(([module, data]) => (
                <div key={module} className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="text-sm font-medium text-gray-900">
                      {data.name}
                    </h4>
                    <button
                      type="button"
                      onClick={() => {
                        const modulePermissions = data.permissions.map(
                          (p) => p.id
                        );
                        const allSelected = modulePermissions.every((p) =>
                          rolePermissions.includes(p)
                        );
                        setRolePermissions((prev) =>
                          allSelected
                            ? prev.filter((p) => !modulePermissions.includes(p))
                            : Array.from(
                                new Set([...prev, ...modulePermissions])
                              )
                        );
                      }}
                      className="text-sm text-primary-600 hover:text-primary-500"
                    >
                      {data.permissions.every((p) =>
                        rolePermissions.includes(p.id)
                      )
                        ? "Deselect All"
                        : "Select All"}
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2">
                    {data.permissions.map((permission) => (
                      <div key={permission.id} className="flex items-start">
                        <div className="flex items-center h-5">
                          <Input
                            id={permission.id}
                            name={permission.id}
                            type="checkbox"
                            checked={rolePermissions.includes(permission.id)}
                            onChange={() => {
                              setRolePermissions((prev) =>
                                prev.includes(permission.id)
                                  ? prev.filter((p) => p !== permission.id)
                                  : [...prev, permission.id]
                              );
                            }}
                            className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                          />
                        </div>
                        <div className="ml-3 text-sm">
                          <label
                            htmlFor={permission.id}
                            className="font-medium text-gray-700"
                          >
                            {permission.name}
                          </label>
                          <p className="text-gray-500">
                            {permission.description}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-5 sm:mt-6 flex gap-2">
              <button
                type="submit"
                className="w-full inline-flex justify-center rounded-md border border-primary-600 shadow-sm px-4 py-2 bg-primary-600 text-base font-medium text-white hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 sm:text-sm"
              >
                Save
              </button>
              <button
                type="button"
                className="w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 sm:text-sm"
                onClick={() => {
                  setShowPermissionsModal(false);
                  setSelectedRole(null);
                  setAllPermissions([]);
                  setRolePermissions([]);
                }}
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <div className="text-center text-gray-500 py-4">
            No role data available
          </div>
        )}
      </Modal>
    </div>
  );
};

export default Roles;
