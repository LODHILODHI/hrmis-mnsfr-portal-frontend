import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { memosAPI, usersAPI } from "../../../api";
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

const MemosEdit = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const [formData, setFormData] = useState({
    subject: "",
    content: "",
    type: "initial",
    status: "pending",
    recipientId: "",
    externalActor: "",
    inventoryId: "",
  });
  const [users, setUsers] = useState([]);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchMemo();
    fetchUsers();
  }, [id]);

  const fetchMemo = async () => {
    try {
      setFetching(true);
      const response = await memosAPI.getById(id);
      const data = response.data.memo;
      setFormData({
        subject: data.subject || "",
        content: data.content || "",
        type: data.type || "initial",
        status: data.status || "pending",
        recipientId: data.recipientId || "",
        externalActor: data.externalActor || "",
        inventoryId: data.inventoryId || "",
      });
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch memo");
    } finally {
      setFetching(false);
    }
  };

  const fetchUsers = async () => {
    try {
      // Get only Permanent Secretary users using the role filter
      const response = await usersAPI.getAll({
        role: "60", // Permanent Secretary role ID
        limit: 100, // Get more users to ensure we capture all PS users
        page: 1,
      });

      setUsers(response.data.users || []);
    } catch (err) {
      console.error("Failed to fetch users:", err);
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.subject.trim()) {
      newErrors.subject = "Subject is required";
    }

    if (!formData.content.trim()) {
      newErrors.content = "Content is required";
    }

    if (!formData.type) {
      newErrors.type = "Type is required";
    }

    if (!formData.recipientId) {
      newErrors.recipientId = "Recipient is required";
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
      // Create a clean data object with only the required fields
      const memoData = {
        subject: formData.subject,
        content: formData.content,
        type: formData.type,
        status: formData.status,
        recipientId: formData.recipientId,
        externalActor: formData.externalActor || null,
        inventoryId: formData.inventoryId || null,
      };

      await memosAPI.update(id, memoData);
      toast.success("Memo updated successfully!");
      navigate(`/memos/${id}`);
    } catch (err) {
      const errorMessage = err.response?.data?.message || "Failed to update memo";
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
    navigate(`/memos/${id}`);
  };

  const typeOptions = [
    { value: "initial", label: "Initial" },
    { value: "external", label: "External" },
    { value: "pensionable", label: "Pensionable" },
    { value: "interview_result", label: "Interview Result" },
  ];

  const statusOptions = [
    { value: "pending", label: "Pending" },
    { value: "approved", label: "Approved" },
    { value: "rejected", label: "Rejected" },
    { value: "sent_external", label: "Sent External" },
  ];

  const externalActorOptions = [
    { value: "psm", label: "PSM" },
    { value: "psc", label: "PSC" },
  ];

  const recipientOptions = users.map((user) => ({
    value: user.id,
    label: `${user.firstName} ${user.lastName} (${user.email})`,
  }));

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

  if (error && !formData.subject) {
    return (
      <div className="space-y-6">
        <div className="flex items-center space-x-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate("/memos")}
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
        <h1 className="text-2xl font-bold text-gray-900">Edit Memo</h1>
      </div>

      {error && (
        <Alert color="red" onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-medium text-gray-900">Memo Details</h2>
        </div>
        <div className="p-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <Select
                  label="Type"
                  value={formData.type}
                  onChange={(e) => handleChange("type", e.target.value)}
                  error={errors.type}
                  required
                >
                  <option value="">Select Type</option>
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

              <div>
                <Select
                  label="Recipient"
                  value={formData.recipientId}
                  onChange={(e) => handleChange("recipientId", e.target.value)}
                  error={errors.recipientId}
                  required
                  placeholder="Select a recipient..."
                >
                  <option value="">Select a recipient...</option>
                  {recipientOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </Select>
              </div>

              <div>
                <Select
                  label="External Actor"
                  value={formData.externalActor}
                  onChange={(e) =>
                    handleChange("externalActor", e.target.value)
                  }
                  placeholder="Select external actor (optional)"
                >
                  <option value="">Select external actor (optional)</option>
                  {externalActorOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </Select>
              </div>
            </div>

            <div>
              <Input
                label="Subject"
                value={formData.subject}
                onChange={(e) => handleChange("subject", e.target.value)}
                error={errors.subject}
                required
              />
            </div>

            <div>
              <RichTextEditor
                label="Content"
                value={formData.content}
                onChange={(value) => handleChange("content", value)}
                placeholder="Enter the memo content..."
                error={errors.content}
                required
                height="250px"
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
                Update Memo
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default MemosEdit;
