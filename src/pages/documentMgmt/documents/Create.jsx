import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import { FileUpload } from "../../../components/shared";
import { mediaAPI } from "../../../api/media";
import { ArrowLeftIcon } from "@heroicons/react/24/outline";
import { Link } from "react-router-dom";

const DocumentCreate = () => {
  const navigate = useNavigate();
  const [uploading, setUploading] = useState(false);
  const [documentType, setDocumentType] = useState("other");
  const [description, setDescription] = useState("");

  const handleUpload = async (uploadedFiles) => {
    // Files are already uploaded by FileUpload component
    // uploadedFiles is the response data from the API
    if (!uploadedFiles || uploadedFiles.length === 0) {
      console.log("No uploaded files received");
      return;
    }

    try {
      console.log("Uploaded files received:", uploadedFiles);
      // Files are already uploaded, navigate to the document detail page
      const uploadedFile = uploadedFiles[0];
      console.log("First uploaded file:", uploadedFile);
      
      if (uploadedFile?.id) {
        toast.success("Document uploaded successfully");
        navigate(`/document-mgmt/documents/${uploadedFile.id}`);
      } else {
        console.warn("No document ID found, navigating to list");
        toast.success("Document uploaded successfully");
        navigate("/document-mgmt/documents");
      }
    } catch (error) {
      console.error("Error handling upload:", error);
      toast.error("Failed to process uploaded document");
    }
  };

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
          <h1 className="text-2xl font-bold text-gray-900">Upload Document</h1>
          <p className="text-gray-600 mt-1">Upload a new document to the system</p>
        </div>
      </div>

      <div className="bg-white shadow rounded-lg p-6 space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Document Type
          </label>
          <select
            value={documentType}
            onChange={(e) => setDocumentType(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            disabled={uploading}
          >
            <option value="other">Other</option>
            <option value="id">ID Document</option>
            <option value="certificate">Certificate</option>
            <option value="contract">Contract</option>
            <option value="resume">Resume</option>
            <option value="letter">Letter</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Description (Optional)
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            rows={3}
            placeholder="Enter a description for this document"
            disabled={uploading}
          />
        </div>

        <FileUpload
          onUploadComplete={handleUpload}
          multiple={false}
          documentType={documentType}
          description={description}
          disabled={uploading}
        />
      </div>
    </div>
  );
};

export default DocumentCreate;
