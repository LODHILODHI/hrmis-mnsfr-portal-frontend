import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import {
  ArrowLeftIcon,
  UserIcon,
  AcademicCapIcon,
  CalendarIcon,
  CurrencyDollarIcon,
  DocumentTextIcon,
} from "@heroicons/react/24/outline";
import { promotionAPI } from "../../../api/promotion";
import { employeeAPI } from "../../../api/employees";
import { gradeAPI } from "../../../api/grade";
import { LoadingSpinner, Input, TextArea } from "../../../components/shared";

const PromotionCreate = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [employees, setEmployees] = useState([]);
  const [grades, setGrades] = useState([]);
  const [formData, setFormData] = useState({
    employeeId: "",
    fromGradeId: "",
    toGradeId: "",
    fromPosition: "",
    toPosition: "",
    promotionDate: "",
    reason: "",
    effectiveDate: "",
    salaryIncrease: "",
    comments: "",
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      await Promise.all([fetchEmployees(), fetchGrades()]);
    } catch (error) {
      console.error("Error fetching data:", error);
      toast.error("Failed to load data");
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

  const fetchGrades = async () => {
    try {
      const response = await gradeAPI.getAllGrades({ limit: 1000 });
      setGrades(response.data?.grades || []);
    } catch (error) {
      console.error("Error fetching grades:", error);
      toast.error("Failed to load grades");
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
    if (!formData.fromGradeId) {
      newErrors.fromGradeId = "From grade is required";
    }
    if (!formData.toGradeId) {
      newErrors.toGradeId = "To grade is required";
    }
    if (!formData.fromPosition) {
      newErrors.fromPosition = "From position is required";
    }
    if (!formData.toPosition) {
      newErrors.toPosition = "To position is required";
    }
    if (!formData.promotionDate) {
      newErrors.promotionDate = "Promotion date is required";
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
      await promotionAPI.createPromotion(formData);
      toast.success("Promotion record created successfully");
      navigate("/personnel/promotions");
    } catch (error) {
      console.error("Error creating promotion:", error);
      if (error.response?.data?.message) {
        toast.error(error.response.data.message);
      } else {
        toast.error("Failed to create promotion record. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center mb-4">
            <button
              onClick={() => navigate("/personnel/promotions")}
              className="mr-4 p-2 text-gray-400 hover:text-gray-600"
            >
              <ArrowLeftIcon className="h-5 w-5" />
            </button>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Create Promotion Record
              </h1>
              <p className="mt-2 text-gray-600">
                Add a new promotion record for an employee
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

            {/* From Grade */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                From Grade *
              </label>
              <div className="relative">
                <AcademicCapIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <select
                  name="fromGradeId"
                  value={formData.fromGradeId}
                  onChange={handleInputChange}
                  className={`block w-full pl-10 pr-3 py-2 border rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 ${
                    errors.fromGradeId ? "border-red-300" : "border-gray-300"
                  }`}
                >
                  <option value="">Select from grade</option>
                  {grades.map((grade) => (
                    <option key={grade.id} value={grade.id}>
                      {grade.name} (Level {grade.level})
                    </option>
                  ))}
                </select>
              </div>
              {errors.fromGradeId && (
                <p className="mt-1 text-sm text-red-600">{errors.fromGradeId}</p>
              )}
            </div>

            {/* To Grade */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                To Grade *
              </label>
              <div className="relative">
                <AcademicCapIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <select
                  name="toGradeId"
                  value={formData.toGradeId}
                  onChange={handleInputChange}
                  className={`block w-full pl-10 pr-3 py-2 border rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 ${
                    errors.toGradeId ? "border-red-300" : "border-gray-300"
                  }`}
                >
                  <option value="">Select to grade</option>
                  {grades.map((grade) => (
                    <option key={grade.id} value={grade.id}>
                      {grade.name} (Level {grade.level})
                    </option>
                  ))}
                </select>
              </div>
              {errors.toGradeId && (
                <p className="mt-1 text-sm text-red-600">{errors.toGradeId}</p>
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

            {/* Promotion Date */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Promotion Date *
              </label>
              <div className="relative">
                <CalendarIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <Input
                  type="date"
                  name="promotionDate"
                  value={formData.promotionDate}
                  onChange={handleInputChange}
                  className={`block w-full pl-10 pr-3 py-2 border rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 ${
                    errors.promotionDate ? "border-red-300" : "border-gray-300"
                  }`}
                />
              </div>
              {errors.promotionDate && (
                <p className="mt-1 text-sm text-red-600">{errors.promotionDate}</p>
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

            {/* Salary Increase */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Salary Increase
              </label>
              <div className="relative">
                <CurrencyDollarIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <Input
                  type="number"
                  name="salaryIncrease"
                  value={formData.salaryIncrease}
                  onChange={handleInputChange}
                  min="0"
                  step="0.01"
                  className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Enter salary increase amount"
                />
              </div>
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
                placeholder="Enter reason for promotion"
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
                onClick={() => navigate("/personnel/promotions")}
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
                    <span className="ml-2">Creating...</span>
                  </div>
                ) : (
                  "Create Promotion Record"
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default PromotionCreate;
