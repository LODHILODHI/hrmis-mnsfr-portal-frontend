import React, { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { toast } from "react-hot-toast";
import { Card, Button, LoadingSpinner, Badge } from "../../../components/shared";
import { mediaAPI } from "../../../api/media";
import {
  ArrowLeftIcon,
  DocumentArrowDownIcon,
  EyeIcon,
  PencilIcon,
  TrashIcon,
  CalendarIcon,
  UserIcon,
  DocumentTextIcon,
} from "@heroicons/react/24/outline";

const DocumentDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [document, setDocument] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchDocument();
  }, [id]);

  const fetchDocument = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await mediaAPI.getDocumentUrl(id);
      if (response.data?.status === "success") {
        setDocument(response.data.data);
      } else {
        setError("Failed to load document");
      }
    } catch (error) {
      console.error("Error fetching document:", error);
      setError(error.response?.data?.message || "Failed to load document");
      toast.error(error.response?.data?.message || "Failed to load document");
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = () => {
    if (document?.url) {
      window.open(document.url, "_blank");
    }
  };

  const handleView = () => {
    if (document?.url) {
      window.open(document.url, "_blank");
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner text="Loading document..." />
      </div>
    );
  }

  if (error || !document) {
    return (
      <div className="space-y-6">
        <div className="flex items-center space-x-4">
          <Link
            to="/document-mgmt/documents"
            className="text-gray-600 hover:text-gray-900"
          >
            <ArrowLeftIcon className="h-6 w-6" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Document Not Found</h1>
          </div>
        </div>
        <Card>
          <div className="p-6 text-center">
            <p className="text-gray-500">{error || "Document not found"}</p>
            <Button
              onClick={() => navigate("/document-mgmt/documents")}
              className="mt-4"
            >
              Back to Documents
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Link
            to="/document-mgmt/documents"
            className="text-gray-600 hover:text-gray-900"
          >
            <ArrowLeftIcon className="h-6 w-6" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Document Details</h1>
            <p className="text-gray-600 mt-1">View and manage document information</p>
          </div>
        </div>
        <div className="flex items-center space-x-3">
          <Button variant="outline" onClick={handleView}>
            <EyeIcon className="h-5 w-5 mr-2" />
            View
          </Button>
          <Button variant="outline" onClick={handleDownload}>
            <DocumentArrowDownIcon className="h-5 w-5 mr-2" />
            Download
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Document Info */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <div className="p-6">
              <div className="flex items-start justify-between mb-6">
                <div className="flex items-center space-x-3">
                  <div className="p-3 bg-blue-100 rounded-lg">
                    <DocumentTextIcon className="h-8 w-8 text-blue-600" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-gray-900">
                      {document.fileName || document.originalName}
                    </h2>
                    <p className="text-sm text-gray-500 mt-1">
                      {document.documentType && (
                        <Badge variant="secondary" className="mr-2">
                          {document.documentType}
                        </Badge>
                      )}
                      {document.fileName && (
                        <span className="text-gray-400">
                          {document.fileName.split(".").pop().toUpperCase()}
                        </span>
                      )}
                    </p>
                  </div>
                </div>
              </div>

              {document.description && (
                <div className="mb-6">
                  <h3 className="text-sm font-medium text-gray-700 mb-2">
                    Description
                  </h3>
                  <p className="text-gray-900">{document.description}</p>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4 pt-4 border-t">
                <div>
                  <p className="text-sm font-medium text-gray-700 mb-1">
                    Document ID
                  </p>
                  <p className="text-sm text-gray-900">{document.id}</p>
                </div>
                {document.dmsId && (
                  <div>
                    <p className="text-sm font-medium text-gray-700 mb-1">
                      DMS ID
                    </p>
                    <p className="text-sm text-gray-900 font-mono text-xs">
                      {document.dmsId}
                    </p>
                  </div>
                )}
                {document.uploadedAt && (
                  <div>
                    <p className="text-sm font-medium text-gray-700 mb-1 flex items-center">
                      <CalendarIcon className="h-4 w-4 mr-1" />
                      Uploaded At
                    </p>
                    <p className="text-sm text-gray-900">
                      {new Date(document.uploadedAt).toLocaleString()}
                    </p>
                  </div>
                )}
                {document.employeeId && (
                  <div>
                    <p className="text-sm font-medium text-gray-700 mb-1 flex items-center">
                      <UserIcon className="h-4 w-4 mr-1" />
                      Employee ID
                    </p>
                    <p className="text-sm text-gray-900">{document.employeeId}</p>
                  </div>
                )}
              </div>
            </div>
          </Card>

          {/* Document Preview/Viewer */}
          {document.url && (
            <Card>
              <div className="p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  Document Preview
                </h3>
                <div className="border border-gray-200 rounded-lg p-4 bg-gray-50">
                  <iframe
                    src={document.url}
                    className="w-full h-96 border-0 rounded"
                    title="Document Preview"
                  />
                </div>
              </div>
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <Card>
            <div className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Quick Actions
              </h3>
              <div className="space-y-2">
                <Button
                  variant="outline"
                  className="w-full justify-start"
                  onClick={handleView}
                >
                  <EyeIcon className="h-5 w-5 mr-2" />
                  View Document
                </Button>
                <Button
                  variant="outline"
                  className="w-full justify-start"
                  onClick={handleDownload}
                >
                  <DocumentArrowDownIcon className="h-5 w-5 mr-2" />
                  Download
                </Button>
              </div>
            </div>
          </Card>

          {document.url && (
            <Card>
              <div className="p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  Document URL
                </h3>
                <div className="space-y-2">
                  <input
                    type="text"
                    value={document.url}
                    readOnly
                    className="w-full px-3 py-2 text-xs border border-gray-300 rounded-md bg-gray-50 font-mono"
                    onClick={(e) => e.target.select()}
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full"
                    onClick={() => {
                      navigator.clipboard.writeText(document.url);
                      toast.success("URL copied to clipboard");
                    }}
                  >
                    Copy URL
                  </Button>
                </div>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};

export default DocumentDetail;
