import React, { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { toast } from "react-hot-toast";
import {
  ArrowLeftIcon,
  UserIcon,
  BuildingOfficeIcon,
  CalendarIcon,
  PhoneIcon,
  EnvelopeIcon,
  MapPinIcon,
  CurrencyDollarIcon,
} from "@heroicons/react/24/outline";
import { employeeAPI } from "../../../api/employees";
import { departmentAPI } from "../../../api/departments";
import { agencyAPI } from "../../../api/agencies";
import rolesAPI from "../../../api/roles";
import { LoadingSpinner, Input, TextArea } from "../../../components/shared";

const EmployeeForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const isEditMode = Boolean(id);

  const [loading, setLoading] = useState(false);
  const [departmentsLoading, setDepartmentsLoading] = useState(false);
  const [agenciesLoading, setAgenciesLoading] = useState(false);
  const [rolesLoading, setRolesLoading] = useState(false);
  const [departments, setDepartments] = useState([]);
  const [agencies, setAgencies] = useState([]);
  const [roles, setRoles] = useState([]);
  const [nextEmployeeId, setNextEmployeeId] = useState("");
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    middleName: "",
    email: "",
    phone: "",
    address: "",
    date_of_birth: "",
    gender: "",
    employee_id: "",
    nationalId: "",
    position: "",
    department_id: "",
    salary: "",
    employmentType: "",
    status: "active",
    hireDate: "",
    agency_id: "",
    roleId: "",
  });

  useEffect(() => {
    fetchAgencies();
    fetchRoles();
    if (isEditMode) {
      fetchEmployee();
    } else {
      fetchNextEmployeeId();
    }
  }, [id]);

  // Fetch departments when agency changes
  useEffect(() => {
    if (formData.agency_id) {
      fetchDepartmentsByAgency(formData.agency_id);
    } else {
      setDepartments([]);
    }
  }, [formData.agency_id]);

  const fetchDepartmentsByAgency = async (agencyId) => {
    try {
      setDepartmentsLoading(true);
      const response = await departmentAPI.getDepartmentsByAgency(agencyId);
      setDepartments(
        response.data?.data?.departments || response.data?.departments || []
      );
    } catch (error) {
      console.error("Error fetching departments by agency:", error);
      toast.error(
        "Failed to load departments for this agency. Please try again."
      );
      setDepartments([]);
    } finally {
      setDepartmentsLoading(false);
    }
  };

  const fetchAgencies = async () => {
    try {
      setAgenciesLoading(true);
      const response = await agencyAPI.getAllAgencies();
      setAgencies(
        response.data?.data?.agencies || response.data?.agencies || []
      );
    } catch (error) {
      console.error("Error fetching agencies:", error);
      toast.error("Failed to load agencies. Please try again.");
      setAgencies([]);
    } finally {
      setAgenciesLoading(false);
    }
  };

  const fetchRoles = async () => {
    try {
      setRolesLoading(true);
      const response = await rolesAPI.getAll();
      setRoles(response.data?.roles || []);
    } catch (error) {
      console.error("Error fetching roles:", error);
      toast.error("Failed to load roles. Please try again.");
      setRoles([]);
    } finally {
      setRolesLoading(false);
    }
  };

  const fetchNextEmployeeId = async () => {
    try {
      const response = await employeeAPI.getNextEmployeeId();
      setNextEmployeeId(response.data?.nextEmployeeId || "");
    } catch (error) {
      console.error("Error fetching next employee ID:", error);
      // Don't show error toast for this, it's not critical
    }
  };


  const fetchEmployee = async () => {
    try {
      setLoading(true);
      const response = await employeeAPI.getEmployee(id);
      const employee = response.data?.employee || response.data;

      if (!employee) {
        toast.error("Employee not found");
        navigate("/personnel/employees");
        return;
      }

      const employeeData = {
        firstName: employee.firstName || "",
        lastName: employee.lastName || "",
        middleName: employee.middleName || "",
        email: employee.email || "",
        phone: employee.phone || "",
        address: employee.address || "",
        date_of_birth: employee.dateOfBirth
          ? employee.dateOfBirth.split("T")[0]
          : "",
        gender: employee.gender || "",
        employee_id: employee.employeeId || "",
        nationalId: employee.nationalId || "",
        position: employee.position || "",
        department_id: employee.departmentId || "",
        salary: employee.salary ? employee.salary.toString() : "",
        employmentType: employee.employmentType || "",
        status: employee.employmentStatus || "active",
        hireDate: employee.hireDate ? employee.hireDate.split("T")[0] : "",
        agency_id: "", // Will be set after fetching department
        roleId: employee.user?.roleId || "",
      };

      setFormData(employeeData);

      // If employee has a department, get the agency from the department response
      if (employeeData.department_id && employee.department && employee.department.agencyId) {
        // Set the agency from the department response
        setFormData((prev) => ({
          ...prev,
          agency_id: employee.department.agencyId,
        }));
        
        // Fetch departments for this agency
        await fetchDepartmentsByAgency(employee.department.agencyId);
      }
    } catch (error) {
      console.error("Error fetching employee:", error);
      if (error.response?.status === 404) {
        toast.error("Employee not found");
      } else {
        toast.error("Failed to fetch employee details. Please try again.");
      }
      navigate("/personnel/employees");
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => {
      const newFormData = {
        ...prev,
        [name]: value,
      };

      // Clear department selection when agency changes
      if (name === "agency_id") {
        newFormData.department_id = "";
        // Fetch departments for the new agency
        if (value) {
          fetchDepartmentsByAgency(value);
        } else {
          setDepartments([]);
        }
      }

      return newFormData;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Basic validation
    if (!formData.firstName.trim() || !formData.lastName.trim()) {
      toast.error("First name and last name are required");
      return;
    }

    if (!formData.email.trim()) {
      toast.error("Email is required");
      return;
    }

    // Validate agency-department relationship
    if (formData.department_id && !formData.agency_id) {
      toast.error("Please select an agency first");
      return;
    }

    try {
      setLoading(true);

      const submitData = {
        firstName: formData.firstName,
        lastName: formData.lastName,
        middleName: formData.middleName || null,
        email: formData.email,
        phone: formData.phone || null,
        address: formData.address || null,
        dateOfBirth: formData.date_of_birth
          ? `${formData.date_of_birth}T00:00:00`
          : null,
        gender: formData.gender || null,
        // Only include employeeId for edit mode, let backend auto-generate for new employees
        ...(isEditMode && formData.employee_id && { employeeId: formData.employee_id }),
        nationalId: formData.nationalId || null,
        position: formData.position || null,
        departmentId: formData.department_id || null,
        salary: formData.salary || null,
        employmentType: formData.employmentType || null,
        employmentStatus: formData.status,
        hireDate: formData.hireDate ? `${formData.hireDate}T00:00:00` : null,
        roleId: formData.roleId || null,
      };

      if (isEditMode) {
        await employeeAPI.updateEmployee(id, submitData);
        toast.success("Employee updated successfully");
      } else {
        await employeeAPI.createEmployee(submitData);
        toast.success("Employee created successfully");
      }

      navigate("/personnel/employees");
    } catch (error) {
      console.error("Error saving employee:", error);
      const message = isEditMode
        ? "Failed to update employee"
        : "Failed to create employee";

      if (error.response?.data?.message) {
        toast.error(error.response.data.message);
      } else if (error.response?.status === 409) {
        toast.error(
          "An employee with this email or employee ID already exists"
        );
      } else {
        toast.error(message);
      }
    } finally {
      setLoading(false);
    }
  };

  if (loading && isEditMode) {
    return (
      <div className="flex justify-center items-center py-12">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center">
            <Link
              to="/personnel/employees"
              className="mr-4 p-2 text-gray-400 hover:text-gray-600"
            >
              <ArrowLeftIcon className="h-5 w-5" />
            </Link>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                {isEditMode ? "Edit Employee" : "Add New Employee"}
              </h1>
              <p className="mt-2 text-gray-600">
                {isEditMode
                  ? "Update basic employee information"
                  : "Create a new employee record with essential information"}
              </p>
            </div>
          </div>
        </div>

        {/* Form */}
        <div className="bg-white shadow rounded-lg">
          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Personal Information */}
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900 flex items-center">
                <UserIcon className="h-5 w-5 mr-2" />
                Personal Information
              </h3>
            </div>
            <div className="px-6 py-4">
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <Input
                  label="First Name"
                  name="firstName"
                  type="text"
                  value={formData.firstName}
                  onChange={handleInputChange}
                  required
                />
                <Input
                  label="Last Name"
                  name="lastName"
                  type="text"
                  value={formData.lastName}
                  onChange={handleInputChange}
                  required
                />
                <Input
                  label="Middle Name"
                  name="middleName"
                  type="text"
                  value={formData.middleName}
                  onChange={handleInputChange}
                />
                <Input
                  label="Email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  required
                />
                <Input
                  label="Phone"
                  name="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={handleInputChange}
                />
                <Input
                  label="Date of Birth"
                  name="date_of_birth"
                  type="date"
                  value={formData.date_of_birth}
                  onChange={handleInputChange}
                />
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Gender
                  </label>
                  <select
                    name="gender"
                    value={formData.gender}
                    onChange={handleInputChange}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="">Select Gender</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <TextArea
                    label="Address"
                    name="address"
                    value={formData.address}
                    onChange={handleInputChange}
                    rows={3}
                  />
                </div>
              </div>
            </div>

            {/* Work Information */}
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900 flex items-center">
                <BuildingOfficeIcon className="h-5 w-5 mr-2" />
                Work Information
              </h3>
            </div>
            <div className="px-6 py-4">
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div>
                  {isEditMode ? (
                    <Input
                      label="Employee ID"
                      name="employee_id"
                      type="text"
                      value={formData.employee_id}
                      onChange={handleInputChange}
                      helperText="Employee ID can be updated in edit mode"
                    />
                  ) : (
                    <>
                      <label className="block text-sm font-medium text-gray-700">
                        Employee ID
                      </label>
                      <div className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 bg-gray-100 text-gray-600">
                        {nextEmployeeId || "Auto-generated (e.g., EMP0001, EMP0002...)"}
                      </div>
                      <p className="mt-1 text-sm text-gray-500">
                        Employee ID will be automatically generated when the employee is created
                      </p>
                    </>
                  )}
                </div>
                <Input
                  label="National ID"
                  name="nationalId"
                  type="text"
                  value={formData.nationalId}
                  onChange={handleInputChange}
                  placeholder="Enter national identification number"
                />
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Agency
                  </label>
                  <select
                    name="agency_id"
                    value={formData.agency_id}
                    onChange={handleInputChange}
                    disabled={agenciesLoading}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100"
                  >
                    <option value="">Select Agency</option>
                    {agenciesLoading ? (
                      <option value="" disabled>
                        Loading agencies...
                      </option>
                    ) : agencies.length === 0 ? (
                      <option value="" disabled>
                        No agencies available
                      </option>
                    ) : (
                      agencies.map((agency) => (
                        <option key={agency.id} value={agency.id}>
                          {agency.name}
                        </option>
                      ))
                    )}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Department
                  </label>
                  <select
                    name="department_id"
                    value={formData.department_id}
                    onChange={handleInputChange}
                    disabled={departmentsLoading}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100"
                  >
                    <option value="">Select Department</option>
                    {departmentsLoading ? (
                      <option value="" disabled>
                        Loading departments...
                      </option>
                    ) : departments.length === 0 ? (
                      <option value="" disabled>
                        No departments available
                      </option>
                    ) : (
                      departments.map((department) => (
                        <option key={department.id} value={department.id}>
                          {department.name}
                        </option>
                      ))
                    )}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Status
                  </label>
                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleInputChange}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                    <option value="terminated">Terminated</option>
                    <option value="on_leave">On Leave</option>
                    <option value="retired">Retired</option>
                    <option value="suspended">Suspended</option>
                  </select>
                </div>
                <Input
                  label="Date of Appointment"
                  name="hireDate"
                  type="date"
                  value={formData.hireDate}
                  onChange={handleInputChange}
                />
                <Input
                  label="Position"
                  name="position"
                  type="text"
                  value={formData.position}
                  onChange={handleInputChange}
                  placeholder="e.g., Administrative Officer"
                />
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Employment Type
                  </label>
                  <select
                    name="employmentType"
                    value={formData.employmentType}
                    onChange={handleInputChange}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="">Select Employment Type</option>
                    <option value="full-time">Full Time</option>
                    <option value="part-time">Part Time</option>
                    <option value="contract">Contract</option>
                    <option value="temporary">Temporary</option>
                    <option value="intern">Intern</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Salary (GYD)
                  </label>
                  <Input
                    type="number"
                    name="salary"
                    value={formData.salary}
                    onChange={handleInputChange}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="e.g., 50000"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    System Role
                  </label>
                  <select
                    name="roleId"
                    value={formData.roleId}
                    onChange={handleInputChange}
                    disabled={rolesLoading}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100"
                  >
                    <option value="">Select System Role</option>
                    {rolesLoading ? (
                      <option value="" disabled>
                        Loading roles...
                      </option>
                    ) : roles.length === 0 ? (
                      <option value="" disabled>
                        No roles available
                      </option>
                    ) : (
                      roles.map((role) => (
                        <option key={role.id} value={role.id}>
                          {role.name} ({role.type})
                        </option>
                      ))
                    )}
                  </select>
                  <p className="mt-1 text-sm text-gray-500">
                    This determines what system permissions the employee will have
                  </p>
                </div>
              </div>
            </div>

            {/* Form Actions */}
            <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 rounded-b-lg">
              <div className="flex justify-end space-x-3">
                <Link
                  to="/personnel/employees"
                  className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  Cancel
                </Link>
                <button
                  type="submit"
                  disabled={
                    loading ||
                    departmentsLoading ||
                    agenciesLoading ||
                    rolesLoading
                  }
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <LoadingSpinner size="sm" />
                  ) : isEditMode ? (
                    "Update Employee"
                  ) : (
                    "Create Employee"
                  )}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default EmployeeForm;
