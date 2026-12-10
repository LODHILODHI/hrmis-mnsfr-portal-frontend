import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { jobsAPI, jobInventoryAPI, memosAPI } from "../../../api";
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

const JobsCreate = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: "",
    inventoryId: "",
    memoId: "",
    type: "contractual",
    status: "draft",
    jobDescription: "",
    qualifications: "",
    salaryRange: "",
    postingStart: "",
    postingEnd: "",
    duration: "",
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [jobInventories, setJobInventories] = useState([]);
  const [memos, setMemos] = useState([]);

  useEffect(() => {
    fetchJobInventories();
    fetchMemos();
  }, []);

  const fetchJobInventories = async () => {
    try {
      const response = await jobInventoryAPI.getAll({ status: "active" });
      console.log("Job Inventories Response:", response);
      setJobInventories(response.data.inventory || []);
    } catch (err) {
      console.error("Failed to fetch job inventories:", err);
      setJobInventories([]);
    }
  };

  const fetchMemos = async () => {
    try {
      const response = await memosAPI.getAll({ status: "approved_external" });
      console.log("Memos Response:", response);
      setMemos(response.data.memos || []);
    } catch (err) {
      console.error("Failed to fetch memos:", err);
      setMemos([]);
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.title.trim()) {
      newErrors.title = "Job title is required";
    }

    if (!formData.inventoryId) {
      newErrors.inventoryId = "Job inventory is required";
    }

    if (!formData.memoId) {
      newErrors.memoId = "Memo is required";
    }

    if (!formData.jobDescription.trim()) {
      newErrors.jobDescription = "Job description is required";
    }

    if (!formData.qualifications.trim()) {
      newErrors.qualifications = "Job qualifications are required";
    }

    if (!formData.postingStart) {
      newErrors.postingStart = "Posting start date is required";
    }

    if (!formData.postingEnd) {
      newErrors.postingEnd = "Posting end date is required";
    }

    if (
      formData.postingStart &&
      new Date(formData.postingStart) <= new Date()
    ) {
      newErrors.postingStart = "Posting start must be in the future";
    }

    if (
      formData.postingEnd &&
      formData.postingStart &&
      new Date(formData.postingEnd) <= new Date(formData.postingStart)
    ) {
      newErrors.postingEnd = "Posting end must be after posting start";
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
      await jobsAPI.create(formData);
      toast.success("Job posting created successfully!");
      navigate("/jobs");
    } catch (err) {
      const errorMessage =
        err.response?.data?.message || "Failed to create job posting";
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
  };

  const handleCancel = () => {
    navigate("/jobs");
  };

  const typeOptions = [
    { value: "contractual", label: "Contractual" },
    { value: "pensionable", label: "Pensionable" },
  ];

  const statusOptions = [
    { value: "draft", label: "Draft" },
    { value: "open", label: "Open" },
    { value: "closed", label: "Closed" },
    { value: "cancelled", label: "Cancelled" },
  ];

  const jobInventoryOptions = jobInventories.map((inventory) => ({
    value: inventory.id,
    label: `${inventory.jobTitle} - ${inventory.department?.name || "N/A"}`,
  }));

  const memoOptions = memos.map((memo) => ({
    value: memo.id,
    label: `${memo.subject} - ${memo.type}`,
  }));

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
        <h1 className="text-2xl font-bold text-gray-900">Create Job Posting</h1>
      </div>

      {error && (
        <Alert color="red" onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-medium text-gray-900">
            Job Posting Details
          </h2>
        </div>
        <div className="p-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <Input
                  label="Job Title"
                  value={formData.title}
                  onChange={(e) => handleChange("title", e.target.value)}
                  error={errors.title}
                  required
                />
              </div>

              <div>
                <Select
                  label="Job Inventory"
                  value={formData.inventoryId}
                  onChange={(value) => handleChange("inventoryId", value)}
                  error={errors.inventoryId}
                  required
                >
                  <option value="">Select Job Inventory</option>
                  {jobInventoryOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </Select>
              </div>

              <div>
                <Select
                  label="Memo"
                  value={formData.memoId}
                  onChange={(value) => handleChange("memoId", value)}
                  error={errors.memoId}
                  required
                >
                  <option value="">Select Memo</option>
                  {memoOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </Select>
              </div>

              <div>
                <Select
                  label="Job Type"
                  value={formData.type}
                  onChange={(value) => handleChange("type", value)}
                  error={errors.type}
                  required
                >
                  <option value="">Select Job Type</option>
                  {typeOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </Select>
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

              <div>
                <Input
                  label="Salary Range"
                  value={formData.salaryRange}
                  onChange={(e) => handleChange("salaryRange", e.target.value)}
                  placeholder="e.g., $50,000 - $60,000"
                />
              </div>

              <div>
                <Input
                  label="Duration"
                  value={formData.duration}
                  onChange={(e) => handleChange("duration", e.target.value)}
                  placeholder="e.g., 2 years, 6 months"
                />
              </div>

              <div>
                <Input
                  label="Posting Start Date"
                  type="datetime-local"
                  value={formData.postingStart}
                  onChange={(e) => handleChange("postingStart", e.target.value)}
                  error={errors.postingStart}
                  required
                />
              </div>

              <div>
                <Input
                  label="Posting End Date"
                  type="datetime-local"
                  value={formData.postingEnd}
                  onChange={(e) => handleChange("postingEnd", e.target.value)}
                  error={errors.postingEnd}
                  required
                />
              </div>
            </div>

            <div>
              <RichTextEditor
                label="Job Description"
                value={formData.jobDescription}
                onChange={(value) => handleChange("jobDescription", value)}
                placeholder="Enter detailed job description..."
                error={errors.jobDescription}
                required
                height="200px"
              />
            </div>

            <div>
              <RichTextEditor
                label="Qualifications"
                value={formData.qualifications}
                onChange={(value) => handleChange("qualifications", value)}
                placeholder="Enter job qualifications, requirements, and experience needed..."
                error={errors.qualifications}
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
                Create Job Posting
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default JobsCreate;
