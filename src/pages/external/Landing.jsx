import React from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "../../components/shared";
import {
  BriefcaseIcon,
  BuildingOfficeIcon,
  AcademicCapIcon,
  HeartIcon,
  UsersIcon,
  GlobeAltIcon,
} from "@heroicons/react/24/outline";

const Landing = () => {
  const navigate = useNavigate();

  const handleViewJobs = () => {
    navigate("/external/jobs");
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="py-8">
            <div className="text-center">
              <div className="flex justify-center mb-4">
                <BuildingOfficeIcon className="h-16 w-16 text-primary-700" />
              </div>
              <h1 className="text-4xl font-bold text-gray-900 mb-4">
                Ministry of National Food Security & Research (MNFSR)
              </h1>
              <h2 className="text-2xl text-gray-600 mb-6">
                Personnel Management System
              </h2>
              <p className="text-xl text-gray-500 max-w-3xl mx-auto mb-8">
                Join our team and contribute to the work of MNFSR.
                Explore career opportunities that match your skills and
                experience.
              </p>
              <div className="flex justify-center space-x-4">
                <Button size="lg" onClick={handleViewJobs}>
                  <BriefcaseIcon className="h-5 w-5 mr-2" />
                  View Job Opportunities
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  onClick={() => navigate("/external/track")}
                >
                  Track Application
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Why Work With Us?
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Discover the benefits of joining the Ministry of National Food Security & Research (MNFSR) team
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="bg-white rounded-lg shadow-sm p-6 text-center">
              <div className="flex justify-center mb-4">
                <HeartIcon className="h-12 w-12 text-red-500" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Competitive Benefits
              </h3>
              <p className="text-gray-600">
                Comprehensive health insurance, retirement plans, and generous
                leave policies
              </p>
            </div>

            <div className="bg-white rounded-lg shadow-sm p-6 text-center">
              <div className="flex justify-center mb-4">
                <AcademicCapIcon className="h-12 w-12 text-blue-500" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Professional Growth
              </h3>
              <p className="text-gray-600">
                Continuous learning opportunities, training programs, and career
                advancement
              </p>
            </div>

            <div className="bg-white rounded-lg shadow-sm p-6 text-center">
              <div className="flex justify-center mb-4">
                <UsersIcon className="h-12 w-12 text-green-500" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Diverse Workforce
              </h3>
              <p className="text-gray-600">
                Inclusive environment that values diversity and equal
                opportunity
              </p>
            </div>

            <div className="bg-white rounded-lg shadow-sm p-6 text-center">
              <div className="flex justify-center mb-4">
                <GlobeAltIcon className="h-12 w-12 text-purple-500" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                National Impact
              </h3>
              <p className="text-gray-600">
                Make a difference in the lives of Guyanese citizens and
                communities
              </p>
            </div>

            <div className="bg-white rounded-lg shadow-sm p-6 text-center">
              <div className="flex justify-center mb-4">
                <BuildingOfficeIcon className="h-12 w-12 text-orange-500" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Stable Employment
              </h3>
              <p className="text-gray-600">
                Secure government positions with long-term career stability
              </p>
            </div>

            <div className="bg-white rounded-lg shadow-sm p-6 text-center">
              <div className="flex justify-center mb-4">
                <BriefcaseIcon className="h-12 w-12 text-indigo-500" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Varied Opportunities
              </h3>
              <p className="text-gray-600">
                Positions across multiple departments and fields of expertise
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="bg-primary-700 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">
            Ready to Join Our Team?
          </h2>
          <p className="text-xl text-primary-100 mb-8 max-w-2xl mx-auto">
            Explore our current job openings and find the perfect opportunity to
            start your career with the Ministry of National Food Security & Research (MNFSR).
          </p>
          <Button size="lg" variant="outline" onClick={handleViewJobs}>
            <BriefcaseIcon className="h-5 w-5 mr-2" />
            Browse Job Opportunities
          </Button>
        </div>
      </div>

      {/* Footer */}
      <div className="bg-gray-800 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <h3 className="text-lg font-semibold text-white mb-4">
                Ministry of National Food Security & Research (MNFSR)
              </h3>
              <p className="text-gray-300">
                Committed to excellence in public service and the development of
                our nation.
              </p>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-white mb-4">
                Contact Information
              </h3>
              <p className="text-gray-300">
                Personnel Management Division
                <br />
                Ministry of National Food Security & Research
                <br />
                Islamabad, Pakistan
              </p>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-white mb-4">
                Equal Opportunity
              </h3>
              <p className="text-gray-300">
                We are an equal opportunity employer committed to diversity and
                inclusion in our workforce.
              </p>
            </div>
          </div>
          <div className="border-t border-gray-700 mt-8 pt-8 text-center space-y-1">
            <p className="text-gray-400">
              © {new Date().getFullYear()} Ministry of National Food Security & Research (MNFSR). All rights reserved.
            </p>
            <p className="text-xs tracking-[0.18em] uppercase text-gray-500">
              Powered by MNFSR
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Landing;
