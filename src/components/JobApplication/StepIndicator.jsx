import React from "react";
import {
  UserIcon,
  AcademicCapIcon,
  BriefcaseIcon,
  TrophyIcon,
  DocumentTextIcon,
  CheckIcon,
} from "@heroicons/react/24/outline";

const StepIndicator = ({ currentStep, totalSteps, stepTitles, onStepClick }) => {
  const stepIcons = [
    UserIcon,
    AcademicCapIcon,
    BriefcaseIcon,
    TrophyIcon,
    DocumentTextIcon,
  ];

  return (
    <div className="mb-8">
      <div className="flex items-center justify-between">
        {stepTitles.map((title, index) => {
          const Icon = stepIcons[index];
          const isActive = currentStep === index + 1;
          const isCompleted = currentStep > index + 1;
          const isClickable = currentStep > index + 1 || isActive;

          return (
            <div key={index} className="flex items-center">
              <button
                onClick={() => isClickable && onStepClick(index + 1)}
                disabled={!isClickable}
                className={`flex items-center justify-center w-12 h-12 rounded-full border-2 transition-all duration-200 ${
                  isCompleted
                    ? "bg-green-500 border-green-500 text-white"
                    : isActive
                    ? "bg-primary-500 border-primary-500 text-white"
                    : "bg-white border-gray-300 text-gray-400"
                } ${isClickable ? "cursor-pointer hover:scale-105" : "cursor-not-allowed"}`}
              >
                {isCompleted ? (
                  <CheckIcon className="w-6 h-6" />
                ) : (
                  <Icon className="w-6 h-6" />
                )}
              </button>
              <div className="ml-3">
                <p className={`text-sm font-medium ${
                  isActive ? "text-primary-600" : isCompleted ? "text-green-600" : "text-gray-500"
                }`}>
                  {title}
                </p>
              </div>
              {index < stepTitles.length - 1 && (
                <div className={`w-16 h-0.5 mx-4 ${
                  isCompleted ? "bg-green-500" : "bg-gray-300"
                }`} />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default StepIndicator;
