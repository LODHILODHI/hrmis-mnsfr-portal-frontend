import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { usePermissions } from "../../../hooks/usePermissions";
import {
  Card,
  Button,
  Table,
  Badge,
  Modal,
  Alert,
  Input,
  Select,
} from "../../../components/shared";
import {
  EyeIcon,
  PencilIcon,
  TrashIcon,
  PlusIcon,
  DocumentArrowDownIcon,
  EnvelopeIcon,
} from "@heroicons/react/24/outline";
import { offerLettersAPI } from "../../../api";

const OffersIndex = () => {
  const navigate = useNavigate();
  const { hasPermission } = usePermissions();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    fetchApplications();
  }, [currentPage, search, statusFilter]);

  const fetchApplications = async () => {
    try {
      setLoading(true);
      const params = {
        page: currentPage,
        limit: 10,
        search: search || undefined,
        status: statusFilter !== "all" ? statusFilter : undefined,
      };

      const response = await offerLettersAPI.getApplicationsWithOffers(params);
      console.log("Offer letters API response:", response);
      console.log("Response data:", response.data);
      console.log("Response data type:", typeof response.data);
      console.log("Is array:", Array.isArray(response.data));

      // Ensure we have valid data
      if (response.data && Array.isArray(response.data)) {
        console.log("Setting applications:", response.data);
        setApplications(response.data);
        setTotal(response.total || response.data.length);
        setTotalPages(response.totalPages || 1);
      } else {
        console.error("Invalid response format:", response);
        setApplications([]);
        setTotal(0);
        setTotalPages(1);
      }
    } catch (err) {
      setError("Failed to fetch applications with offer letters");
      console.error("Error fetching applications:", err);
      setApplications([]);
      setTotal(0);
      setTotalPages(1);
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadOfferLetter = async (applicationId) => {
    try {
      const blob = await offerLettersAPI.downloadOfferLetter(applicationId);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `offer-letter-${applicationId}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      toast.success("Offer letter downloaded successfully!");
    } catch (err) {
      const errorMessage = "Failed to download offer letter";
      setError(errorMessage);
      toast.error(errorMessage);
      console.error("Error downloading offer letter:", err);
    }
  };

  const handleUpdateStatus = async (applicationId, newStatus) => {
    try {
      await offerLettersAPI.updateOfferStatus(applicationId, newStatus);
      toast.success(
        `Offer status updated to ${newStatus.replace("_", " ")} successfully!`
      );
      fetchApplications(); // Refresh the list
    } catch (err) {
      const errorMessage = "Failed to update offer status";
      setError(errorMessage);
      toast.error(errorMessage);
      console.error("Error updating offer status:", err);
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      offer_letter_issued: { color: "blue", text: "Offer Letter Issued" },
      offer_accepted: { color: "green", text: "Offer Accepted" },
      offer_declined: { color: "red", text: "Offer Declined" },
    };

    const config = statusConfig[status] || { color: "gray", text: status };
    return <Badge color={config.color}>{config.text}</Badge>;
  };

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString();
  };

  const columns = [
    {
      key: "applicantName",
      label: "Applicant",
      render: (application) => {
        if (!application) return <div>N/A</div>;
        return (
          <div>
            <div className="font-medium">{`${application.firstName || "N/A"} ${
              application.lastName || "N/A"
            }`}</div>
            <div className="text-sm text-gray-500">
              {application.email || "N/A"}
            </div>
          </div>
        );
      },
    },
    {
      key: "jobTitle",
      label: "Job Title",
      render: (application) => {
        if (!application) return "N/A";
        return application.job?.title || "N/A";
      },
    },
    {
      key: "status",
      label: "Status",
      render: (application) => {
        if (!application) return <Badge color="gray">N/A</Badge>;
        return getStatusBadge(application.status);
      },
    },
    {
      key: "offerLetterSentAt",
      label: "Offer Sent Date",
      render: (application) => {
        if (!application) return "N/A";
        return formatDate(application.offerLetterSentAt);
      },
    },
    {
      key: "actions",
      label: "Actions",
      render: (application) => {
        if (!application) return <div>N/A</div>;
        
        const canView = hasPermission('job_management', 'read');
        const canAction = hasPermission('job_management', 'action');
        
        return (
          <div className="flex space-x-2">
            {canView && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => navigate(`/applications/${application.id}`)}
                title="View Application Details"
              >
                <EyeIcon className="h-4 w-4" />
              </Button>
            )}
            {canAction && application.offerLetterUrl && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleDownloadOfferLetter(application.id)}
                title="Download Offer Letter"
              >
                <DocumentArrowDownIcon className="h-4 w-4" />
              </Button>
            )}
            {canAction && application.status === "offer_letter_issued" && (
              <>
                <Button
                  size="sm"
                  variant="outline"
                  color="green"
                  onClick={() =>
                    handleUpdateStatus(application.id, "offer_accepted")
                  }
                  title="Accept Offer"
                >
                  Accept
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  color="red"
                  onClick={() =>
                    handleUpdateStatus(application.id, "offer_declined")
                  }
                  title="Decline Offer"
                >
                  Decline
                </Button>
              </>
            )}
          </div>
        );
      },
    },
  ];

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-900">Offer Letters</h1>
        </div>
        <Card>
          <div className="p-6">
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
              <p className="text-gray-500 mt-2">
                Loading applications with offer letters...
              </p>
            </div>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Offer Letters</h1>
      </div>

      {error && (
        <Alert color="red" onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {/* Filters */}
      <Card>
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Input
              label="Search Applicants"
              value={search}
              onChange={(value) => setSearch(value)}
              placeholder="Search by name or email..."
            />
            <Select
              label="Status Filter"
              value={statusFilter}
              onChange={(value) => setStatusFilter(value)}
              options={[
                { value: "all", label: "All Statuses" },
                { value: "offer_letter_issued", label: "Offer Letter Issued" },
                { value: "offer_accepted", label: "Offer Accepted" },
                { value: "offer_declined", label: "Offer Declined" },
              ]}
            />
          </div>
        </div>
      </Card>

      <Card>
        <div className="p-6">
          {applications.length === 0 ? (
            <div className="text-center py-12">
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                No Applications with Offer Letters Found
              </h3>
              <p className="text-gray-500 mb-4">
                Applications with offer letters will appear here.
              </p>
            </div>
          ) : (
            <>
              {console.log("Rendering table with applications:", applications)}
              {console.log("Applications length:", applications.length)}
              <Table columns={columns} data={applications} />

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex justify-between items-center mt-6">
                  <div className="text-sm text-gray-700">
                    Showing {(currentPage - 1) * 10 + 1} to{" "}
                    {Math.min(currentPage * 10, total)} of {total} results
                  </div>
                  <div className="flex space-x-2">
                    <Button
                      variant="outline"
                      disabled={currentPage === 1}
                      onClick={() => setCurrentPage(currentPage - 1)}
                    >
                      Previous
                    </Button>
                    <Button
                      variant="outline"
                      disabled={currentPage === totalPages}
                      onClick={() => setCurrentPage(currentPage + 1)}
                    >
                      Next
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </Card>
    </div>
  );
};

export default OffersIndex;
