import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Button,
  Card,
  Input,
  Select,
  TextArea,
  Alert,
} from "../../components/shared";
import { usePermissions } from "../../hooks/usePermissions";
import { ArrowLeftIcon, CheckIcon } from "@heroicons/react/24/outline";

const GenericForm = ({
  title,
  api,
  fields,
  basePath,
  isEdit = false,
  validationSchema = null,
}) => {
  const navigate = useNavigate();
  const params = useParams();
  const { id } = params;
  const { hasPermission } = usePermissions();
  const [formData, setFormData] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  // Check permissions
  const requiredPermission = isEdit ? 'update' : 'create';
  if (!hasPermission('hr_core', requiredPermission)) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="mx-auto h-12 w-12 text-red-400">
            <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          <h3 className="mt-2 text-sm font-medium text-gray-900">Access Denied</h3>
          <p className="mt-1 text-sm text-gray-500">
            You don't have permission to {isEdit ? 'edit' : 'create'} HR Core items.
          </p>
          <div className="mt-6">
            <button
              onClick={() => navigate(basePath)}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
            >
              <ArrowLeftIcon className="h-4 w-4 mr-2" />
              Back to {title}
            </button>
          </div>
        </div>
      </div>
    );
  }

  useEffect(() => {
    if (isEdit && id) {
      fetchData();
    }
  }, [id, isEdit]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const idString = String(id);
      const response = await api.getById(idString);

      // Handle nested data structure from backend
      const responseData = response.data.data;
      let itemData = {};

      if (responseData) {
        // Check if data is nested (e.g., responseData.leaveType)
        const dataKeys = Object.keys(responseData);
        const dataKey = dataKeys.find(
          (key) =>
            !Array.isArray(responseData[key]) &&
            key !== "totalPages" &&
            key !== "currentPage" &&
            key !== "totalItems" &&
            typeof responseData[key] === "object"
        );

        if (dataKey) {
          itemData = responseData[dataKey] || {};
        } else {
          // Fallback to direct object
          itemData = responseData;
        }
      }

      setFormData(itemData);
    } catch (err) {
      setError(err.message || "Failed to fetch data");
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const validateForm = () => {
    if (!validationSchema) return true;

    try {
      validationSchema.validateSync(formData, { abortEarly: false });
      return true;
    } catch (validationError) {
      const errors = {};
      validationError.inner.forEach((error) => {
        errors[error.path] = error.message;
      });
      setError(Object.values(errors).join(", "));
      return false;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    try {
      setLoading(true);
      setError(null);

      if (isEdit) {
        const idString = String(id);
        await api.update(idString, formData);
      } else {
        await api.create(formData);
      }

      setSuccess(true);
      setTimeout(() => {
        navigate(basePath);
      }, 1500);
    } catch (err) {
      setError(err.message || `Failed to ${isEdit ? "update" : "create"} item`);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    navigate(basePath);
  };

  const renderField = (field) => {
    const {
      name,
      label,
      type = "text",
      required = false,
      options = [],
      ...props
    } = field;

    const commonProps = {
      value: formData[name] || "",
      onChange: (e) => {
        // Handle both event objects and direct values
        const value = e && e.target ? e.target.value : e;
        handleInputChange(name, value);
      },
      required,
      ...props,
    };

    switch (type) {
      case "select":
        return (
          <Select key={name} {...commonProps}>
            <option value="">Select {label}</option>
            {options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        );

      case "textarea":
        return (
          <TextArea
            key={name}
            {...commonProps}
            onChange={(e) => {
              // Handle both event objects and direct values
              const value = e && e.target ? e.target.value : e;
              handleInputChange(name, value);
            }}
          />
        );

      case "number":
        return <Input key={name} type="number" {...commonProps} />;

      case "date":
        return <Input key={name} type="date" {...commonProps} />;

      case "time":
        return <Input key={name} type="time" {...commonProps} />;

      case "datetime-local":
        return <Input key={name} type="datetime-local" {...commonProps} />;

      case "checkbox":
        return (
          <div key={name} className="flex items-center">
            <Input
              type="checkbox"
              checked={formData[name] || false}
              onChange={(e) => handleInputChange(name, e.target.checked)}
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
            <label className="ml-2 block text-sm text-gray-900">{label}</label>
          </div>
        );

      default:
        return <Input key={name} type="text" {...commonProps} />;
    }
  };

  if (loading && isEdit) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-4">
        <Button
          onClick={handleCancel}
          variant="outline"
          className="flex items-center"
        >
          <ArrowLeftIcon className="h-5 w-5 mr-2" />
          Back
        </Button>
        <h1 className="text-2xl font-bold text-gray-900">
          {isEdit ? `Edit ${title}` : `Create New ${title}`}
        </h1>
      </div>

      {/* Alerts */}
      {error && (
        <Alert type="error" onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {success && (
        <Alert type="success">
          {title} {isEdit ? "updated" : "created"} successfully!
        </Alert>
      )}

      {/* Form */}
      <Card>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {fields.map((field) => (
              <div key={field.name}>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {field.label}
                  {field.required && (
                    <span className="text-red-500 ml-1">*</span>
                  )}
                </label>
                {renderField(field)}
                {field.description && (
                  <p className="mt-1 text-sm text-gray-500">
                    {field.description}
                  </p>
                )}
              </div>
            ))}
          </div>

          {/* Form Actions */}
          <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200">
            <Button type="button" onClick={handleCancel} variant="outline">
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className="bg-blue-600 hover:bg-blue-700"
            >
              {loading ? (
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
              ) : (
                <>
                  <CheckIcon className="h-5 w-5 mr-2" />
                  {isEdit ? "Update" : "Create"}
                </>
              )}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default GenericForm;
