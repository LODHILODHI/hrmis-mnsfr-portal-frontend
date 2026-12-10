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
import {
  createMinistry,
  updateMinistry,
  getMinistry,
} from "../../../api/ministries";

const MinistryForm = () => {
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
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (isEditing) {
      fetchMinistry();
    }
  }, [id]);

  const fetchMinistry = async () => {
    try {
      setLoading(true);
      const response = await getMinistry(id);
      const ministry = response.data.ministry;
      setFormData({
        name: ministry.name || "",
        code: ministry.code || "",
        description: ministry.description || "",
        address: ministry.address || "",
        phone: ministry.phone || "",
        email: ministry.email || "",
        website: ministry.website || "",
        status: ministry.status || "Active",
      });
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch ministry");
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

      if (isEditing) {
        await updateMinistry(id, formData);
      } else {
        await createMinistry(formData);
      }

      navigate("/admin/ministries");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save ministry");
    } finally {
      setLoading(false);
    }
  };

  const statusOptions = [
    { value: "Active", label: "Active" },
    { value: "Inactive", label: "Inactive" },
  ];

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
          {isEditing ? "Edit Ministry" : "Add Ministry"}
        </h1>
        <p className="text-gray-600">
          {isEditing ? "Update ministry information" : "Create a new ministry"}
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
              label="Ministry Name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
              placeholder="e.g., Ministry of Home Affairs"
            />

            <Input
              label="Code"
              name="code"
              value={formData.code}
              onChange={handleChange}
              required
              placeholder="e.g., MOHA"
            />

            <Input
              label="Email"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="info@ministry.gov.gy"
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
              placeholder="https://ministry.gov.gy"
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
            placeholder="Brief description of the ministry's responsibilities"
            rows={3}
          />

          <TextArea
            label="Address"
            name="address"
            value={formData.address}
            onChange={handleChange}
            placeholder="Ministry address"
            rows={2}
          />

          <div className="flex justify-end space-x-3">
            <Button
              type="button"
              variant="secondary"
              onClick={() => navigate("/admin/ministries")}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" loading={loading}>
              {isEditing ? "Update Ministry" : "Create Ministry"}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default MinistryForm;
