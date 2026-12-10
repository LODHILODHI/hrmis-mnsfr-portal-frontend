import React, { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { toast } from "react-hot-toast";
import {
  CalendarIcon,
  UserIcon,
  CheckCircleIcon,
  XCircleIcon,
  ClockIcon,
  EyeIcon,
  ArrowUpIcon,
  ArrowDownIcon,
  CurrencyDollarIcon,
} from "@heroicons/react/24/outline";
import promotionAPI from "../../api/promotion";
import { Input } from "../../components/shared";
const EmployeePromotions = () => {
  const { user } = useSelector((state) => state.auth);
  const [promotions, setPromotions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedPromotion, setSelectedPromotion] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [filters, setFilters] = useState({
    approvalStatus: "",
    sortBy: "createdAt",
    sortOrder: "DESC",
  });

  useEffect(() => {
    fetchPromotions();
  }, [filters]);

  const fetchPromotions = async () => {
    setLoading(true);
    try {
      const response = await promotionAPI.getMyPromotions(filters);
      setPromotions(response.data.data?.promotions || []);
    } catch (error) {
      console.error("Error fetching promotions:", error);
      toast.error("Failed to load promotion data");
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetails = (promotion) => {
    setSelectedPromotion(promotion);
    setShowDetailModal(true);
  };

  const closeDetailModal = () => {
    setShowDetailModal(false);
    setSelectedPromotion(null);
  };

  const formatDate = (dateString) => {
    if (!dateString) return "-";
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const formatCurrency = (amount) => {
    if (!amount) return "-";
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      pending: { 
        color: "bg-yellow-100 text-yellow-800", 
        icon: ClockIcon,
        label: "Pending Review"
      },
      approved: { 
        color: "bg-green-100 text-green-800", 
        icon: CheckCircleIcon,
        label: "Approved"
      },
      rejected: { 
        color: "bg-red-100 text-red-800", 
        icon: XCircleIcon,
        label: "Rejected"
      },
    };

    const config = statusConfig[status] || statusConfig.pending;
    const Icon = config.icon;

    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.color}`}>
        <Icon className="h-3 w-3 mr-1" />
        {config.label}
      </span>
    );
  };

  const getGradeChangeIcon = (fromLevel, toLevel) => {
    if (fromLevel < toLevel) {
      return <ArrowUpIcon className="h-4 w-4 text-green-600" />;
    } else if (fromLevel > toLevel) {
      return <ArrowDownIcon className="h-4 w-4 text-red-600" />;
    }
    return <UserIcon className="h-4 w-4 text-gray-600" />;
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
            <h1 className="text-2xl font-bold text-gray-900">My Promotions</h1>
            <p className="text-gray-600 mt-1">
              View your promotion history and current status
            </p>
          </div>
          <div className="flex items-center space-x-2 text-sm text-gray-500">
            <UserIcon className="h-5 w-5" />
            <span>{promotions.length} Promotion{promotions.length !== 1 ? 's' : ''}</span>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white shadow rounded-lg p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Status
            </label>
            <select
              value={filters.approvalStatus}
              onChange={(e) => setFilters({ ...filters, approvalStatus: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Status</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Sort By
            </label>
            <select
              value={filters.sortBy}
              onChange={(e) => setFilters({ ...filters, sortBy: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="createdAt">Date Created</option>
              <option value="promotionDate">Promotion Date</option>
              <option value="effectiveDate">Effective Date</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Order
            </label>
            <select
              value={filters.sortOrder}
              onChange={(e) => setFilters({ ...filters, sortOrder: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="DESC">Newest First</option>
              <option value="ASC">Oldest First</option>
            </select>
          </div>
        </div>
      </div>

      {/* Promotions List */}
      <div className="bg-white shadow rounded-lg">
        {promotions.length === 0 ? (
          <div className="text-center py-12">
            <UserIcon className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No promotions found</h3>
            <p className="mt-1 text-sm text-gray-500">
              You don't have any promotion records yet.
            </p>
          </div>
        ) : (
          <div className="overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Position Change
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Grade Change
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Promotion Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Salary Increase
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {promotions.map((promotion) => (
                  <tr key={promotion.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="text-sm font-medium text-gray-900">
                          {promotion.fromPosition}
                        </div>
                        <div className="mx-2 text-gray-400">→</div>
                        <div className="text-sm font-medium text-gray-900">
                          {promotion.toPosition}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="text-sm text-gray-900">
                          {promotion.fromGrade?.name} (Level {promotion.fromGrade?.level})
                        </div>
                        <div className="mx-2">
                          {getGradeChangeIcon(promotion.fromGrade?.level, promotion.toGrade?.level)}
                        </div>
                        <div className="text-sm text-gray-900">
                          {promotion.toGrade?.name} (Level {promotion.toGrade?.level})
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatDate(promotion.promotionDate)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatCurrency(promotion.salaryIncrease)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getStatusBadge(promotion.approvalStatus)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <button
                        onClick={() => handleViewDetails(promotion)}
                        className="text-blue-600 hover:text-blue-900"
                      >
                        <EyeIcon className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Promotion Detail Modal */}
      {showDetailModal && selectedPromotion && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-11/12 md:w-3/4 lg:w-1/2 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              {/* Modal Header */}
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900">
                  Promotion Details
                </h3>
                <button
                  onClick={closeDetailModal}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <XCircleIcon className="h-6 w-6" />
                </button>
              </div>

              {/* Modal Content */}
              <div className="space-y-6">
                {/* Status and Dates */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <h5 className="text-sm font-medium text-gray-900 mb-2">Status</h5>
                    {getStatusBadge(selectedPromotion.approvalStatus)}
                  </div>
                  <div>
                    <h5 className="text-sm font-medium text-gray-900 mb-2">Promotion Date</h5>
                    <p className="text-sm text-gray-600">{formatDate(selectedPromotion.promotionDate)}</p>
                  </div>
                </div>

                {/* Position Change */}
                <div className="border-t pt-4">
                  <h5 className="text-sm font-medium text-gray-900 mb-2">Position Change</h5>
                  <div className="flex items-center space-x-4">
                    <div className="text-sm">
                      <span className="font-medium">From:</span> {selectedPromotion.fromPosition}
                    </div>
                    <div className="text-gray-400">→</div>
                    <div className="text-sm">
                      <span className="font-medium">To:</span> {selectedPromotion.toPosition}
                    </div>
                  </div>
                </div>

                {/* Grade Change */}
                <div className="border-t pt-4">
                  <h5 className="text-sm font-medium text-gray-900 mb-2">Grade Change</h5>
                  <div className="flex items-center space-x-4">
                    <div className="text-sm">
                      <span className="font-medium">From:</span> {selectedPromotion.fromGrade?.name} (Level {selectedPromotion.fromGrade?.level})
                    </div>
                    <div className="text-gray-400">→</div>
                    <div className="text-sm">
                      <span className="font-medium">To:</span> {selectedPromotion.toGrade?.name} (Level {selectedPromotion.toGrade?.level})
                    </div>
                  </div>
                </div>

                {/* Salary Information */}
                {selectedPromotion.salaryIncrease && (
                  <div className="border-t pt-4">
                    <h5 className="text-sm font-medium text-gray-900 mb-2">Salary Information</h5>
                    <div className="flex items-center space-x-2">
                      <CurrencyDollarIcon className="h-4 w-4 text-green-600" />
                      <span className="text-sm text-gray-600">
                        Salary Increase: {formatCurrency(selectedPromotion.salaryIncrease)}
                      </span>
                    </div>
                  </div>
                )}

                {/* Effective Date */}
                {selectedPromotion.effectiveDate && (
                  <div className="border-t pt-4">
                    <h5 className="text-sm font-medium text-gray-900 mb-2">Effective Date</h5>
                    <div className="flex items-center space-x-2">
                      <CalendarIcon className="h-4 w-4 text-blue-600" />
                      <span className="text-sm text-gray-600">{formatDate(selectedPromotion.effectiveDate)}</span>
                    </div>
                  </div>
                )}

                {/* Reason */}
                {selectedPromotion.reason && (
                  <div className="border-t pt-4">
                    <h5 className="text-sm font-medium text-gray-900 mb-2">Reason</h5>
                    <p className="text-sm text-gray-600">{selectedPromotion.reason}</p>
                  </div>
                )}

                {/* Comments */}
                {selectedPromotion.comments && (
                  <div className="border-t pt-4">
                    <h5 className="text-sm font-medium text-gray-900 mb-2">Comments</h5>
                    <p className="text-sm text-gray-600">{selectedPromotion.comments}</p>
                  </div>
                )}

                {/* Approver Information */}
                {selectedPromotion.approver && (
                  <div className="border-t pt-4">
                    <h5 className="text-sm font-medium text-gray-900 mb-2">Approved By</h5>
                    <div className="flex items-center space-x-2">
                      <UserIcon className="h-4 w-4 text-gray-600" />
                      <span className="text-sm text-gray-600">
                        {selectedPromotion.approver.firstName} {selectedPromotion.approver.lastName}
                      </span>
                    </div>
                    {selectedPromotion.approvedAt && (
                      <div className="mt-1 text-xs text-gray-500">
                        Approved on: {formatDate(selectedPromotion.approvedAt)}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Modal Footer */}
              <div className="flex items-center justify-end space-x-3 mt-6 pt-4 border-t">
                <button
                  onClick={closeDetailModal}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EmployeePromotions;
