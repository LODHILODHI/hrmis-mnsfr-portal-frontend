import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Card, Button, Badge } from "../../components/shared";
import { applicationsAPI } from "../../api";
import { 
  BriefcaseIcon, 
  CalendarIcon,
  ClockIcon,
  BuildingOfficeIcon,
  EyeIcon,
  DocumentTextIcon
} from "@heroicons/react/24/outline";
import { toast } from "react-hot-toast";
import { Input } from "../../components/shared";
const EmployeeApplications = () => {
  const navigate = useNavigate();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filters, setFilters] = useState({
    status: ""
  });

  useEffect(() => {
    fetchApplications();
  }, [filters]);

  const fetchApplications = async () => {
    setLoading(true);
    try {
      const response = await applicationsAPI.getMyApplications(filters);
      console.log("Applications API Response:", response); // Debug log
      setApplications(response.data?.applications || []);
    } catch (err) {
      console.error("Error fetching applications:", err);
      setError("Failed to load your applications");
      toast.error("Failed to load your applications");
    } finally {
      setLoading(false);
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
      pending: "bg-yellow-100 text-yellow-800",
      reviewed: "bg-blue-100 text-blue-800",
      shortlisted: "bg-green-100 text-green-800",
      rejected: "bg-red-100 text-red-800",
      hired: "bg-purple-100 text-purple-800",
    };
    return colors[status] || "bg-gray-100 text-gray-800";
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "pending":
        return "⏳";
      case "reviewed":
        return "👀";
      case "shortlisted":
        return "✅";
      case "rejected":
        return "❌";
      case "hired":
        return "🎉";
      default:
        return "📄";
    }
  };

  const handleViewDetails = (applicationId) => {
    navigate(`/employee/applications/${applicationId}`);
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
            <h1 className="text-2xl font-bold text-gray-900">My Job Applications</h1>
            <p className="text-gray-600 mt-1">
              Track the status of your internal job applications
            </p>
          </div>
          <div className="flex items-center space-x-2 text-sm text-gray-500">
            <DocumentTextIcon className="h-5 w-5" />
            <span>{applications.length} Applications</span>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white shadow rounded-lg p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Status
            </label>
            <select
              value={filters.status}
              onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="reviewed">Reviewed</option>
              <option value="shortlisted">Shortlisted</option>
              <option value="rejected">Rejected</option>
              <option value="hired">Hired</option>
            </select>
          </div>
          <div className="flex items-end">
            <Button
              variant="outline"
              onClick={() => navigate("/employee/jobs")}
              className="w-full"
            >
              <BriefcaseIcon className="h-4 w-4 mr-2" />
              Browse Jobs
            </Button>
          </div>
        </div>
      </div>

      {/* Error State */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-700">{error}</p>
        </div>
      )}

      {/* Applications List */}
      {applications.length === 0 ? (
        <div className="text-center py-12">
          <DocumentTextIcon className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">No applications found</h3>
          <p className="mt-1 text-sm text-gray-500">
            You haven't applied for any internal positions yet.
          </p>
          <div className="mt-6">
            <Button onClick={() => navigate("/employee/jobs")}>
              Browse Available Jobs
            </Button>
          </div>
        </div>
      ) : (
        <div className="grid gap-6">
          {applications.map((application) => (
            <Card key={application.id} className="hover:shadow-lg transition-shadow">
              <div className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <h3 className="text-xl font-semibold text-gray-900">
                        {application.job?.title}
                      </h3>
                      <Badge className={getStatusColor(application.status)}>
                        <span className="mr-1">{getStatusIcon(application.status)}</span>
                        {application.status}
                      </Badge>
                      <Badge className="bg-blue-100 text-blue-800">
                        {application.job?.type}
                      </Badge>
                    </div>
                    
                    <div className="flex items-center text-sm text-gray-600 mb-3">
                      <BuildingOfficeIcon className="h-4 w-4 mr-2" />
                      <span>{application.job?.inventory?.department?.name || 'N/A'}</span>
                    </div>

                    {application.job?.jobDescription && (
                      <div 
                        className="text-gray-600 mb-4 line-clamp-3 prose prose-sm max-w-none"
                        dangerouslySetInnerHTML={{ __html: application.job.jobDescription }}
                      />
                    )}

                    <div className="flex items-center text-sm text-gray-500 space-x-4">
                      <div className="flex items-center">
                        <CalendarIcon className="h-4 w-4 mr-1" />
                        <span>Applied: {formatDate(application.createdAt)}</span>
                      </div>
                      {application.job?.postingEnd && (
                        <div className="flex items-center">
                          <ClockIcon className="h-4 w-4 mr-1" />
                          <span>Deadline: {formatDate(application.job.postingEnd)}</span>
                        </div>
                      )}
                      {application.reviewedAt && (
                        <div className="flex items-center">
                          <ClockIcon className="h-4 w-4 mr-1" />
                          <span>Reviewed: {formatDate(application.reviewedAt)}</span>
                        </div>
                      )}
                    </div>

                    {application.reviewNotes && (
                      <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                        <p className="text-sm text-gray-700">
                          <strong>Review Notes:</strong> {application.reviewNotes}
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="ml-6 flex flex-col space-y-2">
                    <Button
                      onClick={() => handleViewDetails(application.id)}
                      className="whitespace-nowrap flex items-center"
                    >
                      <EyeIcon className="h-4 w-4 mr-2" />
                      View Details
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => navigate(`/employee/jobs/${application.job?.id}`)}
                      className="whitespace-nowrap"
                    >
                      View Job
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

export default EmployeeApplications;
