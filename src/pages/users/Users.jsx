import React, { useState, useEffect, useCallback } from "react";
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
} from "@heroicons/react/24/outline";
import Alert from "../../components/shared/Alert";
import Modal from "../../components/shared/Modal";
import { Tooltip, Input } from "../../components/shared";
import { usersAPI } from "../../api";
import EmptyState from "../../components/shared/EmptyState";
import { toast } from "react-hot-toast";

const Users = () => {
  const { hasPermission } = usePermissions();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [filters, setFilters] = useState({
    role: "all",
    status: "all",
    department: "all",
  });
  const [sortConfig, setSortConfig] = useState({
    key: "createdAt",
    direction: "desc",
  });
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  });

  useEffect(() => {
    fetchUsers();
  }, [filters, sortConfig, pagination.page]);

  // Reset pagination when search changes
  useEffect(() => {
    setPagination((prev) => ({ ...prev, page: 1 }));
  }, [searchQuery]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError(null);

      const queryParams = {
        ...filters,
        sortBy: sortConfig.key,
        sortDirection: sortConfig.direction,
        search: searchQuery,
        page: pagination.page,
        limit: pagination.limit,
      };

      const response = await usersAPI.getAll(queryParams);

      // Handle empty response
      if (!response || !response.data || !response.data.users) {
        setUsers([]);
        setPagination({
          page: 1,
          limit: 10,
          total: 0,
          totalPages: 0,
        });
        return;
      }

      setUsers(response.data.users);
      setPagination({
        page: response.currentPage || 1,
        limit: 10,
        total: response.results || 0,
        totalPages: response.totalPages || 0,
      });
    } catch (err) {
      setError("Failed to fetch users. Please try again later.");
      console.error("Error fetching users:", err);
      toast.error("Failed to fetch users");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await usersAPI.delete(id);
      toast.success("User deleted successfully");
      fetchUsers();
    } catch (err) {
      setError("Failed to delete user. Please try again later.");
      console.error("Error deleting user:", err);
      toast.error("Failed to delete user");
    }
  };

  const handleExport = async () => {
    try {
      const blob = await usersAPI.exportUsers({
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
        `users-export-${new Date().toISOString()}.csv`
      );
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      setError("Failed to export users. Please try again later.");
      console.error("Error exporting users:", err);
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
        <h1 className="text-2xl font-bold text-gray-900">Users</h1>
        <div className="flex space-x-3">
          {hasPermission('admin_management', 'read') && (
            <Tooltip content="Export users to CSV">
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
            <Tooltip content="Create new user">
              <Link
                to="/users/new"
                className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700"
              >
                <PlusIcon className="h-5 w-5 mr-2" />
                New User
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
                  placeholder="Search users..."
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
          {users.length === 0 ? (
            <EmptyState
              title="No users found"
              description="Get started by creating a new user"
              createButtonText="Create New User"
              createButtonLink="/users/new"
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
                    <Tooltip content="Sort by Username">
                      <button
                        onClick={() => handleSort("username")}
                        className="flex items-center space-x-1"
                      >
                        <span>Username</span>
                        <SortIcon column="username" />
                      </button>
                    </Tooltip>
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    <Tooltip content="Sort by Email">
                      <button
                        onClick={() => handleSort("email")}
                        className="flex items-center space-x-1"
                      >
                        <span>Email</span>
                        <SortIcon column="email" />
                      </button>
                    </Tooltip>
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    <Tooltip content="Sort by Role">
                      <button
                        onClick={() => handleSort("role")}
                        className="flex items-center space-x-1"
                      >
                        <span>Role</span>
                        <SortIcon column="role" />
                      </button>
                    </Tooltip>
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    <Tooltip content="Sort by Agency">
                      <button
                        onClick={() => handleSort("agency")}
                        className="flex items-center space-x-1"
                      >
                        <span>Agency</span>
                        <SortIcon column="agency" />
                      </button>
                    </Tooltip>
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    <Tooltip content="Sort by Department">
                      <button
                        onClick={() => handleSort("department")}
                        className="flex items-center space-x-1"
                      >
                        <span>Department</span>
                        <SortIcon column="department" />
                      </button>
                    </Tooltip>
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    <Tooltip content="Sort by Status">
                      <button
                        onClick={() => handleSort("status")}
                        className="flex items-center space-x-1"
                      >
                        <span>Status</span>
                        <SortIcon column="status" />
                      </button>
                    </Tooltip>
                  </th>
                  <th scope="col" className="relative px-6 py-3">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {users.map((user) => (
                  <tr key={user.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-primary-600">
                      <Link to={`/users/${user.id}`}>{user.username}</Link>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {user.email}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 capitalize">
                      {user.role?.name || "No Role"}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {user.agency?.name || "No Agency"}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {user.department?.name || "No Department"}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                          user.status === "active"
                            ? "bg-green-100 text-green-800"
                            : user.status === "inactive"
                            ? "bg-red-100 text-red-800"
                            : "bg-gray-100 text-gray-800"
                        }`}
                      >
                        {user.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex justify-end space-x-2">
                        {hasPermission('admin_management', 'read') && (
                          <Tooltip content="View user details">
                            <Link
                              to={`/users/${user.id}`}
                              className="text-gray-400 hover:text-gray-500"
                            >
                              <EyeIcon className="h-5 w-5" />
                            </Link>
                          </Tooltip>
                        )}
                        {hasPermission('admin_management', 'update') && (
                          <Tooltip content="Edit user">
                            <Link
                              to={`/users/${user.id}/edit`}
                              className="text-gray-400 hover:text-gray-500"
                            >
                              <PencilIcon className="h-5 w-5" />
                            </Link>
                          </Tooltip>
                        )}
                        {hasPermission('admin_management', 'delete') && (
                          <Tooltip content="Delete user">
                            <button
                              onClick={() => {
                                setSelectedUser(user);
                                setShowDeleteModal(true);
                              }}
                              className="text-gray-400 hover:text-red-500"
                            >
                              <TrashIcon className="h-5 w-5" />
                            </button>
                          </Tooltip>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Only show pagination if there are items */}
        {users.length > 0 && (
          <div className="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6">
            <div className="flex-1 flex justify-between sm:hidden">
              <Tooltip content="Previous page">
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
              <Tooltip content="Next page">
                <button
                  onClick={() => {
                    setPagination((prev) => {
                      const newPage = Math.min(prev.totalPages, prev.page + 1);
                      return {
                        ...prev,
                        page: newPage,
                      };
                    });
                  }}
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
                  <Tooltip content="Previous page">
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
                  </Tooltip>
                  <Tooltip content="Next page">
                    <button
                      onClick={() => {
                        setPagination((prev) => {
                          const newPage = Math.min(
                            prev.totalPages,
                            prev.page + 1
                          );
                          return {
                            ...prev,
                            page: newPage,
                          };
                        });
                      }}
                      disabled={pagination.page === pagination.totalPages}
                      className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50"
                    >
                      Next
                    </button>
                  </Tooltip>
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
          setSelectedUser(null);
        }}
        title="Delete User"
        description="Are you sure you want to delete this user? This action cannot be undone."
      >
        <div className="mt-5 sm:mt-6 sm:grid sm:grid-cols-2 sm:gap-3 sm:grid-flow-row-dense">
          <Tooltip content="Confirm delete">
            <button
              type="button"
              className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-red-600 text-base font-medium text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 sm:col-start-2 sm:text-sm"
              onClick={() => handleDelete(selectedUser.id)}
            >
              Delete
            </button>
          </Tooltip>
          <Tooltip content="Cancel delete">
            <button
              type="button"
              className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 sm:mt-0 sm:col-start-1 sm:text-sm"
              onClick={() => {
                setShowDeleteModal(false);
                setSelectedUser(null);
              }}
            >
              Cancel
            </button>
          </Tooltip>
        </div>
      </Modal>
    </div>
  );
};

export default Users;
