import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Card, Button, Input, Select, TextArea, Alert } from "../../../components/shared";
import { ArrowLeftIcon } from "@heroicons/react/24/outline";
import { offersAPI, applicationsAPI } from "../../../api";

const CreateOffer = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [applications, setApplications] = useState([]);
  const [formData, setFormData] = useState({
    offerNumber: "",
    applicationId: "",
    type: "",
    salary: "",
    startDate: "",
    endDate: "",
    probationPeriod: "",
    benefits: "",
    terms: "",
    status: "draft",
    notes: ""
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    try {
      const response = await applicationsAPI.getAll();
      // Filter applications that have been approved or are ready for offer
      const eligibleApplications = response.data.filter(app => 
        app.status === "approved" || app.status === "ready_for_offer"
      );
      setApplications(eligibleApplications);
    } catch (err) {
      console.error("Error fetching applications:", err);
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.offerNumber.trim()) {
      newErrors.offerNumber = "Offer number is required";
    }

    if (!formData.applicationId) {
      newErrors.applicationId = "Application is required";
    }

    if (!formData.type) {
      newErrors.type = "Offer type is required";
    }

    if (!formData.salary.trim()) {
      newErrors.salary = "Salary is required";
    }

    if (!formData.startDate) {
      newErrors.startDate = "Start date is required";
    }

    if (formData.type === "contract" && !formData.endDate) {
      newErrors.endDate = "End date is required for contract offers";
    }

    if (!formData.probationPeriod.trim()) {
      newErrors.probationPeriod = "Probation period is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    try {
      setLoading(true);
      setError(null);
      
      await offersAPI.create(formData);
      navigate("/offers");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create offer letter");
      console.error("Error creating offer:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: null }));
    }
  };

  const typeOptions = [
    { value: "permanent", label: "Permanent" },
    { value: "contract", label: "Contract" },
    { value: "temporary", label: "Temporary" },
    { value: "internship", label: "Internship" }
  ];

  const statusOptions = [
    { value: "draft", label: "Draft" },
    { value: "sent", label: "Sent" },
    { value: "accepted", label: "Accepted" },
    { value: "declined", label: "Declined" },
    { value: "expired", label: "Expired" }
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-4">
        <Button
          variant="outline"
          onClick={() => navigate("/offers")}
        >
          <ArrowLeftIcon className="h-5 w-5 mr-2" />
          Back to Offers
        </Button>
        <h1 className="text-2xl font-bold text-gray-900">Create Offer Letter</h1>
      </div>

      {error && (
        <Alert color="red" onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      <Card>
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Input
              label="Offer Number"
              value={formData.offerNumber}
              onChange={(e) => handleChange("offerNumber", e.target.value)}
              error={errors.offerNumber}
              required
            />

            <Select
              label="Application"
              value={formData.applicationId}
              onChange={(e) => handleChange("applicationId", e.target.value)}
              error={errors.applicationId}
              required
            >
              <option value="">Select Application</option>
              {applications.map(app => (
                <option key={app.id} value={app.id}>
                  {app.applicantName} - {app.jobTitle}
                </option>
              ))}
            </Select>

            <Select
              label="Offer Type"
              value={formData.type}
              onChange={(e) => handleChange("type", e.target.value)}
              error={errors.type}
              required
            >
              <option value="">Select Type</option>
              {typeOptions.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>

            <Input
              label="Salary"
              value={formData.salary}
              onChange={(e) => handleChange("salary", e.target.value)}
              error={errors.salary}
              placeholder="e.g., $50,000 per annum"
              required
            />

            <Input
              label="Start Date"
              type="date"
              value={formData.startDate}
              onChange={(e) => handleChange("startDate", e.target.value)}
              error={errors.startDate}
              required
            />

            <Input
              label="End Date"
              type="date"
              value={formData.endDate}
              onChange={(e) => handleChange("endDate", e.target.value)}
              error={errors.endDate}
              disabled={formData.type !== "contract"}
            />

            <Input
              label="Probation Period"
              value={formData.probationPeriod}
              onChange={(e) => handleChange("probationPeriod", e.target.value)}
              error={errors.probationPeriod}
              placeholder="e.g., 3 months"
              required
            />

            <Select
              label="Status"
              value={formData.status}
              onChange={(e) => handleChange("status", e.target.value)}
            >
              {statusOptions.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </div>

          <TextArea
            label="Benefits"
            value={formData.benefits}
            onChange={(e) => handleChange("benefits", e.target.value)}
            placeholder="Describe the benefits package..."
            rows={3}
          />

          <TextArea
            label="Terms & Conditions"
            value={formData.terms}
            onChange={(e) => handleChange("terms", e.target.value)}
            placeholder="Enter terms and conditions..."
            rows={4}
          />

          <TextArea
            label="Notes"
            value={formData.notes}
            onChange={(e) => handleChange("notes", e.target.value)}
            placeholder="Additional notes..."
            rows={3}
          />

          <div className="flex justify-end space-x-3 pt-6 border-t">
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate("/offers")}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              loading={loading}
            >
              Create Offer Letter
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default CreateOffer;
