import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Card,
  Button,
  Input,
  TextArea,
  Select,
  Alert,
} from "../../../components/shared";
import { createAgency, updateAgency, getAgency } from "../../../api/agencies";
import { getMinistries } from "../../../api/ministries";

const AgencyForm = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditing = !!id;

  const [formData, setFormData] = useState({
    name: "",
    code: "",
    description: "",
    address: "",
    phone: "",
    email: "",
    website: "",
    status: "Active",
    ministryId: "",
  });

  const [ministries, setMinistries] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchMinistries();
    if (isEditing) {
      fetchAgency();
    }
  }, [id]);

  const fetchMinistries = async () => {
    try {
      const response = await getMinistries();
      console.log("Ministries response:", response.data); // Debug log
      setMinistries(response.data.data.ministries);
    } catch (err) {
      console.error("Error fetching ministries:", err);
      setError("Failed to fetch ministries");
    }
  };

  const fetchAgency = async () => {
    try {
      setLoading(true);
      const response = await getAgency(id);
      const agency = response.data.data.agency;
      setFormData({
        name: agency.name || "",
        code: agency.code || "",
        description: agency.description || "",
        address: agency.address || "",
        phone: agency.phone || "",
        email: agency.email || "",
        website: agency.website || "",
        status: agency.status || "Active",
        ministryId: agency.ministryId || "",
      });
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch agency");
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      setError(null);

      console.log("Submitting agency data:", formData); // Debug log

      if (isEditing) {
        await updateAgency(id, formData);
      } else {
        await createAgency(formData);
      }

      navigate("/admin/agencies");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save agency");
    } finally {
      setLoading(false);
    }
  };

  const statusOptions = [
    { value: "Active", label: "Active" },
    { value: "Inactive", label: "Inactive" },
  ];

  const ministryOptions = ministries.map((ministry) => ({
    value: ministry.id,
    label: ministry.name,
  }));

  console.log("Ministry options:", ministryOptions); // Debug log

  if (loading && isEditing) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          {isEditing ? "Edit Agency" : "Add Agency"}
        </h1>
        <p className="text-gray-600">
          {isEditing ? "Update agency information" : "Create a new agency"}
        </p>
      </div>

      {error && (
        <Alert variant="error" onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      <Card>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Input
              label="Agency Name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
              placeholder="e.g., Livestock Wing"
            />

            <Input
              label="Code"
              name="code"
              value={formData.code}
              onChange={handleChange}
              required
              placeholder="e.g., GPF"
            />

            <Select
              label="Ministry"
              name="ministryId"
              value={formData.ministryId}
              onChange={(value) => {
                console.log("Ministry selected:", value); // Debug log
                setFormData((prev) => ({ ...prev, ministryId: value }));
              }}
              required
              options={ministryOptions}
              placeholder="Select a ministry"
            />

            <Input
              label="Email"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="info@agency.gov.gy"
            />

            <Input
              label="Phone"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="+592-226-1234"
            />

            <Input
              label="Website"
              name="website"
              value={formData.website}
              onChange={handleChange}
              placeholder="https://agency.gov.gy"
            />

            <Select
              label="Status"
              name="status"
              value={formData.status}
              onChange={(value) =>
                setFormData((prev) => ({ ...prev, status: value }))
              }
              options={statusOptions}
            />
          </div>

          <TextArea
            label="Description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="Brief description of the agency's responsibilities"
            rows={3}
          />

          <TextArea
            label="Address"
            name="address"
            value={formData.address}
            onChange={handleChange}
            placeholder="Agency address"
            rows={2}
          />

          <div className="flex justify-end space-x-3">
            <Button
              type="button"
              variant="secondary"
              onClick={() => navigate("/admin/agencies")}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" loading={loading}>
              {isEditing ? "Update Agency" : "Create Agency"}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default AgencyForm;
