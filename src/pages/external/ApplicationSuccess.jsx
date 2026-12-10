import React from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Button, Card } from "../../components/shared";
import {
  CheckCircleIcon,
  ArrowLeftIcon,
  HomeIcon,
  DocumentTextIcon,
  MagnifyingGlassIcon,
} from "@heroicons/react/24/outline";

const ApplicationSuccess = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const applicationId = searchParams.get("applicationId");
  const applicantName = searchParams.get("applicantName");
  const jobTitle = searchParams.get("jobTitle");

  const handleBackToJobs = () => {
    navigate("/external/jobs");
  };

  const handleBackToHome = () => {
    navigate("/external");
  };

  const handleTrackApplication = () => {
    navigate("/external/track");
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="text-center">
          <CheckCircleIcon className="mx-auto h-16 w-16 text-green-600" />
          <h1 className="mt-4 text-3xl font-bold text-gray-900">
            Application Submitted Successfully!
          </h1>
          <p className="mt-2 text-lg text-gray-600">
            Thank you for your interest in joining the Ministry of National Food Security & Research (MNFSR)
          </p>
        </div>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-lg">
        <Card>
          <div className="px-6 py-8">
            <div className="text-center space-y-4">
              <div className="bg-green-50 rounded-full p-3 w-fit mx-auto">
                <DocumentTextIcon className="h-8 w-8 text-green-600" />
              </div>

              <div>
                <h2 className="text-xl font-semibold text-gray-900">
                  Application Received
                </h2>
                <p className="mt-2 text-gray-600">
                  Your application has been successfully submitted and is now
                  under review.
                </p>
              </div>

              {applicantName && jobTitle && (
                <div className="bg-gray-50 rounded-lg p-4 mt-6">
                  <div className="text-sm text-gray-600">
                    <p>
                      <strong>Applicant:</strong> {applicantName}
                    </p>
                    <p>
                      <strong>Position:</strong> {jobTitle}
                    </p>
                    {applicationId && (
                      <p>
                        <strong>Application ID:</strong> {applicationId}
                      </p>
                    )}
                  </div>
                </div>
              )}

              <div className="mt-8 space-y-4">
                <h3 className="text-lg font-medium text-gray-900">
                  What happens next?
                </h3>
                <div className="text-left space-y-3 text-sm text-gray-600">
                  <div className="flex items-start space-x-3">
                    <div className="flex-shrink-0 w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center">
                      <span className="text-primary-700 font-medium text-xs">
                        1
                      </span>
                    </div>
                    <p>Your application will be reviewed by our HR team</p>
                  </div>
                  <div className="flex items-start space-x-3">
                    <div className="flex-shrink-0 w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center">
                      <span className="text-primary-700 font-medium text-xs">
                        2
                      </span>
                    </div>
                    <p>
                      Shortlisted candidates will be contacted for interviews
                    </p>
                  </div>
                  <div className="flex items-start space-x-3">
                    <div className="flex-shrink-0 w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center">
                      <span className="text-primary-700 font-medium text-xs">
                        3
                      </span>
                    </div>
                    <p>Final decisions will be communicated via email</p>
                  </div>
                </div>
              </div>

              <div className="mt-8 pt-6 border-t border-gray-200">
                <p className="text-sm text-gray-500 mb-4">
                  Please keep your application ID for future reference
                </p>

                <div className="flex flex-col sm:flex-row gap-3">
                  <Button
                    variant="outline"
                    onClick={handleTrackApplication}
                    className="flex items-center justify-center"
                  >
                    <MagnifyingGlassIcon className="h-4 w-4 mr-2" />
                    Track Application
                  </Button>

                  <Button
                    variant="outline"
                    onClick={handleBackToJobs}
                    className="flex items-center justify-center"
                  >
                    <ArrowLeftIcon className="h-4 w-4 mr-2" />
                    View More Jobs
                  </Button>

                  <Button
                    onClick={handleBackToHome}
                    className="flex items-center justify-center"
                  >
                    <HomeIcon className="h-4 w-4 mr-2" />
                    Back to Home
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </Card>
        <p className="mt-6 text-center text-xs tracking-[0.18em] uppercase text-gray-500">
          Powered by MNFSR
        </p>
      </div>
    </div>
  );
};

export default ApplicationSuccess;
