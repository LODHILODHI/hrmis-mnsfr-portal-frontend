import React from "react";
import { AcademicCapIcon, PlusIcon, TrashIcon } from "@heroicons/react/24/outline";
import { Input, Alert } from "../../components/shared";

const EducationStep = ({ 
  formData, 
  errors, 
  updateEducation, 
  removeEducation, 
  addEducation 
}) => {
  return (
    <div className="space-y-6">
      <div className="border-b border-gray-200 pb-4">
        <h2 className="text-xl font-semibold text-gray-900 flex items-center">
          <AcademicCapIcon className="h-6 w-6 mr-2 text-primary-600" />
          Educational Background
        </h2>
        <p className="text-gray-600 mt-1">
          Add your educational qualifications and achievements
        </p>
      </div>

      {errors.education && (
        <Alert color="red">{errors.education}</Alert>
      )}

      {formData.education.map((edu, index) => (
        <div key={edu.id} className="border border-gray-200 rounded-lg p-4 space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-medium text-gray-900">
              Education #{index + 1}
            </h3>
            <button
              type="button"
              onClick={() => removeEducation(index)}
              className="text-red-600 hover:text-red-800 p-1"
            >
              <TrashIcon className="w-5 h-5" />
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Institution"
              value={edu.institution}
              onChange={(e) => updateEducation(index, "institution", e.target.value)}
              error={errors[`education_${index}_institution`]}
              required
            />
            <Input
              label="Degree/Certificate"
              value={edu.degree}
              onChange={(e) => updateEducation(index, "degree", e.target.value)}
              error={errors[`education_${index}_degree`]}
              required
            />
            <Input
              label="Field of Study"
              value={edu.field}
              onChange={(e) => updateEducation(index, "field", e.target.value)}
              placeholder="e.g., Computer Science, Business Administration"
            />
            <Input
              label="From Year"
              type="number"
              value={edu.fromYear}
              onChange={(e) => updateEducation(index, "fromYear", e.target.value)}
              error={errors[`education_${index}_fromYear`]}
              required
              min="1950"
              max={new Date().getFullYear()}
            />
            <Input
              label="To Year"
              type="number"
              value={edu.toYear}
              onChange={(e) => updateEducation(index, "toYear", e.target.value)}
              min="1950"
              max={new Date().getFullYear()}
            />
            <Input
              label="Grade/GPA"
              value={edu.grade}
              onChange={(e) => updateEducation(index, "grade", e.target.value)}
              placeholder="e.g., A+, 3.8/4.0, First Class"
            />
          </div>
        </div>
      ))}

      <button
        type="button"
        onClick={addEducation}
        className="w-full p-4 border-2 border-dashed border-gray-300 rounded-lg text-gray-600 hover:border-primary-500 hover:text-primary-600 transition-colors flex items-center justify-center"
      >
        <PlusIcon className="w-5 h-5 mr-2" />
        Add Another Education
      </button>
    </div>
  );
};

export default EducationStep;
