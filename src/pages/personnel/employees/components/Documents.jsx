import React, { useState, useEffect } from "react";
import { 
  DocumentTextIcon, 
  EyeIcon, 
  TrashIcon, 
  PlusIcon,
  DocumentIcon,
  PhotoIcon 
} from "@heroicons/react/24/outline";
import FileUpload from "../../../../components/shared/FileUpload";
import { documentAPI } from "../../../../api/media";
import { toast } from "react-hot-toast";
import { LoadingSpinner, Input, TextArea } from "../../../../components/shared";

const Documents = ({ employeeId }) => {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showUpload, setShowUpload] = useState(false);
  const [selectedDocumentType, setSelectedDocumentType] = useState('other');

  useEffect(() => {
    if (employeeId) {
      fetchDocuments();
    }
  }, [employeeId]);

  const fetchDocuments = async () => {
    try {
      setLoading(true);
      const response = await documentAPI.getDocumentsByEmployee(employeeId);
      const documents = response.data?.data?.documents || [];
      setDocuments(documents);
    } catch (error) {
      console.error('Error fetching documents:', error);
      toast.error('Failed to fetch documents');
    } finally {
      setLoading(false);
    }
  };

  const handleUploadComplete = (uploadedFiles) => {
    if (uploadedFiles && uploadedFiles.length > 0) {
      toast.success(`Successfully uploaded ${uploadedFiles.length} document(s)`);
      setShowUpload(false);
      fetchDocuments(); // Refresh the documents list
    }
  };

  const handleUploadError = (error) => {
    console.error('Document upload error:', error);
    toast.error('Failed to upload document');
  };

  const handleDeleteDocument = async (documentId) => {
    if (!window.confirm('Are you sure you want to delete this document?')) {
      return;
    }

    try {
      await documentAPI.deleteDocument(documentId);
      toast.success('Document deleted successfully');
      fetchDocuments(); // Refresh the documents list
    } catch (error) {
      console.error('Error deleting document:', error);
      toast.error('Failed to delete document');
    }
  };

  const handleViewDocument = (document) => {
    // Try different possible URL properties
    const documentUrl = document.url || document.dmsUrl || document.documentUrl;
    if (documentUrl) {
      window.open(documentUrl, '_blank');
    } else {
      toast.error('Document URL not available');
    }
  };

  const getFileIcon = (document) => {
    if (document.mimeType?.startsWith('image/')) {
      return <PhotoIcon className="h-8 w-8 text-blue-500" />;
    }
    return <DocumentIcon className="h-8 w-8 text-gray-500" />;
  };

  const formatFileSize = (bytes) => {
    if (!bytes) return 'Unknown';
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString();
  };

  const documentTypes = [
    { value: 'contract', label: 'Contract' },
    { value: 'id_card', label: 'ID Card' },
    { value: 'certificate', label: 'Certificate' },
    { value: 'resume', label: 'Resume' },
    { value: 'other', label: 'Other' },
  ];

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="bg-white shadow rounded-lg p-6">
          <div className="flex justify-center py-12">
            <LoadingSpinner />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white shadow rounded-lg p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-medium text-gray-900">
            Documents
          </h3>
          <button
            onClick={() => setShowUpload(true)}
            className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
          >
            <PlusIcon className="h-4 w-4 mr-2" />
            Upload Document
          </button>
        </div>

        {showUpload && (
          <div className="mb-6 p-4 border border-gray-200 rounded-lg">
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Document Type
              </label>
              <select
                value={selectedDocumentType}
                onChange={(e) => setSelectedDocumentType(e.target.value)}
                className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              >
                {documentTypes.map(type => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </select>
            </div>
            
            <FileUpload
              multiple={true}
              accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.gif,.txt,.xls,.xlsx"
              maxSize={10 * 1024 * 1024} // 10MB
              maxFiles={5}
              employeeId={employeeId}
              documentType={selectedDocumentType}
              onUploadComplete={handleUploadComplete}
              onUploadError={handleUploadError}
              uploadButtonText="Upload Documents"
              dragDropText="Drag and drop documents here, or click to select"
            />
            
            <button
              onClick={() => setShowUpload(false)}
              className="mt-2 text-sm text-gray-500 hover:text-gray-700"
            >
              Cancel
            </button>
          </div>
        )}

        {documents.length === 0 ? (
          <div className="text-center py-12">
            <DocumentTextIcon className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">
              No documents uploaded
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              Get started by uploading employee documents.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {documents.map((document) => (
              <div
                key={document.id}
                className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50"
              >
                <div className="flex items-center space-x-4">
                  {getFileIcon(document)}
                  <div>
                    <h4 className="text-sm font-medium text-gray-900">
                      {document.fileName}
                    </h4>
                    <p className="text-xs text-gray-500">
                      {documentTypes.find(t => t.value === document.documentType)?.label || 'Other'} • {formatFileSize(document.size)} • {formatDate(document.uploadedAt)}
                    </p>
                    {document.description && (
                      <p className="text-xs text-gray-400 mt-1">
                        {document.description}
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => handleViewDocument(document)}
                    className="text-gray-400 hover:text-gray-600"
                    title="View document"
                  >
                    <EyeIcon className="h-5 w-5" />
                  </button>
                  <button
                    onClick={() => handleDeleteDocument(document.id)}
                    className="text-gray-400 hover:text-red-600"
                    title="Delete document"
                  >
                    <TrashIcon className="h-5 w-5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Documents;
