import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { shortlistsAPI } from "../../../api";
import { Button, Alert, Badge } from "../../../components/shared";
import {
  ArrowLeftIcon,
  PencilIcon,
  TrashIcon,
  UserIcon,
  BriefcaseIcon,
  CalendarIcon,
  ClockIcon,
  MapPinIcon,
  DocumentTextIcon,
} from "@heroicons/react/24/outline";

const ShortlistsDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const [shortlist, setShortlist] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  useEffect(() => {
    fetchShortlist();
  }, [id]);

  const fetchShortlist = async () => {
    try {
      setLoading(true);
      const response = await shortlistsAPI.getById(id);
      setShortlist(response.data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch shortlist");
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = () => {
    navigate(`/shortlists/${id}/edit`);
  };

  const handleDelete = async () => {
    try {
      await shortlistsAPI.delete(id);
      navigate("/shortlists");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete shortlist");
    }
  };

  const handleCancelShortlist = async () => {
    try {
      await shortlistsAPI.cancel(id, "Cancelled by user");
      fetchShortlist();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to cancel shortlist");
    }
  };

  const handleBack = () => {
    navigate("/shortlists");
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      shortlisted: { color: "green", text: "Shortlisted" },
      pending: { color: "yellow", text: "Pending" },
      reviewed: { color: "blue", text: "Reviewed" },
      rejected: { color: "red", text: "Rejected" },
      hired: { color: "purple", text: "Hired" },
    };
    const config = statusConfig[status] || { color: "gray", text: status };
    return <Badge color={config.color}>{config.text}</Badge>;
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-2 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div className="flex items-center space-x-4">
          <Button
            variant="outline"
            size="sm"
            onClick={handleBack}
            className="flex items-center"
          >
            <ArrowLeftIcon className="h-4 w-4 mr-2" />
            Back to List
          </Button>
        </div>
        <Alert color="red" onClose={() => setError(null)}>
          {error}
        </Alert>
      </div>
    );
  }

  if (!shortlist) {
    return (
      <div className="space-y-6">
        <div className="flex items-center space-x-4">
          <Button
            variant="outline"
            size="sm"
            onClick={handleBack}
            className="flex items-center"
          >
            <ArrowLeftIcon className="h-4 w-4 mr-2" />
            Back to List
          </Button>
        </div>
        <Alert color="red">Shortlist not found</Alert>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Button
            variant="outline"
            size="sm"
            onClick={handleBack}
            className="flex items-center"
          >
            <ArrowLeftIcon className="h-4 w-4 mr-2" />
            Back to List
          </Button>
          <h1 className="text-2xl font-bold text-gray-900">
            Shortlist Details
          </h1>
        </div>
        <div className="flex space-x-2">
          <Button
            variant="outline"
            onClick={handleEdit}
            className="flex items-center"
          >
            <PencilIcon className="h-4 w-4 mr-2" />
            Edit
          </Button>
          {shortlist.status === "active" && (
            <Button
              variant="outline"
              color="red"
              onClick={handleCancelShortlist}
              className="flex items-center"
            >
              Cancel Shortlist
            </Button>
          )}
          <Button
            variant="outline"
            color="red"
            onClick={() => setShowDeleteModal(true)}
            className="flex items-center"
          >
            <TrashIcon className="h-4 w-4 mr-2" />
            Delete
          </Button>
        </div>
      </div>

      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-medium text-gray-900">
              {shortlist.firstName} {shortlist.lastName}
            </h2>
            <div className="flex space-x-2">
              {getStatusBadge(shortlist.status)}
            </div>
          </div>
        </div>

        <div className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex items-start space-x-3">
              <UserIcon className="h-5 w-5 text-gray-400 mt-1" />
              <div>
                <h3 className="text-sm font-medium text-gray-500">
                  Applicant Name
                </h3>
                <p className="text-sm text-gray-900">
                  {shortlist.firstName} {shortlist.lastName}
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <BriefcaseIcon className="h-5 w-5 text-gray-400 mt-1" />
              <div>
                <h3 className="text-sm font-medium text-gray-500">
                  Job Position
                </h3>
                <p className="text-sm text-gray-900">
                  {shortlist.job?.title || "N/A"}
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <CalendarIcon className="h-5 w-5 text-gray-400 mt-1" />
              <div>
                <h3 className="text-sm font-medium text-gray-500">
                  Shortlisted On
                </h3>
                <p className="text-sm text-gray-900">
                  {shortlist.reviewedAt
                    ? new Date(shortlist.reviewedAt).toLocaleDateString()
                    : "Not specified"}
                </p>
              </div>
            </div>

            {shortlist.interviewDate && (
              <div className="flex items-start space-x-3">
                <CalendarIcon className="h-5 w-5 text-gray-400 mt-1" />
                <div>
                  <h3 className="text-sm font-medium text-gray-500">
                    Interview Date
                  </h3>
                  <p className="text-sm text-gray-900">
                    {new Date(shortlist.interviewDate).toLocaleDateString()}
                  </p>
                </div>
              </div>
            )}

            {shortlist.interviewTime && (
              <div className="flex items-start space-x-3">
                <ClockIcon className="h-5 w-5 text-gray-400 mt-1" />
                <div>
                  <h3 className="text-sm font-medium text-gray-500">
                    Interview Time
                  </h3>
                  <p className="text-sm text-gray-900">
                    {shortlist.interviewTime}
                  </p>
                </div>
              </div>
            )}

            {shortlist.interviewLocation && (
              <div className="flex items-start space-x-3">
                <MapPinIcon className="h-5 w-5 text-gray-400 mt-1" />
                <div>
                  <h3 className="text-sm font-medium text-gray-500">
                    Interview Location
                  </h3>
                  <p className="text-sm text-gray-900">
                    {shortlist.interviewLocation}
                  </p>
                </div>
              </div>
            )}

            <div className="flex items-start space-x-3">
              <UserIcon className="h-5 w-5 text-gray-400 mt-1" />
              <div>
                <h3 className="text-sm font-medium text-gray-500">
                  Reviewed By
                </h3>
                <p className="text-sm text-gray-900">
                  {shortlist.reviewer?.firstName}{" "}
                  {shortlist.reviewer?.lastName || "Not specified"}
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <DocumentTextIcon className="h-5 w-5 text-gray-400 mt-1" />
              <div>
                <h3 className="text-sm font-medium text-gray-500">
                  Review Notes
                </h3>
                <p className="text-sm text-gray-900">
                  {shortlist.reviewNotes || "No notes provided"}
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <CalendarIcon className="h-5 w-5 text-gray-400 mt-1" />
              <div>
                <h3 className="text-sm font-medium text-gray-500">Created</h3>
                <p className="text-sm text-gray-900">
                  {new Date(shortlist.createdAt).toLocaleDateString()}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3 text-center">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                Delete Shortlist
              </h3>
              <p className="text-sm text-gray-500 mb-6">
                Are you sure you want to delete the shortlist for "
                {shortlist.firstName} {shortlist.lastName}"? This action cannot
                be undone.
              </p>
              <div className="flex justify-center space-x-3">
                <Button
                  variant="outline"
                  onClick={() => setShowDeleteModal(false)}
                >
                  Cancel
                </Button>
                <Button color="red" onClick={handleDelete}>
                  Delete
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ShortlistsDetail;
