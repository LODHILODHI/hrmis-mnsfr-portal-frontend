import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { CheckCircleIcon, DocumentTextIcon } from "@heroicons/react/24/outline";
import { Card, Button } from "../../components/shared";
import { Input } from "../../components/shared";
const ApplicationSuccess = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const searchParams = new URLSearchParams(location.search);
  
  const applicationId = searchParams.get("applicationId");
  const applicantName = searchParams.get("applicantName");
  const jobTitle = searchParams.get("jobTitle");

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <CheckCircleIcon className="mx-auto h-16 w-16 text-green-500" />
          <h2 className="mt-6 text-3xl font-extrabold text-gray-900">
            Application Submitted Successfully!
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            Your internal job application has been received and is being processed.
          </p>
        </div>

        <Card>
          <div className="p-6">
            <div className="space-y-4">
              <div className="flex items-center">
                <DocumentTextIcon className="h-5 w-5 text-blue-500 mr-3" />
                <div>
                  <p className="text-sm font-medium text-gray-900">Application ID</p>
                  <p className="text-sm text-gray-500">#{applicationId}</p>
                </div>
              </div>
              
              <div className="flex items-center">
                <DocumentTextIcon className="h-5 w-5 text-blue-500 mr-3" />
                <div>
                  <p className="text-sm font-medium text-gray-900">Applicant</p>
                  <p className="text-sm text-gray-500">{applicantName}</p>
                </div>
              </div>
              
              <div className="flex items-center">
                <DocumentTextIcon className="h-5 w-5 text-blue-500 mr-3" />
                <div>
                  <p className="text-sm font-medium text-gray-900">Position Applied For</p>
                  <p className="text-sm text-gray-500">{jobTitle}</p>
                </div>
              </div>
            </div>

            <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <h3 className="text-sm font-medium text-blue-900 mb-2">What happens next?</h3>
              <ul className="text-sm text-blue-700 space-y-1">
                <li>• Your application will be reviewed by HR</li>
                <li>• You will be notified of the status via email</li>
                <li>• If shortlisted, you may be contacted for an interview</li>
                <li>• You can track your application status in your employee portal</li>
              </ul>
            </div>

            <div className="mt-6 flex flex-col space-y-3">
              <Button
                onClick={() => navigate("/employee/jobs")}
                className="w-full"
              >
                View More Job Opportunities
              </Button>
              <Button
                variant="outline"
                onClick={() => navigate("/employee/dashboard")}
                className="w-full"
              >
                Back to Dashboard
              </Button>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default ApplicationSuccess;
