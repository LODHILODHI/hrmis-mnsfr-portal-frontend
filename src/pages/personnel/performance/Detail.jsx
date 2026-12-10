import React, { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { toast } from "react-hot-toast";
import {
  ArrowLeftIcon,
  PencilIcon,
  TrashIcon,
  StarIcon,
  UserIcon,
  CalendarIcon,
  CheckCircleIcon,
  XCircleIcon,
  ClockIcon,
  DocumentTextIcon,
} from "@heroicons/react/24/outline";
import { performanceAPI } from "../../../api/performance";
import { LoadingSpinner, ConfirmDialog , Input, TextArea } from "../../../components/shared";

const PerformanceDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const [performance, setPerformance] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleteDialog, setDeleteDialog] = useState({
    show: false,
    performance: null,
  });

  useEffect(() => {
    fetchPerformance();
  }, [id]);

  const fetchPerformance = async () => {
    try {
      setLoading(true);
      const response = await performanceAPI.getPerformance(id);
      setPerformance(response.data.performance);
    } catch (error) {
      toast.error("Failed to fetch performance details");
      console.error("Error fetching performance:", error);
      navigate("/personnel/performance");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteDialog.performance) return;

    try {
      await performanceAPI.deletePerformance(deleteDialog.performance.id);
      toast.success("Performance record deleted successfully");
      navigate("/personnel/performance");
    } catch (error) {
      toast.error("Failed to delete performance record");
      console.error("Error deleting performance:", error);
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      draft: {
        color: "bg-gray-100 text-gray-800",
        label: "Draft",
        icon: DocumentTextIcon,
      },
      pending: {
        color: "bg-yellow-100 text-yellow-800",
        label: "Pending",
        icon: ClockIcon,
      },
      in_progress: {
        color: "bg-blue-100 text-blue-800",
        label: "In Progress",
        icon: ClockIcon,
      },
      completed: {
        color: "bg-green-100 text-green-800",
        label: "Completed",
        icon: CheckCircleIcon,
      },
      approved: {
        color: "bg-green-100 text-green-800",
        label: "Approved",
        icon: CheckCircleIcon,
      },
      cancelled: {
        color: "bg-red-100 text-red-800",
        label: "Cancelled",
        icon: XCircleIcon,
      },
    };
    const config = statusConfig[status] || statusConfig.draft;
    const Icon = config.icon;
    return (
      <span
        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.color}`}
      >
        <Icon className="h-4 w-4 mr-1" />
        {config.label}
      </span>
    );
  };

  const renderStars = (rating) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <StarIcon
          key={i}
          className={`h-5 w-5 ${
            i <= rating ? "text-yellow-400 fill-current" : "text-gray-300"
          }`}
        />
      );
    }
    return stars;
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <LoadingSpinner />
      </div>
    );
  }

  if (!performance) {
    return (
      <div className="text-center py-12">
        <h3 className="text-lg font-medium text-gray-900">
          Performance record not found
        </h3>
        <p className="mt-2 text-sm text-gray-500">
          The performance record you're looking for doesn't exist.
        </p>
        <Link
          to="/personnel/performance"
          className="mt-4 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
        >
          <ArrowLeftIcon className="h-4 w-4 mr-2" />
          Back to Performance
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <Link
                to="/personnel/performance"
                className="mr-4 p-2 text-gray-400 hover:text-gray-600"
              >
                <ArrowLeftIcon className="h-5 w-5" />
              </Link>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  Performance Review
                </h1>
                <p className="mt-2 text-gray-600">
                  {performance.employee?.firstName}{" "}
                  {performance.employee?.lastName} - {performance.reviewPeriod}
                </p>
              </div>
            </div>
            <div className="flex space-x-3">
              <Link
                to={`/personnel/performance/${performance.id}/edit`}
                className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                <PencilIcon className="h-4 w-4 mr-2" />
                Edit
              </Link>
              <button
                onClick={() => setDeleteDialog({ show: true, performance })}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
              >
                <TrashIcon className="h-4 w-4 mr-2" />
                Delete
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Employee Information */}
            <div className="bg-white shadow rounded-lg">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-medium text-gray-900 flex items-center">
                  <UserIcon className="h-5 w-5 mr-2" />
                  Employee Information
                </h3>
              </div>
              <div className="px-6 py-4">
                <dl className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2">
                  <div>
                    <dt className="text-sm font-medium text-gray-500">
                      Employee Name
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      {performance.employee?.firstName}{" "}
                      {performance.employee?.lastName}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-500">
                      Employee ID
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      {performance.employee?.employeeId || "N/A"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-500">
                      Department
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      {performance.employee?.department?.name || "N/A"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-500">
                      Position
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      {performance.employee?.position || "N/A"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-500">
                      Email
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      {performance.employee?.email || "N/A"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-500">
                      Reviewer
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      {performance.reviewer ? 
                        `${performance.reviewer.firstName} ${performance.reviewer.lastName}` : 
                        "N/A"}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>

            {/* Performance Details */}
            <div className="bg-white shadow rounded-lg">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-medium text-gray-900 flex items-center">
                  <StarIcon className="h-5 w-5 mr-2" />
                  Performance Details
                </h3>
              </div>
              <div className="px-6 py-4">
                <dl className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2">
                  <div>
                    <dt className="text-sm font-medium text-gray-500">
                      Review Period
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      {performance.reviewPeriod || "N/A"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-500">
                      Review Type
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      {performance.reviewType ? 
                        performance.reviewType.charAt(0).toUpperCase() + performance.reviewType.slice(1).replace('_', ' ') : 
                        "N/A"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-500">
                      Status
                    </dt>
                    <dd className="mt-1">
                      {getStatusBadge(performance.status)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-500">
                      Review Date
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900 flex items-center">
                      <CalendarIcon className="h-4 w-4 mr-1" />
                      {performance.reviewDate
                        ? new Date(performance.reviewDate).toLocaleDateString()
                        : "N/A"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-500">
                      Overall Rating
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      <div className="flex items-center">
                        {renderStars(performance.overallRating || 0)}
                        <span className="ml-2 text-sm text-gray-600">
                          ({performance.overallRating || 0}/5)
                        </span>
                      </div>
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-500">
                      Confidential
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      {performance.isConfidential ? "Yes" : "No"}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>

            {/* Performance Metrics */}
            <div className="bg-white shadow rounded-lg">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-medium text-gray-900 flex items-center">
                  <StarIcon className="h-5 w-5 mr-2" />
                  Performance Metrics
                </h3>
              </div>
              <div className="px-6 py-4">
                <dl className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2">
                  <div>
                    <dt className="text-sm font-medium text-gray-500">
                      Job Knowledge
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      <div className="flex items-center">
                        {renderStars(performance.jobKnowledge || 0)}
                        <span className="ml-2 text-sm text-gray-600">
                          ({performance.jobKnowledge || 0}/5)
                        </span>
                      </div>
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-500">
                      Quality of Work
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      <div className="flex items-center">
                        {renderStars(performance.qualityOfWork || 0)}
                        <span className="ml-2 text-sm text-gray-600">
                          ({performance.qualityOfWork || 0}/5)
                        </span>
                      </div>
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-500">
                      Communication
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      <div className="flex items-center">
                        {renderStars(performance.communication || 0)}
                        <span className="ml-2 text-sm text-gray-600">
                          ({performance.communication || 0}/5)
                        </span>
                      </div>
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-500">
                      Teamwork
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      <div className="flex items-center">
                        {renderStars(performance.teamwork || 0)}
                        <span className="ml-2 text-sm text-gray-600">
                          ({performance.teamwork || 0}/5)
                        </span>
                      </div>
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-500">
                      Initiative
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      <div className="flex items-center">
                        {renderStars(performance.initiative || 0)}
                        <span className="ml-2 text-sm text-gray-600">
                          ({performance.initiative || 0}/5)
                        </span>
                      </div>
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-500">
                      Attendance
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      <div className="flex items-center">
                        {renderStars(performance.attendance || 0)}
                        <span className="ml-2 text-sm text-gray-600">
                          ({performance.attendance || 0}/5)
                        </span>
                      </div>
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-500">
                      Quantity of Work
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      <div className="flex items-center">
                        {renderStars(performance.quantityOfWork || 0)}
                        <span className="ml-2 text-sm text-gray-600">
                          ({performance.quantityOfWork || 0}/5)
                        </span>
                      </div>
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-500">
                      Leadership
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      <div className="flex items-center">
                        {renderStars(performance.leadership || 0)}
                        <span className="ml-2 text-sm text-gray-600">
                          ({performance.leadership || 0}/5)
                        </span>
                      </div>
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-500">
                      Problem Solving
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      <div className="flex items-center">
                        {renderStars(performance.problemSolving || 0)}
                        <span className="ml-2 text-sm text-gray-600">
                          ({performance.problemSolving || 0}/5)
                        </span>
                      </div>
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-500">
                      Adaptability
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      <div className="flex items-center">
                        {renderStars(performance.adaptability || 0)}
                        <span className="ml-2 text-sm text-gray-600">
                          ({performance.adaptability || 0}/5)
                        </span>
                      </div>
                    </dd>
                  </div>
                </dl>
              </div>
            </div>

            {/* Reviews */}
            <div className="bg-white shadow rounded-lg">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-medium text-gray-900 flex items-center">
                  <DocumentTextIcon className="h-5 w-5 mr-2" />
                  Reviews
                </h3>
              </div>
              <div className="px-6 py-4 space-y-6">
                {performance.employeeComments && (
                  <div>
                    <h4 className="text-md font-medium text-gray-900 mb-2">
                      Employee Comments
                    </h4>
                    <p className="text-sm text-gray-700 bg-gray-50 p-3 rounded-md">
                      {performance.employeeComments}
                    </p>
                  </div>
                )}
                {performance.reviewerComments && (
                  <div>
                    <h4 className="text-md font-medium text-gray-900 mb-2">
                      Reviewer Comments
                    </h4>
                    <p className="text-sm text-gray-700 bg-gray-50 p-3 rounded-md">
                      {performance.reviewerComments}
                    </p>
                  </div>
                )}
                {performance.comments && (
                  <div>
                    <h4 className="text-md font-medium text-gray-900 mb-2">
                      General Comments
                    </h4>
                    <p className="text-sm text-gray-700 bg-gray-50 p-3 rounded-md">
                      {performance.comments}
                    </p>
                  </div>
                )}
                {performance.goals && (
                  <div>
                    <h4 className="text-md font-medium text-gray-900 mb-2">
                      Goals & Objectives
                    </h4>
                    <p className="text-sm text-gray-700 bg-gray-50 p-3 rounded-md">
                      {performance.goals}
                    </p>
                  </div>
                )}
                {performance.achievements && (
                  <div>
                    <h4 className="text-md font-medium text-gray-900 mb-2">
                      Key Achievements
                    </h4>
                    <p className="text-sm text-gray-700 bg-gray-50 p-3 rounded-md">
                      {performance.achievements}
                    </p>
                  </div>
                )}
                {performance.strengths && (
                  <div>
                    <h4 className="text-md font-medium text-gray-900 mb-2">
                      Strengths
                    </h4>
                    <p className="text-sm text-gray-700 bg-gray-50 p-3 rounded-md">
                      {performance.strengths}
                    </p>
                  </div>
                )}
                {performance.areasForImprovement && (
                  <div>
                    <h4 className="text-md font-medium text-gray-900 mb-2">
                      Areas for Improvement
                    </h4>
                    <p className="text-sm text-gray-700 bg-gray-50 p-3 rounded-md">
                      {performance.areasForImprovement}
                    </p>
                  </div>
                )}
                {performance.recommendations && (
                  <div>
                    <h4 className="text-md font-medium text-gray-900 mb-2">
                      Recommendations
                    </h4>
                    <p className="text-sm text-gray-700 bg-gray-50 p-3 rounded-md">
                      {performance.recommendations}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Self Review & Manager Review */}
            {(performance.selfReview || performance.selfRating || performance.managerReview || performance.managerRating) && (
              <div className="bg-white shadow rounded-lg">
                <div className="px-6 py-4 border-b border-gray-200">
                  <h3 className="text-lg font-medium text-gray-900 flex items-center">
                    <DocumentTextIcon className="h-5 w-5 mr-2" />
                    Self Review & Manager Review
                  </h3>
                </div>
                <div className="px-6 py-4 space-y-6">
                  {performance.selfReview && (
                    <div>
                      <h4 className="text-md font-medium text-gray-900 mb-2">
                        Self Review
                      </h4>
                      <p className="text-sm text-gray-700 bg-gray-50 p-3 rounded-md">
                        {performance.selfReview}
                      </p>
                    </div>
                  )}
                  {performance.selfRating && (
                    <div>
                      <h4 className="text-md font-medium text-gray-900 mb-2">
                        Self Rating
                      </h4>
                      <div className="flex items-center">
                        {renderStars(performance.selfRating || 0)}
                        <span className="ml-2 text-sm text-gray-600">
                          ({performance.selfRating || 0}/5)
                        </span>
                      </div>
                    </div>
                  )}
                  {performance.managerReview && (
                    <div>
                      <h4 className="text-md font-medium text-gray-900 mb-2">
                        Manager Review
                      </h4>
                      <p className="text-sm text-gray-700 bg-gray-50 p-3 rounded-md">
                        {performance.managerReview}
                      </p>
                    </div>
                  )}
                  {performance.managerRating && (
                    <div>
                      <h4 className="text-md font-medium text-gray-900 mb-2">
                        Manager Rating
                      </h4>
                      <div className="flex items-center">
                        {renderStars(performance.managerRating || 0)}
                        <span className="ml-2 text-sm text-gray-600">
                          ({performance.managerRating || 0}/5)
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Development & Career Planning */}
            {(performance.developmentPlan || performance.trainingNeeds || performance.careerGoals) && (
              <div className="bg-white shadow rounded-lg">
                <div className="px-6 py-4 border-b border-gray-200">
                  <h3 className="text-lg font-medium text-gray-900 flex items-center">
                    <DocumentTextIcon className="h-5 w-5 mr-2" />
                    Development & Career Planning
                  </h3>
                </div>
                <div className="px-6 py-4 space-y-6">
                  {performance.developmentPlan && (
                    <div>
                      <h4 className="text-md font-medium text-gray-900 mb-2">
                        Development Plan
                      </h4>
                      <p className="text-sm text-gray-700 bg-gray-50 p-3 rounded-md">
                        {performance.developmentPlan}
                      </p>
                    </div>
                  )}
                  {performance.trainingNeeds && (
                    <div>
                      <h4 className="text-md font-medium text-gray-900 mb-2">
                        Training Needs
                      </h4>
                      <p className="text-sm text-gray-700 bg-gray-50 p-3 rounded-md">
                        {performance.trainingNeeds}
                      </p>
                    </div>
                  )}
                  {performance.careerGoals && (
                    <div>
                      <h4 className="text-md font-medium text-gray-900 mb-2">
                        Career Goals
                      </h4>
                      <p className="text-sm text-gray-700 bg-gray-50 p-3 rounded-md">
                        {performance.careerGoals}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Compensation & Recommendations */}
            {(performance.meritIncrease || performance.bonusRecommendation || performance.promotionRecommendation) && (
              <div className="bg-white shadow rounded-lg">
                <div className="px-6 py-4 border-b border-gray-200">
                  <h3 className="text-lg font-medium text-gray-900 flex items-center">
                    <DocumentTextIcon className="h-5 w-5 mr-2" />
                    Compensation & Recommendations
                  </h3>
                </div>
                <div className="px-6 py-4">
                  <dl className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2">
                    {performance.meritIncrease && (
                      <div>
                        <dt className="text-sm font-medium text-gray-500">
                          Merit Increase
                        </dt>
                        <dd className="mt-1 text-sm text-gray-900">
                          {performance.meritIncrease}%
                        </dd>
                      </div>
                    )}
                    {performance.bonusRecommendation && (
                      <div>
                        <dt className="text-sm font-medium text-gray-500">
                          Bonus Recommendation
                        </dt>
                        <dd className="mt-1 text-sm text-gray-900">
                          ${performance.bonusRecommendation}
                        </dd>
                      </div>
                    )}
                    <div>
                      <dt className="text-sm font-medium text-gray-500">
                        Promotion Recommended
                      </dt>
                      <dd className="mt-1 text-sm text-gray-900">
                        {performance.promotionRecommendation ? "Yes" : "No"}
                      </dd>
                    </div>
                  </dl>
                </div>
              </div>
            )}

            {/* Approval Information */}
            {(performance.approvalNotes || performance.approvedByUser || performance.approvedAt) && (
              <div className="bg-white shadow rounded-lg">
                <div className="px-6 py-4 border-b border-gray-200">
                  <h3 className="text-lg font-medium text-gray-900 flex items-center">
                    <DocumentTextIcon className="h-5 w-5 mr-2" />
                    Approval Information
                  </h3>
                </div>
                <div className="px-6 py-4">
                  <dl className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2">
                    {performance.approvedByUser && (
                      <div>
                        <dt className="text-sm font-medium text-gray-500">
                          Approved By
                        </dt>
                        <dd className="mt-1 text-sm text-gray-900">
                          {performance.approvedByUser.firstName} {performance.approvedByUser.lastName}
                        </dd>
                      </div>
                    )}
                    {performance.approvedAt && (
                      <div>
                        <dt className="text-sm font-medium text-gray-500">
                          Approved At
                        </dt>
                        <dd className="mt-1 text-sm text-gray-900">
                          {new Date(performance.approvedAt).toLocaleString()}
                        </dd>
                      </div>
                    )}
                    {performance.approvalNotes && (
                      <div className="sm:col-span-2">
                        <dt className="text-sm font-medium text-gray-500">
                          Approval Notes
                        </dt>
                        <dd className="mt-1 text-sm text-gray-900 bg-gray-50 p-3 rounded-md">
                          {performance.approvalNotes}
                        </dd>
                      </div>
                    )}
                  </dl>
                </div>
              </div>
            )}

            {/* Additional Information */}
            <div className="bg-white shadow rounded-lg">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-medium text-gray-900 flex items-center">
                  <DocumentTextIcon className="h-5 w-5 mr-2" />
                  Additional Information
                </h3>
              </div>
              <div className="px-6 py-4">
                <dl className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2">
                  <div>
                    <dt className="text-sm font-medium text-gray-500">Notes</dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      {performance.notes || "No notes available"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-500">
                      Created By
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      {performance.createdByUser ? 
                        `${performance.createdByUser.firstName} ${performance.createdByUser.lastName}` : 
                        "N/A"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-500">
                      Updated By
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      {performance.updatedByUser ? 
                        `${performance.updatedByUser.firstName} ${performance.updatedByUser.lastName}` : 
                        "N/A"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-500">
                      Created
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      {performance.createdAt
                        ? new Date(performance.createdAt).toLocaleString()
                        : "N/A"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-500">
                      Last Updated
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      {performance.updatedAt
                        ? new Date(performance.updatedAt).toLocaleString()
                        : "N/A"}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Performance Summary */}
            <div className="bg-white shadow rounded-lg p-6">
              <div className="flex flex-col items-center">
                <div className="h-16 w-16 rounded-full bg-blue-100 flex items-center justify-center mb-4">
                  <StarIcon className="h-8 w-8 text-blue-600" />
                </div>
                <h3 className="text-lg font-medium text-gray-900">
                  {performance.reviewPeriod}
                </h3>
                <p className="text-sm text-gray-500">
                  {performance.employee?.firstName}{" "}
                  {performance.employee?.lastName}
                </p>
                <div className="mt-2">{getStatusBadge(performance.status)}</div>
              </div>
            </div>

            {/* Rating Summary */}
            <div className="bg-white shadow rounded-lg">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-medium text-gray-900">
                  Rating Summary
                </h3>
              </div>
              <div className="px-6 py-4 space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-500">Overall Rating</span>
                  <div className="flex items-center">
                    {renderStars(performance.overallRating || 0)}
                    <span className="ml-2 text-sm font-medium text-gray-900">
                      {performance.overallRating || 0}/5
                    </span>
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-500">Job Knowledge</span>
                  <span className="text-sm font-medium text-gray-900">
                    {performance.jobKnowledge || 0}/5
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-500">Quality of Work</span>
                  <span className="text-sm font-medium text-gray-900">
                    {performance.qualityOfWork || 0}/5
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-500">Quantity of Work</span>
                  <span className="text-sm font-medium text-gray-900">
                    {performance.quantityOfWork || 0}/5
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-500">Communication</span>
                  <span className="text-sm font-medium text-gray-900">
                    {performance.communication || 0}/5
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-500">Teamwork</span>
                  <span className="text-sm font-medium text-gray-900">
                    {performance.teamwork || 0}/5
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-500">Leadership</span>
                  <span className="text-sm font-medium text-gray-900">
                    {performance.leadership || 0}/5
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-500">Problem Solving</span>
                  <span className="text-sm font-medium text-gray-900">
                    {performance.problemSolving || 0}/5
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-500">Initiative</span>
                  <span className="text-sm font-medium text-gray-900">
                    {performance.initiative || 0}/5
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-500">Attendance</span>
                  <span className="text-sm font-medium text-gray-900">
                    {performance.attendance || 0}/5
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-500">Adaptability</span>
                  <span className="text-sm font-medium text-gray-900">
                    {performance.adaptability || 0}/5
                  </span>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-white shadow rounded-lg">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-medium text-gray-900">
                  Quick Actions
                </h3>
              </div>
              <div className="px-6 py-4 space-y-3">
                <Link
                  to={`/personnel/employees/${performance.employeeId}`}
                  className="flex items-center p-3 text-sm text-gray-700 hover:bg-gray-50 rounded-md"
                >
                  <UserIcon className="h-4 w-4 mr-3" />
                  View Employee Profile
                </Link>
                <Link
                  to={`/personnel/performance?employee=${performance.employeeId}`}
                  className="flex items-center p-3 text-sm text-gray-700 hover:bg-gray-50 rounded-md"
                >
                  <StarIcon className="h-4 w-4 mr-3" />
                  View Employee Performance History
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={deleteDialog.show}
        onClose={() => setDeleteDialog({ show: false, performance: null })}
        onConfirm={handleDelete}
        title="Delete Performance Record"
        message={`Are you sure you want to delete this performance record for ${deleteDialog.performance?.employee?.firstName} ${deleteDialog.performance?.employee?.lastName}? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        confirmButtonClass="bg-red-600 hover:bg-red-700"
      />
    </div>
  );
};

export default PerformanceDetail;
