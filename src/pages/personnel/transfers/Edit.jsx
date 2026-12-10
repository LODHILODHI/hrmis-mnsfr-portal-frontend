import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import {
  ArrowLeftIcon,
  UserIcon,
  BuildingOfficeIcon,
  CalendarIcon,
} from "@heroicons/react/24/outline";
import { transferAPI } from "../../../api/transfer";
import { employeeAPI } from "../../../api/employees";
import { departmentAPI } from "../../../api/department";
import { agencyAPI } from "../../../api/agency";
import { LoadingSpinner, Input, TextArea } from "../../../components/shared";

const TransferEdit = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [employees, setEmployees] = useState([]);
  const [agencies, setAgencies] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [formData, setFormData] = useState({
    employeeId: "",
    fromAgencyId: "",
    fromDepartmentId: "",
    toAgencyId: "",
    toDepartmentId: "",
    fromPosition: "",
    toPosition: "",
    transferDate: "",
    reason: "",
    effectiveDate: "",
    comments: "",
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    try {
      setInitialLoading(true);
      await Promise.all([fetchTransfer(), fetchEmployees(), fetchAgencies(), fetchDepartments()]);
    } catch (error) {
      console.error("Error fetching data:", error);
      toast.error("Failed to load transfer data");
    } finally {
      setInitialLoading(false);
    }
  };

  const fetchTransfer = async () => {
    try {
      const response = await transferAPI.getTransfer(id);
      const transfer = response.data.transfer;
      setFormData({
        employeeId: transfer.employeeId || "",
        fromAgencyId: transfer.fromDepartment?.agencyId || "",
        fromDepartmentId: transfer.fromDepartmentId || "",
        toAgencyId: transfer.toDepartment?.agencyId || "",
        toDepartmentId: transfer.toDepartmentId || "",
        fromPosition: transfer.fromPosition || "",
        toPosition: transfer.toPosition || "",
        transferDate: transfer.transferDate || "",
        reason: transfer.reason || "",
        effectiveDate: transfer.effectiveDate || "",
        comments: transfer.comments || "",
      });
    } catch (error) {
      console.error("Error fetching transfer:", error);
      toast.error("Failed to load transfer record");
    }
  };

  const fetchEmployees = async () => {
    try {
      const response = await employeeAPI.getAllEmployees({ limit: 1000 });
      setEmployees(response.data?.employees || []);
    } catch (error) {
      console.error("Error fetching employees:", error);
      toast.error("Failed to load employees");
    }
  };

  const fetchAgencies = async () => {
    try {
      const response = await agencyAPI.getAllAgencies({ limit: 1000 });
      setAgencies(response.data?.agencies || []);
    } catch (error) {
      console.error("Error fetching agencies:", error);
      toast.error("Failed to load agencies");
    }
  };

  const fetchDepartments = async () => {
    try {
      const response = await departmentAPI.getAllDepartments({ limit: 1000 });
      setDepartments(response.data?.departments || []);
    } catch (error) {
      console.error("Error fetching departments:", error);
      toast.error("Failed to load departments");
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }

    // Reset department selection when agency changes
    if (name === 'fromAgencyId') {
      setFormData(prev => ({
        ...prev,
        fromDepartmentId: "",
      }));
    } else if (name === 'toAgencyId') {
      setFormData(prev => ({
        ...prev,
        toDepartmentId: "",
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.employeeId) {
      newErrors.employeeId = "Employee is required";
    }
    if (!formData.fromAgencyId) {
      newErrors.fromAgencyId = "From agency is required";
    }
    if (!formData.fromDepartmentId) {
      newErrors.fromDepartmentId = "From department is required";
    }
    if (!formData.toAgencyId) {
      newErrors.toAgencyId = "To agency is required";
    }
    if (!formData.toDepartmentId) {
      newErrors.toDepartmentId = "To department is required";
    }
    if (!formData.fromPosition) {
      newErrors.fromPosition = "From position is required";
    }
    if (!formData.toPosition) {
      newErrors.toPosition = "To position is required";
    }
    if (!formData.transferDate) {
      newErrors.transferDate = "Transfer date is required";
    }
    if (!formData.effectiveDate) {
      newErrors.effectiveDate = "Effective date is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      toast.error("Please fix the errors below");
      return;
    }

    try {
      setLoading(true);
      await transferAPI.updateTransfer(id, formData);
      toast.success("Transfer record updated successfully");
      navigate(`/personnel/transfers/${id}`);
    } catch (error) {
      console.error("Error updating transfer:", error);
      if (error.response?.data?.message) {
        toast.error(error.response.data.message);
      } else {
        toast.error("Failed to update transfer record. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  if (initialLoading) {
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
          <div className="flex items-center mb-4">
            <button
              onClick={() => navigate(`/personnel/transfers/${id}`)}
              className="mr-4 p-2 text-gray-400 hover:text-gray-600"
            >
              <ArrowLeftIcon className="h-5 w-5" />
            </button>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Edit Transfer Record
              </h1>
              <p className="mt-2 text-gray-600">
                Update transfer record information
              </p>
            </div>
          </div>
        </div>

        {/* Form */}
        <div className="bg-white shadow rounded-lg">
          <form onSubmit={handleSubmit} className="p-6 space-y-6">
            {/* Employee Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Employee *
              </label>
              <div className="relative">
                <UserIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <select
                  name="employeeId"
                  value={formData.employeeId}
                  onChange={handleInputChange}
                  className={`block w-full pl-10 pr-3 py-2 border rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 ${
                    errors.employeeId ? "border-red-300" : "border-gray-300"
                  }`}
                >
                  <option value="">Select an employee</option>
                  {employees.map((employee) => (
                    <option key={employee.id} value={employee.id}>
                      {employee.firstName} {employee.lastName} - {employee.employeeId}
                    </option>
                  ))}
                </select>
              </div>
              {errors.employeeId && (
                <p className="mt-1 text-sm text-red-600">{errors.employeeId}</p>
              )}
            </div>

            {/* From Agency */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                From Agency *
              </label>
              <div className="relative">
                <BuildingOfficeIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <select
                  name="fromAgencyId"
                  value={formData.fromAgencyId}
                  onChange={handleInputChange}
                  className={`block w-full pl-10 pr-3 py-2 border rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 ${
                    errors.fromAgencyId ? "border-red-300" : "border-gray-300"
                  }`}
                >
                  <option value="">Select from agency</option>
                  {agencies.map((agency) => (
                    <option key={agency.id} value={agency.id}>
                      {agency.name}
                    </option>
                  ))}
                </select>
              </div>
              {errors.fromAgencyId && (
                <p className="mt-1 text-sm text-red-600">{errors.fromAgencyId}</p>
              )}
            </div>

            {/* From Department */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                From Department *
              </label>
              <div className="relative">
                <BuildingOfficeIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <select
                  name="fromDepartmentId"
                  value={formData.fromDepartmentId}
                  onChange={handleInputChange}
                  disabled={!formData.fromAgencyId}
                  className={`block w-full pl-10 pr-3 py-2 border rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 ${
                    errors.fromDepartmentId ? "border-red-300" : "border-gray-300"
                  } ${!formData.fromAgencyId ? "bg-gray-100" : ""}`}
                >
                  <option value="">Select from department</option>
                  {departments
                    .filter(dept => dept.agencyId == formData.fromAgencyId)
                    .map((department) => (
                      <option key={department.id} value={department.id}>
                        {department.name}
                      </option>
                    ))}
                </select>
              </div>
              {errors.fromDepartmentId && (
                <p className="mt-1 text-sm text-red-600">{errors.fromDepartmentId}</p>
              )}
            </div>

            {/* To Agency */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                To Agency *
              </label>
              <div className="relative">
                <BuildingOfficeIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <select
                  name="toAgencyId"
                  value={formData.toAgencyId}
                  onChange={handleInputChange}
                  className={`block w-full pl-10 pr-3 py-2 border rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 ${
                    errors.toAgencyId ? "border-red-300" : "border-gray-300"
                  }`}
                >
                  <option value="">Select to agency</option>
                  {agencies.map((agency) => (
                    <option key={agency.id} value={agency.id}>
                      {agency.name}
                    </option>
                  ))}
                </select>
              </div>
              {errors.toAgencyId && (
                <p className="mt-1 text-sm text-red-600">{errors.toAgencyId}</p>
              )}
            </div>

            {/* To Department */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                To Department *
              </label>
              <div className="relative">
                <BuildingOfficeIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <select
                  name="toDepartmentId"
                  value={formData.toDepartmentId}
                  onChange={handleInputChange}
                  disabled={!formData.toAgencyId}
                  className={`block w-full pl-10 pr-3 py-2 border rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 ${
                    errors.toDepartmentId ? "border-red-300" : "border-gray-300"
                  } ${!formData.toAgencyId ? "bg-gray-100" : ""}`}
                >
                  <option value="">Select to department</option>
                  {departments
                    .filter(dept => dept.agencyId == formData.toAgencyId)
                    .map((department) => (
                      <option key={department.id} value={department.id}>
                        {department.name}
                      </option>
                    ))}
                </select>
              </div>
              {errors.toDepartmentId && (
                <p className="mt-1 text-sm text-red-600">{errors.toDepartmentId}</p>
              )}
            </div>

            {/* From Position */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                From Position *
              </label>
              <Input
                type="text"
                name="fromPosition"
                value={formData.fromPosition}
                onChange={handleInputChange}
                className={`block w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 ${
                  errors.fromPosition ? "border-red-300" : "border-gray-300"
                }`}
                placeholder="Enter current position"
              />
              {errors.fromPosition && (
                <p className="mt-1 text-sm text-red-600">{errors.fromPosition}</p>
              )}
            </div>

            {/* To Position */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                To Position *
              </label>
              <Input
                type="text"
                name="toPosition"
                value={formData.toPosition}
                onChange={handleInputChange}
                className={`block w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 ${
                  errors.toPosition ? "border-red-300" : "border-gray-300"
                }`}
                placeholder="Enter new position"
              />
              {errors.toPosition && (
                <p className="mt-1 text-sm text-red-600">{errors.toPosition}</p>
              )}
            </div>

            {/* Transfer Date */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Transfer Date *
              </label>
              <div className="relative">
                <CalendarIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <Input
                  type="date"
                  name="transferDate"
                  value={formData.transferDate}
                  onChange={handleInputChange}
                  className={`block w-full pl-10 pr-3 py-2 border rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 ${
                    errors.transferDate ? "border-red-300" : "border-gray-300"
                  }`}
                />
              </div>
              {errors.transferDate && (
                <p className="mt-1 text-sm text-red-600">{errors.transferDate}</p>
              )}
            </div>

            {/* Effective Date */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Effective Date *
              </label>
              <div className="relative">
                <CalendarIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <Input
                  type="date"
                  name="effectiveDate"
                  value={formData.effectiveDate}
                  onChange={handleInputChange}
                  className={`block w-full pl-10 pr-3 py-2 border rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 ${
                    errors.effectiveDate ? "border-red-300" : "border-gray-300"
                  }`}
                />
              </div>
              {errors.effectiveDate && (
                <p className="mt-1 text-sm text-red-600">{errors.effectiveDate}</p>
              )}
            </div>

            {/* Reason */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Reason
              </label>
              <TextArea
                name="reason"
                value={formData.reason}
                onChange={handleInputChange}
                rows={4}
                className="block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Enter reason for transfer"
              />
            </div>

            {/* Comments */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Comments
              </label>
              <TextArea
                name="comments"
                value={formData.comments}
                onChange={handleInputChange}
                rows={4}
                className="block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Additional comments"
              />
            </div>

            {/* Form Actions */}
            <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200">
              <button
                type="button"
                onClick={() => navigate(`/personnel/transfers/${id}`)}
                className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
              >
                {loading ? (
                  <div className="flex items-center">
                    <LoadingSpinner size="sm" />
                    <span className="ml-2">Updating...</span>
                  </div>
                ) : (
                  "Update Transfer Record"
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default TransferEdit;
