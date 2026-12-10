import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { jobInventoryAPI } from "../../../api";
import { getDepartmentsForDropdown, getDepartmentsByAgency } from "../../../api/departments";
import { agencyAPI } from "../../../api/agency";
import {
  Button,
  Input,
  Select,
  TextArea,
  RichTextEditor,
  Alert,
} from "../../../components/shared";
import { ArrowLeftIcon } from "@heroicons/react/24/outline";
import { toast } from "react-hot-toast";

const JobInventoryCreate = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    jobTitle: "",
    agencyId: "",
    departmentId: "",
    requirements: "",
    vacancies: 1,
    status: "draft",
    description: "",
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [departments, setDepartments] = useState([]);
  const [agencies, setAgencies] = useState([]);

  const validateForm = () => {
    const newErrors = {};

    if (!formData.jobTitle.trim()) {
      newErrors.jobTitle = "Job title is required";
    }

    if (!formData.agencyId) {
      newErrors.agencyId = "Agency is required";
    }

    if (!formData.departmentId) {
      newErrors.departmentId = "Department is required";
    }

    if (!formData.requirements.trim()) {
      newErrors.requirements = "Requirements are required";
    }

    if (formData.vacancies < 1) {
      newErrors.vacancies = "At least 1 vacancy is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setLoading(true);
    try {
      await jobInventoryAPI.create(formData);
      toast.success("Job inventory created successfully!");
      navigate("/job-inventory");
    } catch (err) {
      const errorMessage =
        err.response?.data?.message || "Failed to create job inventory";
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));

    // Clear error when user starts typing
    if (errors[field]) {
      setErrors((prev) => ({
        ...prev,
        [field]: "",
      }));
    }

    // If agency is changed, reset department and fetch new departments
    if (field === "agencyId") {
      setFormData((prev) => ({
        ...prev,
        departmentId: "", // Reset department selection
      }));
      fetchDepartmentsByAgency(value);
    }
  };

  const fetchDepartmentsByAgency = async (agencyId) => {
    if (!agencyId) {
      setDepartments([]);
      return;
    }
    
    try {
      const response = await getDepartmentsByAgency(agencyId);
      setDepartments(response.data.data.departments || []);
    } catch (err) {
      console.error("Error fetching departments by agency:", err);
      setDepartments([]);
    }
  };

  const handleCancel = () => {
    navigate("/job-inventory");
  };

  // Fetch agencies for dropdown
  useEffect(() => {
    const fetchAgencies = async () => {
      try {
        const response = await agencyAPI.getAllAgencies();
        setAgencies(response.data.agencies || []);
      } catch (err) {
        console.error("Error fetching agencies:", err);
      }
    };
    fetchAgencies();
  }, []);

  const statusOptions = [
    { value: "draft", label: "Draft" },
    { value: "active", label: "Active" },
    { value: "inactive", label: "Inactive" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-4">
        <Button
          variant="outline"
          size="sm"
          onClick={handleCancel}
          className="flex items-center"
        >
          <ArrowLeftIcon className="h-4 w-4 mr-2" />
          Back to List
        </Button>
        <h1 className="text-2xl font-bold text-gray-900">
          Create Job Inventory
        </h1>
      </div>

      {error && (
        <Alert color="red" onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-medium text-gray-900">
            Job Inventory Details
          </h2>
        </div>
        <div className="p-6">
          <form onSubmit={handleSubmit} className="space-y-6 flex flex-col gap-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <Input
                  label="Job Title"
                  value={formData.jobTitle}
                  onChange={(e) => handleChange("jobTitle", e.target.value)}
                  error={errors.jobTitle}
                  required
                />
              </div>

              <div>
                <Select
                  label="Agency"
                  value={formData.agencyId}
                  onChange={(value) => handleChange("agencyId", value)}
                  error={errors.agencyId}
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

              <div>
                <Select
                  label="Department"
                  value={formData.departmentId}
                  onChange={(value) => handleChange("departmentId", value)}
                  error={errors.departmentId}
                  required
                  disabled={!formData.agencyId}
                >
                  <option value="">
                    {formData.agencyId ? "Select Department" : "Select Agency First"}
                  </option>
                  {departments.map((dept) => (
                    <option key={dept.id} value={dept.id}>
                      {dept.name}
                    </option>
                  ))}
                </Select>
              </div>

              <div>
                <Input
                  label="Number of Vacancies"
                  type="number"
                  min="1"
                  value={formData.vacancies}
                  onChange={(e) =>
                    handleChange("vacancies", parseInt(e.target.value))
                  }
                  error={errors.vacancies}
                  required
                />
              </div>

              <div>
                <Select
                  label="Status"
                  value={formData.status}
                  onChange={(value) => handleChange("status", value)}
                  error={errors.status}
                  required
                >
                  <option value="">Select Status</option>
                  {statusOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </Select>
              </div>
            </div>

            <div>
              <RichTextEditor
                label="Job Description"
                value={formData.description}
                onChange={(value) => handleChange("description", value)}
                placeholder="Enter detailed job description..."
                height="150px"
              />
            </div>

            <div>
              <RichTextEditor
                label="Requirements"
                value={formData.requirements}
                onChange={(value) => handleChange("requirements", value)}
                placeholder="Enter job requirements, qualifications, and experience needed..."
                error={errors.requirements}
                required
                height="200px"
              />
            </div>

            <div className="flex justify-end space-x-3 pt-6 border-t">
              <Button
                type="button"
                variant="outline"
                onClick={handleCancel}
                disabled={loading}
              >
                Cancel
              </Button>
              <Button type="submit" loading={loading}>
                Create Job Inventory
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default JobInventoryCreate;
