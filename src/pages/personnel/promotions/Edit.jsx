import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import {
  ArrowLeftIcon,
  UserIcon,
  AcademicCapIcon,
  CalendarIcon,
  CurrencyDollarIcon,
} from "@heroicons/react/24/outline";
import { promotionAPI } from "../../../api/promotion";
import { employeeAPI } from "../../../api/employees";
import { gradeAPI } from "../../../api/grade";
import { LoadingSpinner, Input, TextArea } from "../../../components/shared";

const PromotionEdit = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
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
  }, [id]);

  const fetchData = async () => {
    try {
      setInitialLoading(true);
      await Promise.all([fetchPromotion(), fetchEmployees(), fetchGrades()]);
    } catch (error) {
      console.error("Error fetching data:", error);
      toast.error("Failed to load promotion data");
    } finally {
      setInitialLoading(false);
    }
  };

  const fetchPromotion = async () => {
    try {
      const response = await promotionAPI.getPromotion(id);
      const promotion = response.data.promotion;
      setFormData({
        employeeId: promotion.employeeId || "",
        fromGradeId: promotion.fromGradeId || "",
        toGradeId: promotion.toGradeId || "",
        fromPosition: promotion.fromPosition || "",
        toPosition: promotion.toPosition || "",
        promotionDate: promotion.promotionDate || "",
        reason: promotion.reason || "",
        effectiveDate: promotion.effectiveDate || "",
        salaryIncrease: promotion.salaryIncrease || "",
        comments: promotion.comments || "",
      });
    } catch (error) {
      console.error("Error fetching promotion:", error);
      toast.error("Failed to load promotion record");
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
      await promotionAPI.updatePromotion(id, formData);
      toast.success("Promotion record updated successfully");
      navigate(`/personnel/promotions/${id}`);
    } catch (error) {
      console.error("Error updating promotion:", error);
      if (error.response?.data?.message) {
        toast.error(error.response.data.message);
      } else {
        toast.error("Failed to update promotion record. Please try again.");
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
              onClick={() => navigate(`/personnel/promotions/${id}`)}
              className="mr-4 p-2 text-gray-400 hover:text-gray-600"
            >
              <ArrowLeftIcon className="h-5 w-5" />
            </button>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Edit Promotion Record
              </h1>
              <p className="mt-2 text-gray-600">
                Update promotion record information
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
                onClick={() => navigate(`/personnel/promotions/${id}`)}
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
                  "Update Promotion Record"
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default PromotionEdit;
