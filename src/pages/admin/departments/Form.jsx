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
  createDepartment,
  updateDepartment,
  getDepartment,
} from "../../../api/departments";
import { getMinistries } from "../../../api/ministries";
import { getAgencies } from "../../../api/agencies";

const DepartmentForm = () => {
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
    status: "Active",
    ministryId: "",
    agencyId: "",
  });

  const [ministries, setMinistries] = useState([]);
  const [agencies, setAgencies] = useState([]);
  const [filteredAgencies, setFilteredAgencies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchMinistries();
    fetchAgencies();
    if (isEditing) {
      fetchDepartment();
    }
  }, [id]);

  useEffect(() => {
    if (formData.ministryId && agencies) {
      const filtered = agencies.filter(
        (agency) => agency.ministryId === formData.ministryId
      );
      setFilteredAgencies(filtered);
      if (!filtered.find((agency) => agency.id === formData.agencyId)) {
        setFormData((prev) => ({ ...prev, agencyId: "" }));
      }
    } else {
      setFilteredAgencies([]);
      setFormData((prev) => ({ ...prev, agencyId: "" }));
    }
  }, [formData.ministryId, agencies]);

  const fetchMinistries = async () => {
    try {
      const response = await getMinistries();
      setMinistries(response.data.data.ministries);
    } catch (err) {
      setError("Failed to fetch ministries");
    }
  };

  const fetchAgencies = async () => {
    try {
      const response = await getAgencies();
      setAgencies(response.data.data.agencies);
    } catch (err) {
      setError("Failed to fetch agencies");
    }
  };

  const fetchDepartment = async () => {
    try {
      setLoading(true);
      const response = await getDepartment(id);
      const department = response.data.data.department;
      setFormData({
        name: department.name || "",
        code: department.code || "",
        description: department.description || "",
        address: department.address || "",
        phone: department.phone || "",
        email: department.email || "",
        status: department.status || "Active",
        ministryId: department.ministryId || "",
        agencyId: department.agencyId || "",
      });
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch department");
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
        await updateDepartment(id, formData);
      } else {
        await createDepartment(formData);
      }

      navigate("/admin/departments");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save department");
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

  const agencyOptions = filteredAgencies.map((agency) => ({
    value: agency.id,
    label: agency.name,
  }));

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
          {isEditing ? "Edit Department" : "Add Department"}
        </h1>
        <p className="text-gray-600">
          {isEditing
            ? "Update department information"
            : "Create a new department"}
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
              label="Department Name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
              placeholder="e.g., Criminal Investigation Department"
            />

            <Input
              label="Code"
              name="code"
              value={formData.code}
              onChange={handleChange}
              required
              placeholder="e.g., CID"
            />

            <Select
              label="Ministry"
              name="ministryId"
              value={formData.ministryId}
              onChange={(value) =>
                setFormData((prev) => ({ ...prev, ministryId: value }))
              }
              required
              options={ministryOptions}
              placeholder="Select a ministry"
            />

            <Select
              label="Agency"
              name="agencyId"
              value={formData.agencyId}
              onChange={(value) =>
                setFormData((prev) => ({ ...prev, agencyId: value }))
              }
              required
              options={agencyOptions}
              placeholder="Select an agency"
              disabled={!formData.ministryId}
            />

            <Input
              label="Email"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="dept@agency.gov.gy"
            />

            <Input
              label="Phone"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="+592-226-1234"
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
            placeholder="Brief description of the department's responsibilities"
            rows={3}
          />

          <TextArea
            label="Address"
            name="address"
            value={formData.address}
            onChange={handleChange}
            placeholder="Department address"
            rows={2}
          />

          <div className="flex justify-end space-x-3">
            <Button
              type="button"
              variant="secondary"
              onClick={() => navigate("/admin/departments")}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" loading={loading}>
              {isEditing ? "Update Department" : "Create Department"}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default DepartmentForm;
