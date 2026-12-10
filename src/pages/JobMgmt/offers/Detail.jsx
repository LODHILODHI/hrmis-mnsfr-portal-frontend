import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Card, Button, Badge, Modal, Alert } from "../../../components/shared";
import { ArrowLeftIcon, PencilIcon, TrashIcon, DocumentArrowDownIcon } from "@heroicons/react/24/outline";
import { offersAPI } from "../../../api";

const OfferDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [offer, setOffer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  useEffect(() => {
    fetchOffer();
  }, [id]);

  const fetchOffer = async () => {
    try {
      setLoading(true);
      const response = await offersAPI.getById(id);
      setOffer(response.data);
    } catch (err) {
      setError("Failed to fetch offer details");
      console.error("Error fetching offer:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    try {
      await offersAPI.delete(id);
      navigate("/offers");
    } catch (err) {
      setError("Failed to delete offer");
      console.error("Error deleting offer:", err);
    }
  };

  const handleStatusUpdate = async (newStatus) => {
    try {
      setUpdatingStatus(true);
      await offersAPI.update(id, { status: newStatus });
      setOffer(prev => ({ ...prev, status: newStatus }));
    } catch (err) {
      setError("Failed to update status");
      console.error("Error updating status:", err);
    } finally {
      setUpdatingStatus(false);
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      draft: { color: "gray", text: "Draft" },
      sent: { color: "blue", text: "Sent" },
      accepted: { color: "green", text: "Accepted" },
      declined: { color: "red", text: "Declined" },
      expired: { color: "yellow", text: "Expired" }
    };

    const config = statusConfig[status] || { color: "gray", text: status };
    return <Badge color={config.color}>{config.text}</Badge>;
  };

  const getTypeBadge = (type) => {
    const typeConfig = {
      permanent: { color: "blue", text: "Permanent" },
      contract: { color: "purple", text: "Contract" },
      temporary: { color: "orange", text: "Temporary" },
      internship: { color: "green", text: "Internship" }
    };

    const config = typeConfig[type] || { color: "gray", text: type };
    return <Badge color={config.color}>{config.text}</Badge>;
  };

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString();
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center space-x-4">
          <Button
            variant="outline"
            onClick={() => navigate("/offers")}
          >
            <ArrowLeftIcon className="h-5 w-5 mr-2" />
            Back to Offers
          </Button>
          <h1 className="text-2xl font-bold text-gray-900">Offer Letter Details</h1>
        </div>
        <Card>
          <div className="p-6">
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
              <p className="text-gray-500 mt-2">Loading offer details...</p>
            </div>
          </div>
        </Card>
      </div>
    );
  }

  if (!offer) {
    return (
      <div className="space-y-6">
        <div className="flex items-center space-x-4">
          <Button
            variant="outline"
            onClick={() => navigate("/offers")}
          >
            <ArrowLeftIcon className="h-5 w-5 mr-2" />
            Back to Offers
          </Button>
          <h1 className="text-2xl font-bold text-gray-900">Offer Letter Details</h1>
        </div>
        <Card>
          <div className="p-6">
            <div className="text-center py-12">
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Offer Letter Not Found
              </h3>
              <p className="text-gray-500">
                The offer letter you're looking for doesn't exist or has been removed.
              </p>
            </div>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Button
            variant="outline"
            onClick={() => navigate("/offers")}
          >
            <ArrowLeftIcon className="h-5 w-5 mr-2" />
            Back to Offers
          </Button>
          <h1 className="text-2xl font-bold text-gray-900">Offer Letter Details</h1>
        </div>
        <div className="flex space-x-3">
          <Button
            variant="outline"
            onClick={() => navigate(`/offers/${id}/edit`)}
          >
            <PencilIcon className="h-5 w-5 mr-2" />
            Edit
          </Button>
          <Button
            variant="outline"
            color="red"
            onClick={() => setDeleteModalOpen(true)}
          >
            <TrashIcon className="h-5 w-5 mr-2" />
            Delete
          </Button>
        </div>
      </div>

      {error && (
        <Alert color="red" onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Details */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-gray-900">Offer Information</h2>
                <div className="flex space-x-2">
                  {getStatusBadge(offer.status)}
                  {getTypeBadge(offer.type)}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Offer Number
                  </label>
                  <p className="text-gray-900">{offer.offerNumber}</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Applicant
                  </label>
                  <p className="text-gray-900">{offer.applicantName}</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Job Title
                  </label>
                  <p className="text-gray-900">{offer.jobTitle}</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Salary
                  </label>
                  <p className="text-gray-900">{offer.salary}</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Start Date
                  </label>
                  <p className="text-gray-900">{formatDate(offer.startDate)}</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    End Date
                  </label>
                  <p className="text-gray-900">{formatDate(offer.endDate) || "N/A"}</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Probation Period
                  </label>
                  <p className="text-gray-900">{offer.probationPeriod}</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Created Date
                  </label>
                  <p className="text-gray-900">{formatDate(offer.createdAt)}</p>
                </div>
              </div>
            </div>
          </Card>

          {offer.benefits && (
            <Card>
              <div className="p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Benefits</h3>
                <p className="text-gray-700 whitespace-pre-wrap">{offer.benefits}</p>
              </div>
            </Card>
          )}

          {offer.terms && (
            <Card>
              <div className="p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Terms & Conditions</h3>
                <p className="text-gray-700 whitespace-pre-wrap">{offer.terms}</p>
              </div>
            </Card>
          )}

          {offer.notes && (
            <Card>
              <div className="p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Notes</h3>
                <p className="text-gray-700 whitespace-pre-wrap">{offer.notes}</p>
              </div>
            </Card>
          )}
        </div>

        {/* Actions Sidebar */}
        <div className="space-y-6">
          <Card>
            <div className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Actions</h3>
              
              <div className="space-y-3">
                <Button
                  fullWidth
                  variant="outline"
                  onClick={() => handleStatusUpdate("sent")}
                  loading={updatingStatus}
                  disabled={offer.status === "sent"}
                >
                  Send Offer
                </Button>

                <Button
                  fullWidth
                  variant="outline"
                  onClick={() => handleStatusUpdate("accepted")}
                  loading={updatingStatus}
                  disabled={offer.status === "accepted"}
                >
                  Mark as Accepted
                </Button>

                <Button
                  fullWidth
                  variant="outline"
                  onClick={() => handleStatusUpdate("declined")}
                  loading={updatingStatus}
                  disabled={offer.status === "declined"}
                >
                  Mark as Declined
                </Button>

                <Button
                  fullWidth
                  variant="outline"
                  onClick={() => handleStatusUpdate("expired")}
                  loading={updatingStatus}
                  disabled={offer.status === "expired"}
                >
                  Mark as Expired
                </Button>

                <Button
                  fullWidth
                  variant="outline"
                >
                  <DocumentArrowDownIcon className="h-5 w-5 mr-2" />
                  Download PDF
                </Button>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        title="Delete Offer Letter"
      >
        <div className="p-6">
          <p className="text-gray-600 mb-6">
            Are you sure you want to delete the offer letter "{offer.offerNumber}"? 
            This action cannot be undone.
          </p>
          <div className="flex justify-end space-x-3">
            <Button
              variant="outline"
              onClick={() => setDeleteModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              color="red"
              onClick={handleDelete}
            >
              Delete
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default OfferDetail;
