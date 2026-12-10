import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Card, Alert } from "../../components/shared";
import { usePermissions } from "../../hooks/usePermissions";
import {
  DocumentTextIcon,
  SparklesIcon,
  FolderIcon,
  ChartBarIcon,
  CogIcon,
  ArrowPathIcon,
  DocumentArrowUpIcon,
  ClipboardDocumentListIcon,
  DocumentCheckIcon,
} from "@heroicons/react/24/outline";
import { documentAPI } from "../../api/media";
import { templateAPI } from "../../api/templates";

const DocumentManagementDashboard = () => {
  const { hasPermission } = usePermissions();
  const [stats, setStats] = useState({
    totalDocuments: 0,
    documentsByType: {},
    recentUploads: 0,
    templates: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch document statistics
      const docStatsResponse = await documentAPI.getDocumentStats();
      const docStats = docStatsResponse.data?.data || {};

      // Fetch template count (if available)
      let templateCount = 0;
      try {
        const templateResponse = await templateAPI.getDMSConfig();
        templateCount = templateResponse.data?.data?.isValid ? 1 : 0;
      } catch (err) {
        // Template API might not be configured
      }

      setStats({
        totalDocuments: docStats.totalDocuments || 0,
        documentsByType: docStats.documentsByType || {},
        recentUploads: docStats.recentUploads || 0,
        templates: templateCount,
      });
    } catch (err) {
      console.error("Error fetching document stats:", err);
      setError("Failed to load statistics");
    } finally {
      setLoading(false);
    }
  };

  const modules = [
    {
      title: "Documents",
      description: "View, manage, and organize all system documents",
      icon: <DocumentTextIcon className="h-8 w-8" />,
      link: "/document-mgmt/documents",
      color: "bg-blue-500",
      count: stats.totalDocuments,
      permission: "documents",
    },
    {
      title: "Templates",
      description: "Manage DMS templates for document data extraction",
      icon: <SparklesIcon className="h-8 w-8" />,
      link: "/document-mgmt/templates",
      color: "bg-purple-500",
      count: stats.templates,
      permission: "documents",
    },
    {
      title: "Document Extraction",
      description: "Extract structured data from documents using AI-powered OCR",
      icon: <DocumentArrowUpIcon className="h-8 w-8" />,
      link: "/document-mgmt/extraction",
      color: "bg-green-500",
      count: null,
      permission: "documents",
    },
    {
      title: "Document Categories",
      description: "Manage document types and categories",
      icon: <FolderIcon className="h-8 w-8" />,
      link: "/document-mgmt/categories",
      color: "bg-yellow-500",
      count: Object.keys(stats.documentsByType || {}).length,
      permission: "documents",
    },
    {
      title: "Document Statistics",
      description: "View analytics and reports on document usage",
      icon: <ChartBarIcon className="h-8 w-8" />,
      link: "/document-mgmt/statistics",
      color: "bg-indigo-500",
      count: null,
      permission: "documents",
    },
    {
      title: "DMS Configuration",
      description: "Configure Document Management System settings",
      icon: <CogIcon className="h-8 w-8" />,
      link: "/document-mgmt/config",
      color: "bg-gray-500",
      count: null,
      permission: "documents",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Error Alert */}
      {error && (
        <Alert type="error" onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Document Management System
          </h1>
          <p className="text-gray-600 mt-1">
            Manage documents, templates, and data extraction across all system modules
          </p>
        </div>
        <div className="flex items-center space-x-4">
          <button
            onClick={fetchStats}
            disabled={loading}
            className="flex items-center space-x-2 px-3 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ArrowPathIcon className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            <span>{loading ? 'Loading...' : 'Refresh Stats'}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-6">
        {modules.map((module, index) =>
          hasPermission(module.permission, "read") ? (
            <Link key={index} to={module.link}>
              <Card className="hover:shadow-lg transition-shadow duration-200 cursor-pointer group">
                <div className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className={`p-3 rounded-lg ${module.color} text-white`}>
                      {module.icon}
                    </div>
                    {module.count !== null && (
                      <span className="text-sm font-medium text-gray-500 bg-gray-100 px-2 py-1 rounded">
                        {loading ? (
                          <div className="animate-pulse bg-gray-200 h-4 w-6 rounded"></div>
                        ) : (
                          module.count
                        )}
                      </span>
                    )}
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">
                    {module.title}
                  </h3>
                  <p className="text-sm text-gray-600 leading-relaxed">
                    {module.description}
                  </p>
                  <div className="mt-4 flex items-center text-blue-600 text-sm font-medium group-hover:text-blue-700">
                    Manage
                    <svg
                      className="ml-1 h-4 w-4 transform group-hover:translate-x-1 transition-transform"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 5l7 7-7 7"
                      />
                    </svg>
                  </div>
                </div>
              </Card>
            </Link>
          ) : (
            <div key={index} className="opacity-50 cursor-not-allowed">
              <Card className="transition-shadow duration-200">
                <div className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className={`p-3 rounded-lg ${module.color} text-white`}>
                      {module.icon}
                    </div>
                    {module.count !== null && (
                      <span className="text-sm font-medium text-gray-500 bg-gray-100 px-2 py-1 rounded">
                        {loading ? (
                          <div className="animate-pulse bg-gray-200 h-4 w-6 rounded"></div>
                        ) : (
                          module.count
                        )}
                      </span>
                    )}
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    {module.title}
                  </h3>
                  <p className="text-sm text-gray-600 leading-relaxed">
                    {module.description}
                  </p>
                  <div className="mt-4 flex items-center text-gray-400 text-sm font-medium">
                    Access Denied
                  </div>
                </div>
              </Card>
            </div>
          )
        )}
      </div>

      <div className="mt-8">
        <Card>
          <div className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Quick Actions
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {hasPermission("documents", "create") && (
                <Link
                  to="/document-mgmt/documents/create"
                  className="flex items-center p-3 rounded-lg border border-gray-200 hover:border-blue-300 hover:bg-blue-50 transition-colors"
                >
                  <DocumentArrowUpIcon className="h-5 w-5 text-blue-600 mr-3" />
                  <span className="text-sm font-medium text-gray-700">
                    Upload Document
                  </span>
                </Link>
              )}
              {hasPermission("documents", "create") && (
                <Link
                  to="/document-mgmt/templates/create"
                  className="flex items-center p-3 rounded-lg border border-gray-200 hover:border-blue-300 hover:bg-blue-50 transition-colors"
                >
                  <SparklesIcon className="h-5 w-5 text-blue-600 mr-3" />
                  <span className="text-sm font-medium text-gray-700">
                    Create Template
                  </span>
                </Link>
              )}
              {hasPermission("documents", "read") && (
                <Link
                  to="/document-mgmt/extraction"
                  className="flex items-center p-3 rounded-lg border border-gray-200 hover:border-blue-300 hover:bg-blue-50 transition-colors"
                >
                  <DocumentCheckIcon className="h-5 w-5 text-blue-600 mr-3" />
                  <span className="text-sm font-medium text-gray-700">
                    Extract Data
                  </span>
                </Link>
              )}
              {hasPermission("documents", "read") && (
                <Link
                  to="/document-mgmt/statistics"
                  className="flex items-center p-3 rounded-lg border border-gray-200 hover:border-blue-300 hover:bg-blue-50 transition-colors"
                >
                  <ChartBarIcon className="h-5 w-5 text-blue-600 mr-3" />
                  <span className="text-sm font-medium text-gray-700">
                    View Statistics
                  </span>
                </Link>
              )}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default DocumentManagementDashboard;
