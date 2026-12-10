import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { interviewsAPI } from "../../../../api";
import { Button, Alert, Badge } from "../../../../components/shared";
import {
  ArrowLeftIcon,
  PencilIcon,
  TrashIcon,
  UserIcon,
  CalendarIcon,
  StarIcon,
  DocumentTextIcon,
} from "@heroicons/react/24/outline";

const InterviewResultsDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  useEffect(() => {
    fetchResult();
  }, [id]);

  const fetchResult = async () => {
    try {
      setLoading(true);
      const response = await interviewsAPI.getResultById(id);
      setResult(response.data);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to fetch interview result"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = () => {
    navigate(`/interviews/results/${id}/edit`);
  };

  const handleDelete = async () => {
    try {
      await interviewsAPI.deleteResult(id);
      navigate("/interviews");
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to delete interview result"
      );
    }
  };

  const handleBack = () => {
    navigate("/interviews");
  };

  const getDecisionBadge = (decision) => {
    const decisionConfig = {
      selected: { color: "green", text: "Selected" },
      not_selected: { color: "red", text: "Not Selected" },
      on_hold: { color: "yellow", text: "On Hold" },
      passed: { color: "green", text: "Passed" },
      failed: { color: "red", text: "Failed" },
      pending: { color: "yellow", text: "Pending" },
    };
    const config = decisionConfig[decision] || {
      color: "gray",
      text: decision,
    };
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

  if (!result) {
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
        <Alert color="red">Interview result not found</Alert>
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
            Interview Result Details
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
              {result.application?.firstName && result.application?.lastName
                ? `${result.application.firstName} ${result.application.lastName}`
                : "N/A"}
            </h2>
            <div className="flex space-x-2">
              {getDecisionBadge(result.decision)}
            </div>
          </div>
        </div>

        <div className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex items-start space-x-3">
              <UserIcon className="h-5 w-5 text-gray-400 mt-1" />
              <div>
                <h3 className="text-sm font-medium text-gray-500">Applicant</h3>
                <p className="text-sm text-gray-900">
                  {result.application?.firstName && result.application?.lastName
                    ? `${result.application.firstName} ${result.application.lastName}`
                    : "N/A"}
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <DocumentTextIcon className="h-5 w-5 text-gray-400 mt-1" />
              <div>
                <h3 className="text-sm font-medium text-gray-500">
                  Job Position
                </h3>
                <p className="text-sm text-gray-900">
                  {result.panel?.job?.title || "N/A"}
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <CalendarIcon className="h-5 w-5 text-gray-400 mt-1" />
              <div>
                <h3 className="text-sm font-medium text-gray-500">
                  Interview Date
                </h3>
                <p className="text-sm text-gray-900">
                  {result.panel?.interviewDate
                    ? new Date(result.panel.interviewDate).toLocaleDateString()
                    : "N/A"}
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <StarIcon className="h-5 w-5 text-gray-400 mt-1" />
              <div>
                <h3 className="text-sm font-medium text-gray-500">Score</h3>
                <p className="text-sm text-gray-900">{result.totalScore}/100</p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <CalendarIcon className="h-5 w-5 text-gray-400 mt-1" />
              <div>
                <h3 className="text-sm font-medium text-gray-500">Created</h3>
                <p className="text-sm text-gray-900">
                  {new Date(result.createdAt).toLocaleDateString()}
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <UserIcon className="h-5 w-5 text-gray-400 mt-1" />
              <div>
                <h3 className="text-sm font-medium text-gray-500">
                  Created By
                </h3>
                <p className="text-sm text-gray-900">
                  {result.creator?.firstName && result.creator?.lastName
                    ? `${result.creator.firstName} ${result.creator.lastName}`
                    : "N/A"}
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <StarIcon className="h-5 w-5 text-gray-400 mt-1" />
              <div>
                <h3 className="text-sm font-medium text-gray-500">
                  Overall Rating
                </h3>
                <p className="text-sm text-gray-900 capitalize">
                  {result.overallRating || "N/A"}
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <StarIcon className="h-5 w-5 text-gray-400 mt-1" />
              <div>
                <h3 className="text-sm font-medium text-gray-500">
                  Average Score
                </h3>
                <p className="text-sm text-gray-900">
                  {result.averageScore || "N/A"}
                </p>
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-medium text-gray-500 mb-2">
              Strengths
            </h3>
            <div className="bg-gray-50 rounded-md p-4">
              <p className="text-sm text-gray-900 whitespace-pre-wrap">
                {result.strengths || "N/A"}
              </p>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-medium text-gray-500 mb-2">
              Weaknesses
            </h3>
            <div className="bg-gray-50 rounded-md p-4">
              <p className="text-sm text-gray-900 whitespace-pre-wrap">
                {result.weaknesses || "N/A"}
              </p>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-medium text-gray-500 mb-2">
              Recommendations
            </h3>
            <div className="bg-gray-50 rounded-md p-4">
              <p className="text-sm text-gray-900 whitespace-pre-wrap">
                {result.recommendations || "N/A"}
              </p>
            </div>
          </div>

          {result.evalScores && (
            <div>
              <h3 className="text-sm font-medium text-gray-500 mb-2">
                Evaluation Scores
              </h3>
              <div className="bg-gray-50 rounded-md p-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {Object.entries(JSON.parse(result.evalScores)).map(
                    ([category, score]) => (
                      <div
                        key={category}
                        className="flex justify-between items-center"
                      >
                        <span className="text-sm font-medium text-gray-700 capitalize">
                          {category.replace(/_/g, " ")}:
                        </span>
                        <span className="text-sm text-gray-900 font-semibold">
                          {score}/100
                        </span>
                      </div>
                    )
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Application Information */}
          {result.application && (
            <div>
              <h3 className="text-sm font-medium text-gray-500 mb-2">
                Applicant Information
              </h3>
              <div className="bg-gray-50 rounded-md p-4">
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-600">
                      Full Name:
                    </span>
                    <span className="text-sm text-gray-700">
                      {result.application.firstName}{" "}
                      {result.application.lastName}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-600">
                      Email:
                    </span>
                    <span className="text-sm text-gray-700">
                      {result.application.email}
                    </span>
                  </div>
                  {result.application.phone && (
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium text-gray-600">
                        Phone:
                      </span>
                      <span className="text-sm text-gray-700">
                        {result.application.phone}
                      </span>
                    </div>
                  )}
                  {result.application.nationalId && (
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium text-gray-600">
                        National ID:
                      </span>
                      <span className="text-sm text-gray-700">
                        {result.application.nationalId}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Panel Information */}
          {result.panel && (
            <div>
              <h3 className="text-sm font-medium text-gray-500 mb-2">
                Interview Panel
              </h3>
              <div className="bg-gray-50 rounded-md p-4">
                <div className="space-y-4">
                  <div>
                    <h4 className="text-sm font-semibold text-gray-700 mb-2">
                      Panel Name: {result.panel.panelName}
                    </h4>
                  </div>

                  {/* Internal Interviewers */}
                  {result.panel.internalInterviewers &&
                    result.panel.internalInterviewers.length > 0 && (
                      <div>
                        <h5 className="text-sm font-medium text-gray-600 mb-2">
                          Internal Interviewers:
                        </h5>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                          {result.panel.internalInterviewers.map(
                            (interviewer, index) => (
                              <div
                                key={index}
                                className="flex items-center space-x-2"
                              >
                                <UserIcon className="h-4 w-4 text-gray-400" />
                                <span className="text-sm text-gray-700">
                                  {interviewer.name || interviewer}
                                </span>
                              </div>
                            )
                          )}
                        </div>
                      </div>
                    )}

                  {/* External Interviewers */}
                  {result.panel.externalInterviewers &&
                    result.panel.externalInterviewers.length > 0 && (
                      <div>
                        <h5 className="text-sm font-medium text-gray-600 mb-2">
                          External Interviewers:
                        </h5>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                          {result.panel.externalInterviewers.map(
                            (interviewer, index) => (
                              <div
                                key={index}
                                className="flex items-center space-x-2"
                              >
                                <UserIcon className="h-4 w-4 text-gray-400" />
                                <span className="text-sm text-gray-700">
                                  {interviewer.name || interviewer}
                                </span>
                              </div>
                            )
                          )}
                        </div>
                      </div>
                    )}

                  {/* Panel Location */}
                  {result.panel.interviewLocation && (
                    <div>
                      <h5 className="text-sm font-medium text-gray-600 mb-2">
                        Interview Location:
                      </h5>
                      <p className="text-sm text-gray-700">
                        {result.panel.interviewLocation}
                      </p>
                    </div>
                  )}

                  {/* Total Interviewers */}
                  {result.panel.totalInterviewers && (
                    <div>
                      <h5 className="text-sm font-medium text-gray-600 mb-2">
                        Total Interviewers:
                      </h5>
                      <p className="text-sm text-gray-700">
                        {result.panel.totalInterviewers}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {result.notes && (
            <div>
              <h3 className="text-sm font-medium text-gray-500 mb-2">Notes</h3>
              <div className="bg-gray-50 rounded-md p-4">
                <p className="text-sm text-gray-900 whitespace-pre-wrap">
                  {result.notes}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3 text-center">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                Delete Interview Result
              </h3>
              <p className="text-sm text-gray-500 mb-6">
                Are you sure you want to delete the interview result for "
                {result.application?.firstName && result.application?.lastName
                  ? `${result.application.firstName} ${result.application.lastName}`
                  : "N/A"}
                "? This action cannot be undone.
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

export default InterviewResultsDetail;
