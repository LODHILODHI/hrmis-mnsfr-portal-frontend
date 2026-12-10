import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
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

const JobInventoryEdit = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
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
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState(null);
  const [departments, setDepartments] = useState([]);
  const [agencies, setAgencies] = useState([]);

  useEffect(() => {
    fetchJobInventory();
    fetchAgencies();
  }, [id]);

  const fetchJobInventory = async () => {
    try {
      setFetching(true);
      const response = await jobInventoryAPI.getById(id);
      console.log("Job Inventory Edit Response:", response);
      const data = response.data.inventory; // Access the nested inventory object
      setFormData({
        jobTitle: data.jobTitle || "",
        agencyId: data.agencyId || "",
        departmentId: data.departmentId || "",
        requirements: data.requirements || "",
        vacancies: data.vacancies || 1,
        status: data.status || "draft",
        description: data.description || "",
      });

      // If there's an agencyId, fetch departments for that agency
      if (data.agencyId) {
        fetchDepartmentsByAgency(data.agencyId);
      }
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch job inventory");
    } finally {
      setFetching(false);
    }
  };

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
      await jobInventoryAPI.update(id, formData);
      toast.success("Job inventory updated successfully!");
      navigate(`/job-inventory/${id}`);
    } catch (err) {
      const errorMessage =
        err.response?.data?.message || "Failed to update job inventory";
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
    navigate(`/job-inventory/${id}`);
  };

  const fetchAgencies = async () => {
    try {
      const response = await agencyAPI.getAllAgencies();
      setAgencies(response.data.agencies || []);
    } catch (err) {
      console.error("Error fetching agencies:", err);
    }
  };

  const statusOptions = [
    { value: "draft", label: "Draft" },
    { value: "active", label: "Active" },
    { value: "inactive", label: "Inactive" },
  ];

  if (fetching) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-2 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (error && !formData.jobTitle) {
    return (
      <div className="space-y-6">
        <div className="flex items-center space-x-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate("/job-inventory")}
            className="flex items-center"
          >
            <ArrowLeftIcon className="h-4 w-4 mr-2" />
            Back to List
          </Button>
        </div>
        <Alert color="red" onClose={() => setError(null)}>
          {error}
        </Alert>
      </div>
    );
  }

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
          Back to Details
        </Button>
        <h1 className="text-2xl font-bold text-gray-900">Edit Job Inventory</h1>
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
          <form onSubmit={handleSubmit} className="space-y-6">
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
                  onChange={(e) => handleChange("agencyId", e.target.value)}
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
                  onChange={(e) => handleChange("departmentId", e.target.value)}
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
                  onChange={(e) => handleChange("status", e.target.value)}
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
                Update Job Inventory
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default JobInventoryEdit;
