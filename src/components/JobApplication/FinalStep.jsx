import React from "react";
import { DocumentTextIcon } from "@heroicons/react/24/outline";
import { TextArea, FileInput } from "../../components/shared";

const FinalStep = ({ formData, errors, handleInputChange, handleFileChange }) => {
  return (
    <div className="space-y-6">
      <div className="border-b border-gray-200 pb-4">
        <h2 className="text-xl font-semibold text-gray-900 flex items-center">
          <DocumentTextIcon className="h-6 w-6 mr-2 text-primary-600" />
          Cover Letter & Resume
        </h2>
        <p className="text-gray-600 mt-1">
          Write your cover letter and upload your resume
        </p>
      </div>

      <TextArea
        label="Cover Letter"
        value={formData.coverLetter}
        onChange={(e) => handleInputChange("coverLetter", e.target.value)}
        error={errors.coverLetter}
        rows={8}
        placeholder="Please write a cover letter explaining why you are interested in this position and how your qualifications make you a suitable candidate..."
        required
      />

      <FileInput
        label="Upload Resume"
        name="resume"
        accept=".pdf,.doc,.docx"
        onChange={handleFileChange}
        error={errors.resume}
        className="mb-4"
      />

      {formData.resume && (
        <div className="p-3 bg-green-50 border border-green-200 rounded-md">
          <p className="text-sm text-green-700">
            ✓ File selected: {formData.resume.name}
          </p>
        </div>
      )}
    </div>
  );
};

export default FinalStep;
