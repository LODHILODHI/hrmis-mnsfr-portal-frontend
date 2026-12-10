import React from "react";
import { BriefcaseIcon, PlusIcon, TrashIcon } from "@heroicons/react/24/outline";
import { Input, TextArea, Alert } from "../../components/shared";

const ExperienceStep = ({ 
  formData, 
  errors, 
  updateExperience, 
  removeExperience, 
  addExperience 
}) => {
  return (
    <div className="space-y-6">
      <div className="border-b border-gray-200 pb-4">
        <h2 className="text-xl font-semibold text-gray-900 flex items-center">
          <BriefcaseIcon className="h-6 w-6 mr-2 text-primary-600" />
          Work Experience
        </h2>
        <p className="text-gray-600 mt-1">
          Add your relevant work experience and responsibilities
        </p>
      </div>

      {errors.experience && (
        <Alert color="red">{errors.experience}</Alert>
      )}

      {formData.experience.map((exp, index) => (
        <div key={exp.id} className="border border-gray-200 rounded-lg p-4 space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-medium text-gray-900">
              Experience #{index + 1}
            </h3>
            <button
              type="button"
              onClick={() => removeExperience(index)}
              className="text-red-600 hover:text-red-800 p-1"
            >
              <TrashIcon className="w-5 h-5" />
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Job Title"
              value={exp.title}
              onChange={(e) => updateExperience(index, "title", e.target.value)}
              error={errors[`experience_${index}_title`]}
              required
            />
            <Input
              label="Company/Organization"
              value={exp.company}
              onChange={(e) => updateExperience(index, "company", e.target.value)}
              error={errors[`experience_${index}_company`]}
              required
            />
            <Input
              label="From Date"
              type="date"
              value={exp.fromDate}
              onChange={(e) => updateExperience(index, "fromDate", e.target.value)}
              error={errors[`experience_${index}_fromDate`]}
              required
            />
            <Input
              label="To Date"
              type="date"
              value={exp.toDate}
              onChange={(e) => updateExperience(index, "toDate", e.target.value)}
              error={errors[`experience_${index}_toDate`]}
              disabled={exp.isOngoing}
              required={!exp.isOngoing}
            />
          </div>
          <div className="flex items-center">
            <Input
              type="checkbox"
              id={`ongoing_${index}`}
              checked={exp.isOngoing}
              onChange={(e) => updateExperience(index, "isOngoing", e.target.checked)}
              className="mr-2"
            />
            <label htmlFor={`ongoing_${index}`} className="text-sm text-gray-700">
              I am currently working in this position
            </label>
          </div>
          <TextArea
            label="Responsibilities & Achievements"
            value={exp.responsibilities}
            onChange={(e) => updateExperience(index, "responsibilities", e.target.value)}
            rows={4}
            placeholder="Describe your key responsibilities, achievements, and contributions in this role..."
          />
        </div>
      ))}

      <button
        type="button"
        onClick={addExperience}
        className="w-full p-4 border-2 border-dashed border-gray-300 rounded-lg text-gray-600 hover:border-primary-500 hover:text-primary-600 transition-colors flex items-center justify-center"
      >
        <PlusIcon className="w-5 h-5 mr-2" />
        Add Another Experience
      </button>
    </div>
  );
};

export default ExperienceStep;
