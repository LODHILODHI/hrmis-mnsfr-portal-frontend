import React, { useState, useEffect } from "react";
import { Card, Button, LoadingSpinner, Badge, Table } from "../../../components/shared";
import { SparklesIcon, PlusIcon, EyeIcon, PencilIcon, TrashIcon } from "@heroicons/react/24/outline";
import CreateTemplateModal from "./CreateTemplateModal";
import { usePermissions } from "../../../hooks/usePermissions";
import { templateAPI } from "../../../api/templates";
import { toast } from "react-hot-toast";

const Templates = () => {
  const { hasPermission } = usePermissions();
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTemplates();
  }, []);

  const fetchTemplates = async () => {
    try {
      setLoading(true);
      const response = await templateAPI.getAllTemplates();
      if (response.data?.status === "success") {
        setTemplates(response.data.data || []);
      } else {
        toast.error("Failed to load templates");
      }
    } catch (error) {
      console.error("Error fetching templates:", error);
      toast.error(error.response?.data?.message || "Failed to load templates");
    } finally {
      setLoading(false);
    }
  };

  const handleTemplateCreated = (template) => {
    toast.success("Template created successfully");
    fetchTemplates(); // Refresh the list
    setIsCreateModalOpen(false);
  };

  const canCreate = hasPermission("documents", "create") || hasPermission("dms_template_builder", "create");

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">DMS Templates</h1>
          <p className="text-gray-600 mt-1">
            Manage templates for document data extraction
          </p>
        </div>
        {canCreate && (
          <Button
            onClick={() => setIsCreateModalOpen(true)}
            className="flex items-center space-x-2"
          >
            <PlusIcon className="h-5 w-5" />
            <span>Create Template</span>
          </Button>
        )}
      </div>

      {loading ? (
        <Card>
          <div className="p-12 text-center">
            <LoadingSpinner text="Loading templates..." />
          </div>
        </Card>
      ) : templates.length === 0 ? (
        <Card>
          <div className="p-6 text-center">
            <SparklesIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No Templates Found
            </h3>
            <p className="text-gray-600 mb-4">
              Get started by creating your first template for document data extraction.
            </p>
            {canCreate && (
              <Button
                onClick={() => setIsCreateModalOpen(true)}
                className="mt-4"
              >
                Create Your First Template
              </Button>
            )}
          </div>
        </Card>
      ) : (
        <Card>
          <div className="p-6">
            <Table
              columns={[
                { key: "name", label: "Template Name" },
                { key: "category", label: "Category" },
                { key: "fieldCount", label: "Fields" },
                { key: "status", label: "Status" },
                { key: "createdAt", label: "Created" },
                { key: "actions", label: "Actions" },
              ]}
              data={templates.map((template) => ({
                name: (
                  <div>
                    <div className="font-medium text-gray-900">{template.name}</div>
                    {template.description && (
                      <div className="text-sm text-gray-500 mt-1">
                        {template.description.length > 50
                          ? `${template.description.substring(0, 50)}...`
                          : template.description}
                      </div>
                    )}
                  </div>
                ),
                category: (
                  <Badge variant="secondary">{template.category || "General"}</Badge>
                ),
                fieldCount: (
                  <span className="text-gray-900">{template.fieldCount || 0}</span>
                ),
                status: (
                  <Badge
                    variant={template.status === "Active" ? "success" : "secondary"}
                  >
                    {template.status}
                  </Badge>
                ),
                createdAt: template.createdAt
                  ? new Date(template.createdAt).toLocaleDateString()
                  : "-",
                actions: (
                  <div className="flex items-center space-x-2">
                    {template.urls?.view && (
                      <a
                        href={template.urls.view}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:text-blue-800"
                        title="View in DMS"
                      >
                        <EyeIcon className="h-5 w-5" />
                      </a>
                    )}
                    {template.urls?.edit && (
                      <a
                        href={template.urls.edit}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-gray-600 hover:text-gray-800"
                        title="Edit in DMS"
                      >
                        <PencilIcon className="h-5 w-5" />
                      </a>
                    )}
                  </div>
                ),
              }))}
            />
          </div>
        </Card>
      )}

      <CreateTemplateModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSuccess={handleTemplateCreated}
      />
    </div>
  );
};

export default Templates;
