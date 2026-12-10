import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Alert,
  Input,
  Select,
  TextArea,
  Button,
  Tooltip,
} from "../../components/shared";
import { usersAPI } from "../../api";
import { getDepartmentsForDropdown } from "../../api/departments";
import { getAgencies } from "../../api/agencies";
import { getAgencyDepartments } from "../../api/agencies";
import { toast } from "react-hot-toast";
import { InformationCircleIcon } from "@heroicons/react/24/outline";

const UserForm = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditing = Boolean(id);

  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
    firstName: "",
    lastName: "",
    role: "user",
    roleId: "",
    agencyId: "",
    departmentId: "",
    status: "active",
    phoneNumber: "",
    address: "",
    notes: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [roles, setRoles] = useState([]);
  const [agencies, setAgencies] = useState([]);
  const [departments, setDepartments] = useState([]);

  useEffect(() => {
    fetchRoles();
    fetchAgencies();
    if (isEditing) {
      fetchUser();
    }
  }, [id]);

  const fetchRoles = async () => {
    try {
      const response = await usersAPI.getAvailableRoles();
      setRoles(response.data.roles);
    } catch (err) {
      console.error("Error fetching roles:", err);
    }
  };

  const fetchAgencies = async () => {
    try {
      const response = await getAgencies();
      console.log("Agencies response:", response.data); // Debug log
      setAgencies(response.data.data.agencies);
    } catch (err) {
      console.error("Error fetching agencies:", err);
    }
  };

  const fetchDepartments = async (agencyId) => {
    try {
      if (!agencyId) {
        setDepartments([]);
        return;
      }
      const response = await getAgencyDepartments(agencyId);
      console.log("Departments response:", response.data); // Debug log
      setDepartments(response.data.data.departments);
    } catch (err) {
      console.error("Error fetching departments:", err);
    }
  };

  const fetchUser = async () => {
    try {
      setLoading(true);
      const response = await usersAPI.getById(id);
      const user = response.data.user;

      setFormData({
        username: user.username || "",
        email: user.email || "",
        password: "",
        confirmPassword: "",
        firstName: user.firstName || "",
        lastName: user.lastName || "",
        role: user.role?.name?.toLowerCase() || "user",
        roleId: user.roleId || "",
        agencyId: user.agencyId || "",
        departmentId: user.departmentId || "",
        status: user.status || "active",
        phoneNumber: user.phoneNumber || "",
        address: user.address || "",
        notes: user.notes || "",
      });

      // If user has an agency, fetch departments for that agency
      if (user.agencyId) {
        fetchDepartments(user.agencyId);
      }
    } catch (err) {
      setError("Failed to fetch user details");
      console.error("Error fetching user:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // Find the selected role to get both name and ID
      const selectedRole = roles.find(
        (r) => r.name.toLowerCase() === formData.role
      );

      const submitData = {
        ...formData,
        roleId: selectedRole?.id || formData.roleId,
        role: formData.role, // Keep the role name as well
      };

      console.log("Submitting user data:", submitData); // Debug log

      if (isEditing) {
        await usersAPI.update(id, submitData);
        toast.success("User updated successfully");
      } else {
        await usersAPI.create(submitData);
        toast.success("User created successfully");
      }
      navigate("/users");
    } catch (error) {
      console.error("Error saving user:", error);
      toast.error("Failed to save user");
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  if (loading && isEditing) {
    return <div className="p-4">Loading...</div>;
  }

  return (
    <div className="p-6 bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              {isEditing ? "Edit User" : "Create New User"}
            </h1>
            <p className="text-gray-600 mt-1">
              {isEditing
                ? "Update user information and permissions"
                : "Add a new user to the system"}
            </p>
          </div>
          <Button variant="secondary" onClick={() => navigate("/users")}>
            Back to Users
          </Button>
        </div>

        {error && (
          <Alert
            type="error"
            title="Error"
            message={error}
            onClose={() => setError(null)}
            dismissible
          />
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="bg-white shadow-lg rounded-xl p-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">
              Basic Information
            </h2>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <Tooltip content="Unique username for login. Must be alphanumeric and 3-20 characters long.">
                <div>
                  <Input
                    label="Username"
                    name="username"
                    type="text"
                    required
                    value={formData.username}
                    onChange={handleChange}
                    helperText="3-20 characters, alphanumeric only"
                  />
                </div>
              </Tooltip>

              <Tooltip content="Valid email address for user notifications and password reset.">
                <div>
                  <Input
                    label="Email"
                    name="email"
                    type="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    helperText="Used for notifications and password reset"
                  />
                </div>
              </Tooltip>

              <Tooltip content="User's first name for display and identification purposes.">
                <div>
                  <Input
                    label="First Name"
                    name="firstName"
                    type="text"
                    required
                    value={formData.firstName}
                    onChange={handleChange}
                  />
                </div>
              </Tooltip>

              <Tooltip content="User's last name for display and identification purposes.">
                <div>
                  <Input
                    label="Last Name"
                    name="lastName"
                    type="text"
                    required
                    value={formData.lastName}
                    onChange={handleChange}
                  />
                </div>
              </Tooltip>

              <Tooltip content="Contact phone number for emergency communications.">
                <div>
                  <Input
                    label="Phone Number"
                    name="phoneNumber"
                    type="tel"
                    value={formData.phoneNumber}
                    onChange={handleChange}
                    helperText="Optional contact number"
                  />
                </div>
              </Tooltip>

              <Tooltip content="User's agency for organizational purposes.">
                <div>
                  <Select
                    label="Agency"
                    name="agencyId"
                    value={formData.agencyId}
                    onChange={(value) => {
                      console.log("Agency selected:", value); // Debug log
                      setFormData((prev) => ({ 
                        ...prev, 
                        agencyId: value,
                        departmentId: "" // Reset department when agency changes
                      }));
                      // Fetch departments for selected agency
                      fetchDepartments(value);
                    }}
                    required
                  >
                    <option value="">Select Agency</option>
                    {agencies.map((agency) => (
                      <option key={agency.id} value={agency.id}>
                        {agency.name}
                      </option>
                    ))}
                  </Select>
                </div>
              </Tooltip>

              <Tooltip content="User's department within the selected agency.">
                <div>
                  <Select
                    label="Department"
                    name="departmentId"
                    value={formData.departmentId}
                    onChange={(value) => {
                      console.log("Department selected:", value); // Debug log
                      setFormData((prev) => ({ ...prev, departmentId: value }));
                    }}
                    disabled={!formData.agencyId}
                    required
                  >
                    <option value="">
                      {formData.agencyId ? "Select Department" : "Select Agency first"}
                    </option>
                    {departments.map((dept) => (
                      <option key={dept.id} value={dept.id}>
                        {dept.name}
                      </option>
                    ))}
                  </Select>
                </div>
              </Tooltip>
            </div>
          </div>

          <div className="bg-white shadow-lg rounded-xl p-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">
              Security & Access
            </h2>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <Tooltip
                content={
                  isEditing
                    ? "Leave blank to keep current password. Must be at least 8 characters."
                    : "Password must be at least 8 characters with uppercase, lowercase, and number."
                }
              >
                <div>
                  <Input
                    label={isEditing ? "New Password" : "Password"}
                    name="password"
                    type="password"
                    required={!isEditing}
                    value={formData.password}
                    onChange={handleChange}
                    helperText={
                      isEditing
                        ? "Leave blank to keep current"
                        : "Minimum 8 characters"
                    }
                  />
                </div>
              </Tooltip>

              <Tooltip content="Confirm the password to ensure accuracy and prevent typos.">
                <div>
                  <Input
                    label={
                      isEditing ? "Confirm New Password" : "Confirm Password"
                    }
                    name="confirmPassword"
                    type="password"
                    required={!isEditing}
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    helperText="Must match the password above"
                  />
                </div>
              </Tooltip>

              <Tooltip content="User role determines permissions and access levels in the system.">
                <div>
                  <Select
                    label="Role"
                    name="role"
                    value={formData.role}
                    onChange={(value) => {
                      setFormData((prev) => ({ ...prev, role: value }));
                    }}
                    required
                  >
                    {roles.map((role) => (
                      <option key={role.id} value={role.name.toLowerCase()}>
                        {role.name}
                      </option>
                    ))}
                  </Select>
                </div>
              </Tooltip>

              <Tooltip content="Active users can log in, inactive users are suspended from the system.">
                <div>
                  <Select
                    label="Status"
                    name="status"
                    value={formData.status}
                    onChange={(value) => {
                      setFormData((prev) => ({ ...prev, status: value }));
                    }}
                    required
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                    <option value="suspended">Suspended</option>
                  </Select>
                </div>
              </Tooltip>
            </div>
          </div>

          <div className="bg-white shadow-lg rounded-xl p-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">
              Additional Information
            </h2>
            <div className="space-y-6">
              <Tooltip content="User's physical address for records and shipping purposes.">
                <div>
                  <TextArea
                    label="Address"
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    rows={3}
                    helperText="Optional address information"
                  />
                </div>
              </Tooltip>

              <Tooltip content="Additional notes or comments about the user for reference.">
                <div>
                  <TextArea
                    label="Notes"
                    name="notes"
                    value={formData.notes}
                    onChange={handleChange}
                    rows={3}
                    helperText="Optional notes about the user"
                  />
                </div>
              </Tooltip>
            </div>
          </div>

          <div className="flex justify-end space-x-4">
            <Button
              variant="secondary"
              onClick={() => navigate("/users")}
              type="button"
            >
              Cancel
            </Button>
            <Button variant="primary" type="submit" loading={loading}>
              {isEditing ? "Update User" : "Create User"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UserForm;
