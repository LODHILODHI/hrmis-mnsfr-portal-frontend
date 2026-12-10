import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Card, Button, Alert } from "../../components/shared";
import { applicationsAPI, jobsAPI } from "../../api";
import { employeeSelfServiceAPI } from "../../api/employeeSelfService";
import { ChevronLeftIcon, ChevronRightIcon } from "@heroicons/react/24/outline";
import { toast } from "react-hot-toast";
import { Input } from "../../components/shared";
// Import step components
import InternalPersonalInfoStep from "../../components/JobApplication/InternalPersonalInfoStep";
import EducationStep from "../../components/JobApplication/EducationStep";
import ExperienceStep from "../../components/JobApplication/ExperienceStep";
import AchievementsStep from "../../components/JobApplication/AchievementsStep";
import FinalStep from "../../components/JobApplication/FinalStep";
import StepIndicator from "../../components/JobApplication/StepIndicator";

const InternalJobApplication = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [currentStep, setCurrentStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [employeeData, setEmployeeData] = useState(null);
  const [hasApplied, setHasApplied] = useState(false);
  const totalSteps = 5;

  // Form data for job application
  const [formData, setFormData] = useState({
    applicantType: "internal",
    firstName: "",
    lastName: "",
    middleName: "",
    email: "",
    phone: "",
    nationalId: "",
    dateOfBirth: "",
    address: "",
    city: "",
    state: "",
    postalCode: "",
    country: "",
    employeeId: "",
    education: [],
    experience: [],
    achievements: [],
    coverLetter: "",
    resume: null,
  });

  const [errors, setErrors] = useState({});

  // Step titles
  const stepTitles = [
    "Personal Information",
    "Educational Background",
    "Work Experience",
    "Achievements & Awards",
    "Cover Letter & Resume",
  ];

  useEffect(() => {
    console.log("Internal JobApplication useEffect triggered with ID:", id);
    fetchJobDetails();
    fetchUserProfile();
    checkExistingApplication();
    // Load saved data from localStorage
    const savedData = localStorage.getItem(`internalJobApplication_${id}`);
    if (savedData) {
      try {
        const parsed = JSON.parse(savedData);
        console.log("Loaded saved data:", parsed);
        setFormData((prev) => ({ ...prev, ...parsed }));
      } catch (error) {
        console.error("Error loading saved data:", error);
      }
    }
  }, [id]);

  const fetchJobDetails = async () => {
    try {
      console.log("Fetching job details for ID:", id);
      const response = await jobsAPI.getById(id);
      console.log("Job response:", response);
      setJob(response.data);
    } catch (err) {
      console.error("Error fetching job details:", err);
      setError("Failed to load job details");
    } finally {
      setLoading(false);
    }
  };

  const fetchUserProfile = async () => {
    try {
      console.log("Fetching user profile data");
      const response = await employeeSelfServiceAPI.getMyProfile();
      console.log("User profile response:", response);
      
      // Handle the nested data structure
      const userData = response.data?.employee || response.data;
      
      if (userData) {
        console.log("User data found:", userData);
        
        const updatedFormData = {
          ...formData,
          firstName: userData.firstName || "",
          lastName: userData.lastName || "",
          middleName: userData.middleName || "",
          email: userData.email || "",
          phone: userData.phone || "",
          nationalId: userData.nationalId || "",
          dateOfBirth: userData.dateOfBirth || "",
          address: userData.address || "",
          city: userData.city || "",
          state: userData.state || "",
          postalCode: userData.postalCode || "",
          country: userData.country || "",
          employeeId: userData.employeeId || "",
        };
        
        setFormData(updatedFormData);
        
        // Save to localStorage
        localStorage.setItem(`internalJobApplication_${id}`, JSON.stringify(updatedFormData));
        
        console.log("Form data updated with user profile");
      } else {
        console.log("No user data found in response");
      }
    } catch (err) {
      console.error("Error fetching user profile:", err);
      // Don't show error to user as this is not critical
    }
  };

  const checkExistingApplication = async () => {
    try {
      console.log("Checking for existing application for job ID:", id);
      const response = await applicationsAPI.getMyApplications();
      console.log("My applications response:", response);
      
      if (response.data?.applications) {
        const existingApplication = response.data.applications.find(app => app.jobId === parseInt(id));
        if (existingApplication) {
          setHasApplied(true);
          console.log("User has already applied for this job:", existingApplication);
        }
      }
    } catch (err) {
      console.error("Error checking existing application:", err);
      // Don't show error to user as this is not critical
    }
  };

  const handleInputChange = (field, value) => {
    setFormData((prev) => {
      const newData = { ...prev, [field]: value };
      // Save to localStorage
      localStorage.setItem(`internalJobApplication_${id}`, JSON.stringify(newData));
      return newData;
    });
  };

  const handleEmployeeFound = (employee) => {
    setEmployeeData(employee);
  };

  // Education management functions
  const addEducation = () => {
    const newEducation = {
      id: Date.now(),
      institution: "",
      degree: "",
      field: "",
      fromYear: "",
      toYear: "",
      grade: "",
    };
    setFormData((prev) => {
      const newData = {
        ...prev,
        education: [...prev.education, newEducation],
      };
      localStorage.setItem(`internalJobApplication_${id}`, JSON.stringify(newData));
      return newData;
    });
  };

  const updateEducation = (index, field, value) => {
    setFormData((prev) => {
      const newData = {
        ...prev,
        education: prev.education.map((edu, i) =>
          i === index ? { ...edu, [field]: value } : edu
        ),
      };
      localStorage.setItem(`internalJobApplication_${id}`, JSON.stringify(newData));
      return newData;
    });
  };

  const removeEducation = (index) => {
    setFormData((prev) => {
      const newData = {
        ...prev,
        education: prev.education.filter((_, i) => i !== index),
      };
      localStorage.setItem(`internalJobApplication_${id}`, JSON.stringify(newData));
      return newData;
    });
  };

  // Experience management functions
  const addExperience = () => {
    const newExperience = {
      id: Date.now(),
      title: "",
      company: "",
      fromDate: "",
      toDate: "",
      isOngoing: false,
      responsibilities: "",
    };
    setFormData((prev) => {
      const newData = {
        ...prev,
        experience: [...prev.experience, newExperience],
      };
      localStorage.setItem(`internalJobApplication_${id}`, JSON.stringify(newData));
      return newData;
    });
  };

  const updateExperience = (index, field, value) => {
    setFormData((prev) => {
      const newData = {
        ...prev,
        experience: prev.experience.map((exp, i) =>
          i === index ? { ...exp, [field]: value } : exp
        ),
      };
      localStorage.setItem(`internalJobApplication_${id}`, JSON.stringify(newData));
      return newData;
    });
  };

  const removeExperience = (index) => {
    setFormData((prev) => {
      const newData = {
        ...prev,
        experience: prev.experience.filter((_, i) => i !== index),
      };
      localStorage.setItem(`internalJobApplication_${id}`, JSON.stringify(newData));
      return newData;
    });
  };

  // Achievements management functions
  const addAchievement = () => {
    const newAchievement = {
      id: Date.now(),
      title: "",
      year: "",
      description: "",
    };
    setFormData((prev) => {
      const newData = {
        ...prev,
        achievements: [...prev.achievements, newAchievement],
      };
      localStorage.setItem(`internalJobApplication_${id}`, JSON.stringify(newData));
      return newData;
    });
  };

  const updateAchievement = (index, field, value) => {
    setFormData((prev) => {
      const newData = {
        ...prev,
        achievements: prev.achievements.map((achievement, i) =>
          i === index ? { ...achievement, [field]: value } : achievement
        ),
      };
      localStorage.setItem(`internalJobApplication_${id}`, JSON.stringify(newData));
      return newData;
    });
  };

  const removeAchievement = (index) => {
    setFormData((prev) => {
      const newData = {
        ...prev,
        achievements: prev.achievements.filter((_, i) => i !== index),
      };
      localStorage.setItem(`internalJobApplication_${id}`, JSON.stringify(newData));
      return newData;
    });
  };

  // File handling
  const handleFileChange = (file) => {
    if (file) {
      // Validate file size (5MB limit)
      if (file.size > 5 * 1024 * 1024) {
        setErrors((prev) => ({
          ...prev,
          resume: "File size must be less than 5MB",
        }));
        return;
      }

      // Validate file type
      const allowedTypes = [".pdf", ".doc", ".docx"];
      const fileExtension = "." + file.name.split(".").pop().toLowerCase();
      if (!allowedTypes.includes(fileExtension)) {
        setErrors((prev) => ({
          ...prev,
          resume: "Please upload a PDF, DOC, or DOCX file",
        }));
        return;
      }

      setFormData((prev) => ({ ...prev, resume: file }));
      setErrors((prev) => ({ ...prev, resume: null }));
    }
  };

  const nextStep = () => {
    setCurrentStep((prev) => Math.min(prev + 1, totalSteps));
  };

  const prevStep = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 1));
  };

  const handleStepClick = (step) => {
    setCurrentStep(step);
  };

  const validateCurrentStep = () => {
    const newErrors = {};

    switch (currentStep) {
      case 1:
        if (!formData.firstName) newErrors.firstName = "First name is required";
        if (!formData.lastName) newErrors.lastName = "Last name is required";
        if (!formData.email) newErrors.email = "Email is required";
        if (!formData.phone) newErrors.phone = "Phone number is required";
        if (!formData.address) newErrors.address = "Address is required";
        if (!formData.nationalId) newErrors.nationalId = "National ID is required";
        if (!formData.employeeId) {
          newErrors.employeeId = "Employee ID is required";
        }
        break;
      case 2:
        if (formData.education.length === 0) {
          newErrors.education = "At least one education entry is required";
        } else {
          // Validate each education entry
          formData.education.forEach((edu, index) => {
            if (!edu.institution) {
              newErrors[`education_${index}_institution`] =
                "Institution is required";
            }
            if (!edu.degree) {
              newErrors[`education_${index}_degree`] = "Degree is required";
            }
            if (!edu.fromYear) {
              newErrors[`education_${index}_fromYear`] =
                "From year is required";
            }
          });
        }
        break;
      case 3:
        if (formData.experience.length === 0) {
          newErrors.experience =
            "At least one work experience entry is required";
        } else {
          // Validate each experience entry
          formData.experience.forEach((exp, index) => {
            if (!exp.title) {
              newErrors[`experience_${index}_title`] = "Job title is required";
            }
            if (!exp.company) {
              newErrors[`experience_${index}_company`] = "Company is required";
            }
            if (!exp.fromDate) {
              newErrors[`experience_${index}_fromDate`] =
                "From date is required";
            }
            if (!exp.isOngoing && !exp.toDate) {
              newErrors[`experience_${index}_toDate`] = "To date is required";
            }
          });
        }
        break;
      case 5:
        if (!formData.coverLetter)
          newErrors.coverLetter = "Cover letter is required";
        if (!formData.resume) newErrors.resume = "Resume is required";
        break;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateCurrentStep()) {
      nextStep();
    }
  };

  const handleSubmit = async () => {
    if (hasApplied) {
      toast.error("You have already applied for this position!");
      return;
    }

    if (!validateCurrentStep()) {
      return;
    }

    setSubmitting(true);
    try {
      const formDataToSend = new FormData();

      // Add basic form data
      Object.keys(formData).forEach((key) => {
        if (
          key === "education" ||
          key === "experience" ||
          key === "achievements"
        ) {
          formDataToSend.append(key, JSON.stringify(formData[key]));
        } else if (key === "resume" && formData[key]) {
          formDataToSend.append("resume", formData[key]);
        } else if (key !== "resume") {
          formDataToSend.append(key, formData[key]);
        }
      });

      // Add job ID
      formDataToSend.append("jobId", id);

      const response = await applicationsAPI.create(formDataToSend);

      // Clear localStorage
      localStorage.removeItem(`internalJobApplication_${id}`);

      toast.success("Application submitted successfully!");

      // Navigate to success page with query parameters
      navigate(
        `/employee/application-success?applicationId=${response.id}&applicantName=${formData.firstName} ${formData.lastName}&jobTitle=${job.title}`
      );
    } catch (err) {
      console.error("Error submitting application:", err);
      const errorMessage =
        err.response?.data?.message || "Failed to submit application";
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading job details...</p>
          <p className="text-sm text-gray-500 mt-2">Job ID: {id}</p>
        </div>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="max-w-md mx-auto text-center">
          <Alert color="red" className="mb-4">
            {error || "Job not found"}
          </Alert>
          <Button onClick={() => navigate("/employee/jobs")}>
            Back to Job Listings
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Apply for {job.title}
          </h1>
          <p className="text-gray-600">
            Complete the form below to submit your internal application
          </p>
          {employeeData && (
            <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg">
              <p className="text-sm text-green-700">
                <strong>Employee Found:</strong> {employeeData.firstName} {employeeData.lastName} 
                ({employeeData.employeeId}) - {employeeData.department?.name || 'Department not specified'}
              </p>
              <p className="text-xs text-green-600 mt-1">
                Position: {employeeData.position || 'N/A'} | Email: {employeeData.email}
              </p>
            </div>
          )}
          {hasApplied && (
            <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
              <p className="text-sm text-yellow-700">
                <strong>⚠️ You have already applied for this position.</strong> 
                You can view your application status in your applications dashboard.
              </p>
              <div className="mt-2">
                <Button
                  variant="outline"
                  onClick={() => navigate("/employee/applications")}
                  className="text-sm"
                >
                  View My Applications
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Progress Steps */}
        <StepIndicator
          currentStep={currentStep}
          totalSteps={totalSteps}
          stepTitles={stepTitles}
          onStepClick={handleStepClick}
        />

        {/* Form */}
        <Card>
          <div className="p-6">
            {error && (
              <Alert color="red" className="mb-6">
                {error}
              </Alert>
            )}

            {/* Step Content */}
            <div className="space-y-6">
              {/* Step 1: Personal Information */}
              {currentStep === 1 && (
                <InternalPersonalInfoStep
                  formData={formData}
                  errors={errors}
                  handleInputChange={handleInputChange}
                  onEmployeeFound={handleEmployeeFound}
                />
              )}

              {/* Step 2: Educational Background */}
              {currentStep === 2 && (
                <EducationStep
                  formData={formData}
                  errors={errors}
                  updateEducation={updateEducation}
                  removeEducation={removeEducation}
                  addEducation={addEducation}
                />
              )}

              {/* Step 3: Work Experience */}
              {currentStep === 3 && (
                <ExperienceStep
                  formData={formData}
                  errors={errors}
                  updateExperience={updateExperience}
                  removeExperience={removeExperience}
                  addExperience={addExperience}
                />
              )}

              {/* Step 4: Achievements & Awards */}
              {currentStep === 4 && (
                <AchievementsStep
                  formData={formData}
                  updateAchievement={updateAchievement}
                  removeAchievement={removeAchievement}
                  addAchievement={addAchievement}
                />
              )}

              {/* Step 5: Cover Letter & Resume */}
              {currentStep === 5 && (
                <FinalStep
                  formData={formData}
                  errors={errors}
                  handleInputChange={handleInputChange}
                  handleFileChange={handleFileChange}
                />
              )}
            </div>

            {/* Navigation Buttons */}
            <div className="flex justify-between pt-6 border-t border-gray-200">
              <Button
                type="button"
                variant="outline"
                onClick={prevStep}
                disabled={currentStep === 1}
                className="flex items-center"
              >
                <ChevronLeftIcon className="w-4 h-4 mr-2" />
                Previous
              </Button>

              {currentStep < totalSteps ? (
                <Button
                  type="button"
                  onClick={handleNext}
                  className="flex items-center"
                >
                  Next
                  <ChevronRightIcon className="w-4 h-4 ml-2" />
                </Button>
              ) : (
                <Button
                  type="button"
                  onClick={handleSubmit}
                  disabled={submitting || hasApplied}
                  className="flex items-center"
                >
                  {submitting ? "Submitting..." : hasApplied ? "Already Applied" : "Submit Application"}
                </Button>
              )}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default InternalJobApplication;
