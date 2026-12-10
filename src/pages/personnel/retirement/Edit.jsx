import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import {
  ArrowLeftIcon,
  UserIcon,
  CalendarIcon,
  DocumentTextIcon,
  ExclamationTriangleIcon,
} from "@heroicons/react/24/outline";
import { retirementAPI } from "../../../api/retirement";
import { employeeAPI } from "../../../api/employees";
import { LoadingSpinner, Input, TextArea } from "../../../components/shared";

const RetirementEdit = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [employees, setEmployees] = useState([]);
  const [formData, setFormData] = useState({
    employeeId: "",
    retirementType: "voluntary",
    retirementDate: "",
    reason: "",
    lastWorkingDate: "",
    noticePeriod: "",
    comments: "",
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    try {
      setInitialLoading(true);
      await Promise.all([fetchRetirement(), fetchEmployees()]);
    } catch (error) {
      console.error("Error fetching data:", error);
      toast.error("Failed to load retirement data");
    } finally {
      setInitialLoading(false);
    }
  };

  const fetchRetirement = async () => {
    try {
      const response = await retirementAPI.getRetirement(id);
      const retirement = response.data.retirement;
      setFormData({
        employeeId: retirement.employeeId || "",
        retirementType: retirement.retirementType || "voluntary",
        retirementDate: retirement.retirementDate || "",
        reason: retirement.reason || "",
        lastWorkingDate: retirement.lastWorkingDate || "",
        noticePeriod: retirement.noticePeriod || "",
        comments: retirement.comments || "",
      });
    } catch (error) {
      console.error("Error fetching retirement:", error);
      toast.error("Failed to load retirement record");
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
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.employeeId) {
      newErrors.employeeId = "Employee is required";
    }
    if (!formData.retirementDate) {
      newErrors.retirementDate = "Retirement date is required";
    }
    if (!formData.retirementType) {
      newErrors.retirementType = "Retirement type is required";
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
      await retirementAPI.updateRetirement(id, formData);
      toast.success("Retirement record updated successfully");
      navigate(`/personnel/retirement/${id}`);
    } catch (error) {
      console.error("Error updating retirement:", error);
      if (error.response?.data?.message) {
        toast.error(error.response.data.message);
      } else {
        toast.error("Failed to update retirement record. Please try again.");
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
              onClick={() => navigate(`/personnel/retirement/${id}`)}
              className="mr-4 p-2 text-gray-400 hover:text-gray-600"
            >
              <ArrowLeftIcon className="h-5 w-5" />
            </button>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Edit Retirement Record
              </h1>
              <p className="mt-2 text-gray-600">
                Update retirement record information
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

            {/* Retirement Type */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Retirement Type *
              </label>
              <select
                name="retirementType"
                value={formData.retirementType}
                onChange={handleInputChange}
                className={`block w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 ${
                  errors.retirementType ? "border-red-300" : "border-gray-300"
                }`}
              >
                <option value="voluntary">Voluntary</option>
                <option value="mandatory">Mandatory</option>
                <option value="medical">Medical</option>
                <option value="disciplinary">Disciplinary</option>
              </select>
              {errors.retirementType && (
                <p className="mt-1 text-sm text-red-600">{errors.retirementType}</p>
              )}
            </div>

            {/* Retirement Date */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Retirement Date *
              </label>
              <div className="relative">
                <CalendarIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <Input
                  type="date"
                  name="retirementDate"
                  value={formData.retirementDate}
                  onChange={handleInputChange}
                  className={`block w-full pl-10 pr-3 py-2 border rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 ${
                    errors.retirementDate ? "border-red-300" : "border-gray-300"
                  }`}
                />
              </div>
              {errors.retirementDate && (
                <p className="mt-1 text-sm text-red-600">{errors.retirementDate}</p>
              )}
            </div>

            {/* Last Working Date */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Last Working Date
              </label>
              <div className="relative">
                <CalendarIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <Input
                  type="date"
                  name="lastWorkingDate"
                  value={formData.lastWorkingDate}
                  onChange={handleInputChange}
                  className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>

            {/* Notice Period */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Notice Period (Days)
              </label>
              <Input
                type="number"
                name="noticePeriod"
                value={formData.noticePeriod}
                onChange={handleInputChange}
                min="0"
                className="block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Enter notice period in days"
              />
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
                placeholder="Enter reason for retirement"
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
                onClick={() => navigate(`/personnel/retirement/${id}`)}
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
                  "Update Retirement Record"
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default RetirementEdit;
