import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Card, Button, Badge } from "../../components/shared";
import { jobsAPI, applicationsAPI } from "../../api";
import { 
  BriefcaseIcon, 
  MapPinIcon, 
  CalendarIcon,
  ClockIcon,
  BuildingOfficeIcon
} from "@heroicons/react/24/outline";
import { toast } from "react-hot-toast";
import { Input } from "../../components/shared";
const EmployeeJobListings = () => {
  const navigate = useNavigate();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [appliedJobs, setAppliedJobs] = useState(new Set());
  const [filters, setFilters] = useState({
    search: "",
    department: "",
    type: "",
    status: "open"
  });

  useEffect(() => {
    fetchJobs();
    fetchAppliedJobs();
  }, [filters]);

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const response = await jobsAPI.getAll(filters);
      console.log("Jobs API Response:", response); // Debug log
      setJobs(response.data || []);
    } catch (err) {
      console.error("Error fetching jobs:", err);
      setError("Failed to load job listings");
      toast.error("Failed to load job listings");
    } finally {
      setLoading(false);
    }
  };

  const fetchAppliedJobs = async () => {
    try {
      const response = await applicationsAPI.getMyApplications();
      console.log("Applied jobs response:", response);
      if (response.data?.applications) {
        const appliedJobIds = new Set(response.data.applications.map(app => app.jobId));
        setAppliedJobs(appliedJobIds);
      }
    } catch (err) {
      console.error("Error fetching applied jobs:", err);
      // Don't show error to user as this is not critical
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const getStatusColor = (status) => {
    const colors = {
      open: "bg-green-100 text-green-800",
      draft: "bg-gray-100 text-gray-800",
      closed: "bg-red-100 text-red-800",
      cancelled: "bg-yellow-100 text-yellow-800",
    };
    return colors[status] || "bg-gray-100 text-gray-800";
  };


  const handleApply = (jobId) => {
    navigate(`/employee/jobs/${jobId}/apply`);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white shadow rounded-lg p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Internal Job Opportunities</h1>
            <p className="text-gray-600 mt-1">
              Explore available positions within the organization
            </p>
          </div>
          <div className="flex items-center space-x-2 text-sm text-gray-500">
            <BriefcaseIcon className="h-5 w-5" />
            <span>{jobs.length} Available Positions</span>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white shadow rounded-lg p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Search
            </label>
            <Input
              type="text"
              value={filters.search}
              onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
              placeholder="Search jobs..."
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Department
            </label>
            <select
              value={filters.department}
              onChange={(e) => setFilters(prev => ({ ...prev, department: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Departments</option>
              <option value="IT">IT</option>
              <option value="HR">HR</option>
              <option value="Finance">Finance</option>
              <option value="Operations">Operations</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Job Type
            </label>
            <select
              value={filters.type}
              onChange={(e) => setFilters(prev => ({ ...prev, type: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Types</option>
              <option value="contractual">Contractual</option>
              <option value="pensionable">Pensionable</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Status
            </label>
            <select
              value={filters.status}
              onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="open">Open</option>
              <option value="draft">Draft</option>
              <option value="closed">Closed</option>
              <option value="cancelled">Cancelled</option>
              <option value="">All</option>
            </select>
          </div>
        </div>
      </div>

      {/* Error State */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-700">{error}</p>
        </div>
      )}

      {/* Job Listings */}
      {jobs.length === 0 ? (
        <div className="text-center py-12">
          <BriefcaseIcon className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">No job listings found</h3>
          <p className="mt-1 text-sm text-gray-500">
            Try adjusting your search criteria or check back later for new opportunities.
          </p>
        </div>
      ) : (
        <div className="grid gap-6">
          {jobs.map((job) => (
            <Card key={job.id} className="hover:shadow-lg transition-shadow">
              <div className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <h3 className="text-xl font-semibold text-gray-900">
                        {job.title}
                      </h3>
                      <Badge className={getStatusColor(job.status)}>
                        {job.status}
                      </Badge>
                      <Badge className="bg-blue-100 text-blue-800">
                        {job.type}
                      </Badge>
                      {appliedJobs.has(job.id) && (
                        <Badge className="bg-green-100 text-green-800">
                          ✓ Applied
                        </Badge>
                      )}
                    </div>
                    
                    <div className="flex items-center text-sm text-gray-600 mb-3">
                      <BuildingOfficeIcon className="h-4 w-4 mr-2" />
                      <span>{job.inventory?.department?.name || 'N/A'}</span>
                    </div>

                    {job.jobDescription && (
                      <div 
                        className="text-gray-600 mb-4 line-clamp-3 prose prose-sm max-w-none"
                        dangerouslySetInnerHTML={{ __html: job.jobDescription }}
                      />
                    )}

                    <div className="flex items-center text-sm text-gray-500 space-x-4">
                      <div className="flex items-center">
                        <CalendarIcon className="h-4 w-4 mr-1" />
                        <span>Posted: {formatDate(job.createdAt)}</span>
                      </div>
                      {job.postingEnd && (
                        <div className="flex items-center">
                          <ClockIcon className="h-4 w-4 mr-1" />
                          <span>Deadline: {formatDate(job.postingEnd)}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="ml-6 flex flex-col space-y-2">
                    {appliedJobs.has(job.id) ? (
                      <Button
                        disabled
                        className="whitespace-nowrap bg-green-100 text-green-800 border-green-200"
                      >
                        ✓ Applied
                      </Button>
                    ) : (
                      <Button
                        onClick={() => handleApply(job.id)}
                        className="whitespace-nowrap"
                      >
                        Apply Now
                      </Button>
                    )}
                    <Button
                      variant="outline"
                      onClick={() => navigate(`/employee/jobs/${job.id}`)}
                      className="whitespace-nowrap"
                    >
                      View Details
                    </Button>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default EmployeeJobListings;
