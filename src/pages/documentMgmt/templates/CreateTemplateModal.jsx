import React, { useState, useEffect } from "react";
import { Modal, Button, Input, Select, TextArea, LoadingSpinner } from "../../../components/shared";
import { templateAPI } from "../../../api/templates";
import { toast } from "react-hot-toast";
import { PlusIcon, TrashIcon } from "@heroicons/react/24/outline";

const CreateTemplateModal = ({ isOpen, onClose, onSuccess }) => {
  const [loading, setLoading] = useState(false);
  const [loadingSchema, setLoadingSchema] = useState(true);
  const [formSchema, setFormSchema] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    category: "General",
    status: "Active",
    fields: [
      {
        field_name: "",
        field_type: "text",
        is_required: false,
        placeholder: "",
      },
    ],
  });

  useEffect(() => {
    if (isOpen) {
      fetchFormSchema();
      // Reset form when modal opens
      setFormData({
        name: "",
        description: "",
        category: "General",
        status: "Active",
        fields: [
          {
            field_name: "",
            field_type: "text",
            is_required: false,
            placeholder: "",
          },
        ],
      });
    }
  }, [isOpen]);

  const fetchFormSchema = async () => {
    try {
      setLoadingSchema(true);
      const response = await templateAPI.getFormSchema();
      if (response.data?.status === "success") {
        setFormSchema(response.data.data);
      } else {
        toast.error("Failed to load form schema");
      }
    } catch (error) {
      console.error("Error fetching form schema:", error);
      toast.error(
        error.response?.data?.message || "Failed to load form schema"
      );
    } finally {
      setLoadingSchema(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleFieldChange = (index, field) => {
    const updatedFields = [...formData.fields];
    updatedFields[index] = { ...updatedFields[index], ...field };
    setFormData((prev) => ({
      ...prev,
      fields: updatedFields,
    }));
  };

  const addField = () => {
    setFormData((prev) => ({
      ...prev,
      fields: [
        ...prev.fields,
        {
          field_name: "",
          field_type: "text",
          is_required: false,
          placeholder: "",
        },
      ],
    }));
  };

  const removeField = (index) => {
    if (formData.fields.length > 1) {
      const updatedFields = formData.fields.filter((_, i) => i !== index);
      setFormData((prev) => ({
        ...prev,
        fields: updatedFields,
      }));
    } else {
      toast.error("At least one field is required");
    }
  };

  const validateForm = () => {
    if (!formData.name.trim()) {
      toast.error("Template name is required");
      return false;
    }

    const validFields = formData.fields.filter(
      (field) => field.field_name.trim() !== ""
    );

    if (validFields.length === 0) {
      toast.error("At least one field with a name is required");
      return false;
    }

    // Check for duplicate field names
    const fieldNames = validFields.map((f) => f.field_name.toLowerCase());
    const duplicates = fieldNames.filter(
      (name, index) => fieldNames.indexOf(name) !== index
    );
    if (duplicates.length > 0) {
      toast.error("Field names must be unique");
      return false;
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    try {
      setLoading(true);

      // Filter out empty fields
      const validFields = formData.fields
        .filter((field) => field.field_name.trim() !== "")
        .map((field) => ({
          field_name: field.field_name.trim(),
          field_type: field.field_type,
          is_required: field.is_required || false,
          placeholder: field.placeholder || "",
        }));

      const templateData = {
        name: formData.name.trim(),
        description: formData.description.trim(),
        category: formData.category,
        status: formData.status,
        fields: validFields,
      };

      const response = await templateAPI.createTemplate(templateData);

      if (response.data?.status === "success") {
        toast.success("Template created successfully");
        if (onSuccess) {
          onSuccess(response.data.data);
        }
        onClose();
      } else {
        throw new Error(response.data?.message || "Failed to create template");
      }
    } catch (error) {
      console.error("Error creating template:", error);
      toast.error(
        error.response?.data?.message || "Failed to create template"
      );
    } finally {
      setLoading(false);
    }
  };

  // Common field types (fallback if schema is not available)
  const defaultFieldTypes = [
    { value: "text", label: "Text" },
    { value: "number", label: "Number" },
    { value: "date", label: "Date" },
    { value: "email", label: "Email" },
    { value: "phone", label: "Phone" },
    { value: "textarea", label: "Text Area" },
  ];

  const fieldTypes =
    formSchema?.field_types || formSchema?.fieldTypes || defaultFieldTypes;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Create Template" size="4xl">
      {loadingSchema ? (
        <div className="py-12">
          <LoadingSpinner text="Loading form schema..." />
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900">
              Basic Information
            </h3>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Template Name <span className="text-red-500">*</span>
              </label>
              <Input
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                placeholder="e.g., Birth Certificate Template"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description
              </label>
              <TextArea
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                placeholder="Describe what this template is used for"
                rows={3}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Category
                </label>
                <Select
                  name="category"
                  value={formData.category}
                  onChange={(value) => setFormData((prev) => ({ ...prev, category: value }))}
                  options={[
                    { value: "General", label: "General" },
                    { value: "Identity", label: "Identity" },
                    { value: "Education", label: "Education" },
                    { value: "Employment", label: "Employment" },
                    { value: "Legal", label: "Legal" },
                    { value: "Medical", label: "Medical" },
                  ]}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Status
                </label>
                <Select
                  name="status"
                  value={formData.status}
                  onChange={(value) => setFormData((prev) => ({ ...prev, status: value }))}
                  options={[
                    { value: "Active", label: "Active" },
                    { value: "Inactive", label: "Inactive" },
                  ]}
                />
              </div>
            </div>
          </div>

          {/* Template Fields */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-medium text-gray-900">
                Template Fields
              </h3>
              <Button
                type="button"
                onClick={addField}
                className="flex items-center space-x-2"
              >
                <PlusIcon className="h-4 w-4" />
                <span>Add Field</span>
              </Button>
            </div>

            <div className="space-y-4">
              {formData.fields.map((field, index) => (
                <div
                  key={index}
                  className="p-4 border border-gray-200 rounded-lg space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-medium text-gray-700">
                      Field {index + 1}
                    </h4>
                    {formData.fields.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeField(index)}
                        className="text-red-600 hover:text-red-800"
                      >
                        <TrashIcon className="h-5 w-5" />
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Field Name <span className="text-red-500">*</span>
                      </label>
                      <Input
                        value={field.field_name}
                        onChange={(e) =>
                          handleFieldChange(index, {
                            field_name: e.target.value,
                          })
                        }
                        placeholder="e.g., full_name"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Field Type <span className="text-red-500">*</span>
                      </label>
                      <Select
                        value={field.field_type}
                        onChange={(value) =>
                          handleFieldChange(index, {
                            field_type: value,
                          })
                        }
                        options={fieldTypes.map((type) => ({
                          value:
                            typeof type === "string" ? type : type.value,
                          label:
                            typeof type === "string"
                              ? type
                              : type.label || type.value,
                        }))}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Placeholder
                    </label>
                    <Input
                      value={field.placeholder}
                      onChange={(e) =>
                        handleFieldChange(index, {
                          placeholder: e.target.value,
                        })
                      }
                      placeholder="e.g., Enter full name"
                    />
                  </div>

                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id={`required-${index}`}
                      checked={field.is_required}
                      onChange={(e) =>
                        handleFieldChange(index, {
                          is_required: e.target.checked,
                        })
                      }
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                    />
                    <label
                      htmlFor={`required-${index}`}
                      className="ml-2 block text-sm text-gray-700"
                    >
                      Required Field
                    </label>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex justify-end space-x-3 pt-4 border-t">
            <Button
              type="button"
              variant="secondary"
              onClick={onClose}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Creating..." : "Create Template"}
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
};

export default CreateTemplateModal;
