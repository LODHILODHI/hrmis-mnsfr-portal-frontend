import React, { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { usePermissions } from "../../hooks/usePermissions";
import { usersAPI } from "../../api";
import {
  PencilIcon,
  TrashIcon,
  ArrowLeftIcon,
  ClockIcon,
  UserCircleIcon,
  BuildingOfficeIcon,
  PhoneIcon,
  EnvelopeIcon,
  MapPinIcon,
} from "@heroicons/react/24/outline";
import Alert from "../../components/shared/Alert";
import Modal from "../../components/shared/Modal";
import { toast } from "react-hot-toast";

const UserDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { hasPermission } = usePermissions();
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  useEffect(() => {
    fetchUserDetails();
  }, [id]);

  const fetchUserDetails = async () => {
    try {
      setLoading(true);
      const response = await usersAPI.getById(id);
      setUserData(response.data.user);
    } catch (error) {
      console.error("Error fetching user details:", error);
      toast.error("Failed to fetch user details");
      setError("Failed to fetch user details");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    try {
      await usersAPI.delete(id);
      toast.success("User deleted successfully");
      navigate("/users");
    } catch (error) {
      console.error("Error deleting user:", error);
      toast.error("Failed to delete user");
    }
  };

  if (loading) {
    return <div className="p-4">Loading...</div>;
  }

  if (error) {
    return <Alert type="error" message={error} />;
  }

  if (!userData) {
    return <div className="p-4">User not found</div>;
  }

  return (
    <div className="p-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => navigate("/users")}
              className="text-gray-500 hover:text-gray-700"
            >
              <ArrowLeftIcon className="h-6 w-6" />
            </button>
            <h1 className="text-2xl font-bold text-gray-900">
              User Details: {userData.username}
            </h1>
          </div>
          <div className="flex space-x-3">
            {hasPermission('admin_management', 'update') && (
              <button
                onClick={() => navigate(`/users/${id}/edit`)}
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
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div>
                <h3 className="text-lg font-medium text-gray-900">
                  Basic Information
                </h3>
                <dl className="mt-4 space-y-4">
                  <div className="flex items-start">
                    <div className="flex-shrink-0">
                      <UserCircleIcon className="h-6 w-6 text-gray-400" />
                    </div>
                    <div className="ml-3">
                      <dt className="text-sm font-medium text-gray-500">
                        Full Name
                      </dt>
                      <dd className="mt-1 text-sm text-gray-900">
                        {userData.firstName} {userData.lastName}
                      </dd>
                    </div>
                  </div>

                  <div className="flex items-start">
                    <div className="flex-shrink-0">
                      <EnvelopeIcon className="h-6 w-6 text-gray-400" />
                    </div>
                    <div className="ml-3">
                      <dt className="text-sm font-medium text-gray-500">
                        Email
                      </dt>
                      <dd className="mt-1 text-sm text-gray-900">
                        {userData.email}
                      </dd>
                    </div>
                  </div>

                  <div className="flex items-start">
                    <div className="flex-shrink-0">
                      <BuildingOfficeIcon className="h-6 w-6 text-gray-400" />
                    </div>
                    <div className="ml-3">
                      <dt className="text-sm font-medium text-gray-500">
                        Agency
                      </dt>
                      <dd className="mt-1 text-sm text-gray-900">
                        {userData.agency?.name || "Not specified"}
                      </dd>
                    </div>
                  </div>

                  <div className="flex items-start">
                    <div className="flex-shrink-0">
                      <BuildingOfficeIcon className="h-6 w-6 text-gray-400" />
                    </div>
                    <div className="ml-3">
                      <dt className="text-sm font-medium text-gray-500">
                        Department
                      </dt>
                      <dd className="mt-1 text-sm text-gray-900">
                        {userData.department?.name || "Not specified"}
                      </dd>
                    </div>
                  </div>

                  <div className="flex items-start">
                    <div className="flex-shrink-0">
                      <ClockIcon className="h-6 w-6 text-gray-400" />
                    </div>
                    <div className="ml-3">
                      <dt className="text-sm font-medium text-gray-500">
                        Status
                      </dt>
                      <dd className="mt-1">
                        <span
                          className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                            userData.status === "active"
                              ? "bg-green-100 text-green-800"
                              : userData.status === "inactive"
                              ? "bg-red-100 text-red-800"
                              : userData.status === "pending"
                              ? "bg-yellow-100 text-yellow-800"
                              : "bg-gray-100 text-gray-800"
                          }`}
                        >
                          {userData.status}
                        </span>
                      </dd>
                    </div>
                  </div>
                </dl>
              </div>

              <div>
                <h3 className="text-lg font-medium text-gray-900">
                  Contact Information
                </h3>
                <dl className="mt-4 space-y-4">
                  <div className="flex items-start">
                    <div className="flex-shrink-0">
                      <PhoneIcon className="h-6 w-6 text-gray-400" />
                    </div>
                    <div className="ml-3">
                      <dt className="text-sm font-medium text-gray-500">
                        Phone Number
                      </dt>
                      <dd className="mt-1 text-sm text-gray-900">
                        {userData.phoneNumber || "Not specified"}
                      </dd>
                    </div>
                  </div>

                  <div className="flex items-start">
                    <div className="flex-shrink-0">
                      <MapPinIcon className="h-6 w-6 text-gray-400" />
                    </div>
                    <div className="ml-3">
                      <dt className="text-sm font-medium text-gray-500">
                        Address
                      </dt>
                      <dd className="mt-1 text-sm text-gray-900">
                        {userData.address || "Not specified"}
                      </dd>
                    </div>
                  </div>
                </dl>
              </div>
            </div>

            <div className="mt-8">
              <h3 className="text-lg font-medium text-gray-900">
                Role Information
              </h3>
              <dl className="mt-4 space-y-4">
                <div>
                  <dt className="text-sm font-medium text-gray-500">Role</dt>
                  <dd className="mt-1">
                    <span
                      className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                        userData.role?.name === "Super Admin"
                          ? "bg-purple-100 text-purple-800"
                          : userData.role?.name === "Personnel HOD"
                          ? "bg-blue-100 text-blue-800"
                          : userData.role?.name === "Hybrid Manager"
                          ? "bg-indigo-100 text-indigo-800"
                          : userData.role?.name === "Employee"
                          ? "bg-green-100 text-green-800"
                          : "bg-gray-100 text-gray-800"
                      }`}
                    >
                      {userData.role?.name || "No role assigned"}
                    </span>
                  </dd>
                </div>
                {userData.role?.description && (
                  <div>
                    <dt className="text-sm font-medium text-gray-500">Role Description</dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      {userData.role.description}
                    </dd>
                  </div>
                )}
                {userData.agency?.code && (
                  <div>
                    <dt className="text-sm font-medium text-gray-500">Agency Code</dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      {userData.agency.code}
                    </dd>
                  </div>
                )}
                {userData.department?.code && (
                  <div>
                    <dt className="text-sm font-medium text-gray-500">Department Code</dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      {userData.department.code}
                    </dd>
                  </div>
                )}
              </dl>
            </div>

            <div className="mt-8">
              <h3 className="text-lg font-medium text-gray-900">Notes</h3>
              <div className="mt-4 text-sm text-gray-500 whitespace-pre-wrap">
                {userData.notes || "No notes available"}
              </div>
            </div>

            <div className="mt-8">
              <h3 className="text-lg font-medium text-gray-900">
                Activity History
              </h3>
              <div className="mt-4">
                {/* Activity history will be implemented when the backend API is ready */}
                <p className="text-sm text-gray-500">
                  Activity history will be displayed here.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        title="Delete User"
        description="Are you sure you want to delete this user? This action cannot be undone."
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

export default UserDetails;
