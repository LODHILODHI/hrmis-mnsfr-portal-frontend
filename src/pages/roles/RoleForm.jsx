import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Alert, Input, TextArea, Button, Checkbox, Tooltip, LoadingSpinner } from "../../components/shared";
import { rolesAPI } from "../../api";
import { toast } from "react-hot-toast";
import { ShieldCheckIcon, InformationCircleIcon } from "@heroicons/react/24/outline";

// Module display names and descriptions
const moduleDisplayNames = {
  users: { name: "User Management", description: "Manage system users and their accounts" },
  roles: { name: "Role Management", description: "Manage user roles and permissions" },
  permissions: { name: "Permission Management", description: "Manage system permissions" },
  job_inventory: { name: "Job Inventory", description: "Manage job inventory and postings" },
  jobs: { name: "Job Management", description: "Manage job postings and applications" },
  applications: { name: "Application Management", description: "Manage job applications" },
  shortlists: { name: "Shortlist Management", description: "Manage candidate shortlists" },
  interviews: { name: "Interview Management", description: "Manage interview panels and scheduling" },
  interview_results: { name: "Interview Results", description: "Manage interview results and evaluations" },
  offer_letters: { name: "Offer Letter Management", description: "Manage job offer letters" },
  memo: { name: "Memo Management", description: "Manage internal memos and communications" },
  system: { name: "System Management", description: "Manage system configuration and settings" },
  ministries: { name: "Ministry Management", description: "Manage ministries and organizational structure" },
  agencies: { name: "Agency Management", description: "Manage agencies and departments" },
  departments: { name: "Department Management", description: "Manage departments and organizational units" },
  organizational_structure: { name: "Organizational Structure", description: "Manage organizational hierarchy" },
};

