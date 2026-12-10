import React from "react";
import DocumentExtractor from "../../../components/shared/DocumentExtractor";
import { Card } from "../../../components/shared";
import { DocumentArrowUpIcon } from "@heroicons/react/24/outline";

const DocumentExtraction = () => {
  const handleExtractionComplete = (data) => {
    console.log("Extracted data:", data);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Document Extraction</h1>
        <p className="text-gray-600 mt-1">
          Extract structured data from documents using AI-powered OCR
        </p>
      </div>

      <Card>
        <div className="p-6">
          <div className="mb-6">
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Extract Data from Document
            </h3>
            <p className="text-sm text-gray-600">
              Upload a document and select a template to extract structured data automatically.
            </p>
          </div>
          <DocumentExtractor
            onExtractionComplete={handleExtractionComplete}
            showPreview={true}
          />
        </div>
      </Card>
    </div>
  );
};

export default DocumentExtraction;
