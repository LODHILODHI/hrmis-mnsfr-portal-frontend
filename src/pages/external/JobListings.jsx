import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { jobsAPI } from "../../api";
import {
  Button,
  Card,
  Input,
  Select,
  Badge,
  Alert,
} from "../../components/shared";
import {
  MagnifyingGlassIcon,
  BriefcaseIcon,
  BuildingOfficeIcon,
  CalendarIcon,
  CurrencyDollarIcon,
  ClockIcon,
  MapPinIcon,
} from "@heroicons/react/24/outline";

const JobListings = () => {
  const navigate = useNavigate();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({
    search: "",
    type: "",
    department: "",
  });

  useEffect(() => {
    fetchJobs();
  }, [filters]);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const params = {
        status: "open", // Only show open jobs
        ...filters,
      };
      const response = await jobsAPI.getAll(params);
      setJobs(response.data || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch job listings");
    } finally {
      setLoading(false);
    }
  };

  const handleJobClick = (jobId) => {
    navigate(`/external/jobs/${jobId}/apply`);
  };

  const getTypeBadge = (type) => {
    const typeConfig = {
      contractual: { color: "blue", text: "Contractual" },
      pensionable: { color: "green", text: "Pensionable" },
    };
    const config = typeConfig[type] || { color: "gray", text: type };
    return <Badge color={config.color}>{config.text}</Badge>;
  };

  const getDepartments = () => {
    const departments = [
      ...new Set(
        jobs.map((job) => job.inventory?.department?.name).filter(Boolean)
      ),
    ];
    return departments;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex justify-center items-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading job listings...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="py-8">
            <div className="text-center">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                Ministry of National Food Security & Research (MNFSR)
              </h1>
              <h2 className="text-xl text-gray-600 mb-4">
                Personnel Management System
              </h2>
              <p className="text-gray-500 max-w-2xl mx-auto mb-4">
                Explore career opportunities with the Ministry of National Food Security & Research (MNFSR). Find
                positions that match your skills and experience.
              </p>
              <div className="flex justify-center space-x-4">
                <Button
                  variant="outline"
                  onClick={() => navigate("/external/track")}
                  className="flex items-center"
                >
                  <MagnifyingGlassIcon className="h-4 w-4 mr-2" />
                  Track Application
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {error && (
          <Alert color="red" onClose={() => setError(null)} className="mb-6">
            {error}
          </Alert>
        )}

        {/* Filters */}
        <Card className="mb-8">
          <div className="p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Search Jobs
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="md:col-span-2">
                <Input
                  placeholder="Search job titles, descriptions..."
                  value={filters.search}
                  onChange={(e) =>
                    setFilters((prev) => ({ ...prev, search: e.target.value }))
                  }
                  icon={<MagnifyingGlassIcon className="h-5 w-5" />}
                />
              </div>
              <Select
                placeholder="Job Type"
                value={filters.type}
                onChange={(value) =>
                  setFilters((prev) => ({ ...prev, type: value }))
                }
                options={[
                  { value: "contractual", label: "Contractual" },
                  { value: "pensionable", label: "Pensionable" },
                ]}
              />
              <Select
                placeholder="Department"
                value={filters.department}
                onChange={(value) =>
                  setFilters((prev) => ({ ...prev, department: value }))
                }
                options={getDepartments().map((dept) => ({
                  value: dept,
                  label: dept,
                }))}
              />
            </div>
          </div>
        </Card>

        {/* Job Listings */}
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-medium text-gray-900">
              Available Positions ({jobs.length})
            </h3>
          </div>

          {jobs.length === 0 ? (
            <Card>
              <div className="p-12 text-center">
                <BriefcaseIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  No positions available
                </h3>
                <p className="text-gray-500">
                  There are currently no open positions matching your criteria.
                  Please check back later or try adjusting your search filters.
                </p>
              </div>
            </Card>
          ) : (
            <div className="grid grid-cols-1 gap-6">
              {jobs.map((job) => (
                <Card
                  key={job.id}
                  className="hover:shadow-lg transition-shadow"
                >
                  <div className="p-6">
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-2">
                          <h3 className="text-xl font-semibold text-gray-900">
                            {job.title}
                          </h3>
                          {getTypeBadge(job.type)}
                        </div>
                        <div 
                          className="text-gray-600 prose prose-sm max-w-none line-clamp-3"
                          dangerouslySetInnerHTML={{ 
                            __html: job.jobDescription?.slice(0, 150) + '...' || 'No description available'
                          }}
                        />
                      </div>
                      <Button
                        onClick={() => handleJobClick(job.id)}
                        className="ml-4"
                      >
                        Apply Now
                      </Button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                      <div className="flex items-center space-x-2">
                        <BuildingOfficeIcon className="h-4 w-4 text-gray-400" />
                        <span className="text-sm text-gray-600">
                          {job.inventory?.department?.name || "N/A"}
                        </span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <CurrencyDollarIcon className="h-4 w-4 text-gray-400" />
                        <span className="text-sm text-gray-600">
                          {job.salaryRange || "Salary not specified"}
                        </span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <ClockIcon className="h-4 w-4 text-gray-400" />
                        <span className="text-sm text-gray-600">
                          {job.duration || "Duration not specified"}
                        </span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <CalendarIcon className="h-4 w-4 text-gray-400" />
                        <span className="text-sm text-gray-600">
                          Deadline:{" "}
                          {job.postingEnd
                            ? new Date(job.postingEnd).toLocaleDateString()
                            : "N/A"}
                        </span>
                      </div>
                    </div>

                    <div className="flex justify-between items-center pt-4 border-t">
                      <div className="flex items-center space-x-4 text-sm text-gray-500">
                        <span>
                          Posted: {new Date(job.createdAt).toLocaleDateString()}
                        </span>
                        {job.inventory?.requirements && (
                          <span>
                            Requirements:{" "}
                            <span 
                              className="prose prose-sm max-w-none"
                              dangerouslySetInnerHTML={{ 
                                __html: job.inventory.requirements.slice(0, 50) + '...'
                              }}
                            />
                          </span>
                        )}
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleJobClick(job.id)}
                      >
                        View Details & Apply
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="mt-12 text-center">
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              About Ministry of National Food Security & Research (MNFSR) Careers
            </h3>
            <p className="text-gray-600 mb-4 max-w-2xl mx-auto">
              Join our team and contribute to the work of MNFSR. We
              offer competitive salaries, comprehensive benefits, and
              opportunities for career growth.
            </p>
            <div className="flex justify-center space-x-6 text-sm text-gray-500">
              <span>Equal Opportunity Employer</span>
              <span>•</span>
              <span>Competitive Benefits</span>
              <span>•</span>
              <span>Career Growth</span>
            </div>
            <p className="mt-4 text-xs tracking-[0.18em] uppercase text-gray-500">
              Powered by MNFSR
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default JobListings;