const RoleForm = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditing = Boolean(id);

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    type: "system",
    permissions: [],
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [permissions, setPermissions] = useState([]);
  const [permissionGroups, setPermissionGroups] = useState({});
  const [loadingPermissions, setLoadingPermissions] = useState(true);

  useEffect(() => {
    fetchPermissions();
    if (isEditing) {
      fetchRole();
    }
  }, [id]);

  const fetchPermissions = async () => {
    
    try {
      setLoadingPermissions(true);
      const response = await rolesAPI.getAllPermissions();
      const permissionsData = response.data.permissions || [];
      setPermissions(permissionsData);
      
      // Group permissions by module
      const grouped = permissionsData.reduce((groups, permission) => {
        const module = permission.module;
        if (!groups[module]) {
          groups[module] = {
            name: moduleDisplayNames[module]?.name || module.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
            description: moduleDisplayNames[module]?.description || `Manage ${module.replace(/_/g, ' ')}`,
            permissions: []
          };
        }
        groups[module].permissions.push({
          id: permission.id,
          name: permission.name,
          description: `${permission.name} for ${module.replace(/_/g, ' ')}`,
          module: permission.module,
          action: permission.action
        });
        return groups;
      }, {});
      
      setPermissionGroups(grouped);
    } catch (err) {
      console.error("Error fetching permissions:", err);
      toast.error("Failed to load permissions");
    } finally {
      setLoadingPermissions(false);
    }
  };

  const fetchRole = async () => {
    try {
      setLoading(true);
      const response = await rolesAPI.getById(id);
      const roleData = response.data.role || response.data; // Handle both response structures
      
      // Extract permission IDs from the role's permissions
      const permissionIds = roleData.permissions ? roleData.permissions.map(p => p.id) : [];
      
      setFormData({
        name: roleData.name,
        description: roleData.description,
        type: roleData.type || "system",
        permissions: permissionIds,
      });
    } catch (err) {
      setError("Failed to fetch role details");
      console.error("Error fetching role:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      if (isEditing) {
        await rolesAPI.update(id, formData);
        toast.success("Role updated successfully");
      } else {
        await rolesAPI.create(formData);
        toast.success("Role created successfully");
      }
      navigate("/roles");
    } catch (error) {
      console.error("Error saving role:", error);
      toast.error("Failed to save role");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handlePermissionChange = (permissionId) => {
    setFormData((prev) => ({
      ...prev,
      permissions: prev.permissions.includes(permissionId)
        ? prev.permissions.filter((id) => id !== permissionId)
        : [...prev.permissions, permissionId],
    }));
  };

  const handleSelectAllPermissions = (groupKey) => {
    const group = permissionGroups[groupKey];
    if (!group) return;
    
    const groupPermissions = group.permissions.map((p) => p.id);
    const hasAllPermissions = groupPermissions.every((p) =>
      formData.permissions.includes(p)
    );

    setFormData((prev) => ({
      ...prev,
      permissions: hasAllPermissions
        ? prev.permissions.filter((p) => !groupPermissions.includes(p))
        : [...new Set([...prev.permissions, ...groupPermissions])],
    }));
  };

  if (loading && isEditing) {
    return (
      <div className="p-6 bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (loadingPermissions) {
    return (
      <div className="p-6 bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen flex items-center justify-center">
        <div className="text-center">
          <LoadingSpinner size="lg" />
          <p className="mt-4 text-gray-600">Loading permissions...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              {isEditing ? "Edit Role" : "Create New Role"}
            </h1>
            <p className="text-gray-600 mt-1">
              {isEditing ? "Update role information and permissions" : "Define a new role with specific permissions"}
            </p>
          </div>
          <Button
            variant="secondary"
            onClick={() => navigate("/roles")}
          >
            Back to Roles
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
          {/* Basic Information */}
          <div className="bg-white shadow-lg rounded-xl p-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
              <ShieldCheckIcon className="h-6 w-6 mr-2 text-primary-600" />
              Basic Information
            </h2>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <Tooltip content="Unique role name that identifies this role in the system. Use descriptive names like 'Warehouse Manager' or 'Department User'.">
                <div>
                  <Input
                    label="Role Name"
                    name="name"
                    type="text"
                    required
                    value={formData.name}
                    onChange={handleChange}
                    helperText="e.g., Warehouse Manager, Department User"
                  />
                </div>
              </Tooltip>

              <Tooltip content="Brief description of what this role is responsible for and who should be assigned to it.">
                <div>
                  <Input
                    label="Role Description"
                    name="description"
                    type="text"
                    value={formData.description}
                    onChange={handleChange}
                    helperText="Describe the role's purpose and responsibilities"
                  />
                </div>
              </Tooltip>
            </div>

            <div className="mt-6">
              <Tooltip content="Select the type of role. System users can only access admin side, Employee users can only access employee side, and Hybrid users can access both sides.">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Role Type
                  </label>
                  <select
                    name="type"
                    value={formData.type}
                    onChange={handleChange}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="system">System User (Admin Side Only)</option>
                    <option value="employee">Employee User (Employee Side Only)</option>
                    <option value="hybrid">Hybrid User (Both Sides)</option>
                  </select>
                  <p className="mt-1 text-sm text-gray-500">
                    System: Admin access only | Employee: Employee access only | Hybrid: Both admin and employee access
                  </p>
                </div>
              </Tooltip>
            </div>
          </div>

          {/* Permissions */}
          <div className="bg-white shadow-lg rounded-xl p-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
              <ShieldCheckIcon className="h-6 w-6 mr-2 text-primary-600" />
              Permissions
            </h2>
            <p className="text-gray-600 mb-6">
              Select the permissions that users with this role will have. Be careful with sensitive permissions.
            </p>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {Object.entries(permissionGroups).map(([groupKey, group]) => (
                <div key={groupKey} className="border border-gray-200 rounded-lg p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">{group.name}</h3>
                      <p className="text-sm text-gray-600">{group.description}</p>
                    </div>
                    <Tooltip content={`Select/deselect all ${group.name.toLowerCase()} permissions`}>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleSelectAllPermissions(groupKey)}
                      >
                        Select All
                      </Button>
                    </Tooltip>
                  </div>

                  <div className="space-y-3">
                    {group.permissions.map((permission) => (
                      <Tooltip key={permission.id} content={permission.description}>
                        <div className="flex items-center">
                          <Checkbox
                            id={permission.id}
                            checked={formData.permissions.includes(permission.id)}
                            onChange={() => handlePermissionChange(permission.id)}
                            className="mr-3"
                          />
                          <label
                            htmlFor={permission.id}
                            className="text-sm font-medium text-gray-700 cursor-pointer flex-1"
                          >
                            {permission.name}
                          </label>
                        </div>
                      </Tooltip>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end space-x-4">
            <Button
              variant="secondary"
              onClick={() => navigate("/roles")}
              type="button"
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              type="submit"
              loading={loading}
            >
              {isEditing ? "Update Role" : "Create Role"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RoleForm;
