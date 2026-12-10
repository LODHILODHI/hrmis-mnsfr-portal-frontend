import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { toast } from "react-hot-toast";
import { usePermissions } from "../../../hooks/usePermissions";
import {
  ArrowLeftIcon,
  PencilIcon,
  TrophyIcon,
  UserGroupIcon,
  CurrencyDollarIcon,
  CalendarIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  ClockIcon,
  XCircleIcon,
  StarIcon,
  GiftIcon,
  GiftTopIcon,
  PlusIcon,
} from "@heroicons/react/24/outline";
import { rewardAPI } from "../../../api/rewards";
import { employeeAPI } from "../../../api/employees";
import { LoadingSpinner, ConfirmDialog , Input, TextArea } from "../../../components/shared";

const RewardsDetail = () => {
  const { id } = useParams();
  const { user } = useSelector((state) => state.auth);
  const { hasPermission } = usePermissions();
  const [reward, setReward] = useState(null);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [assigning, setAssigning] = useState(false);
  const [assignFormData, setAssignFormData] = useState({
    selectedEmployeeIds: [],
    reasons: {},
    notes: {},
  });
  const [deleteDialog, setDeleteDialog] = useState({
    show: false,
    assignment: null,
  });

  useEffect(() => {
    if (id) {
      fetchData();
    }
  }, [id]);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      await Promise.all([
        fetchReward(),
        fetchEmployees(),
      ]);
    } catch (error) {
      console.error("Error fetching data:", error);
      setError("Failed to load data. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const fetchReward = async () => {
    try {
      const response = await rewardAPI.getRewardById(id);
      setReward(response.data?.reward);
    } catch (error) {
      console.error("Error fetching reward:", error);
      throw error;
    }
  };

  const fetchEmployees = async () => {
    try {
      const response = await employeeAPI.getAllEmployees();
      setEmployees(response.data?.employees || []);
    } catch (error) {
      console.error("Error fetching employees:", error);
      setEmployees([]);
    }
  };

  const handleEmployeeSelection = (employeeId, isSelected) => {
    setAssignFormData(prev => ({
      ...prev,
      selectedEmployeeIds: isSelected 
        ? [...prev.selectedEmployeeIds, employeeId]
        : prev.selectedEmployeeIds.filter(id => id !== employeeId),
      reasons: isSelected 
        ? { ...prev.reasons, [employeeId]: '' }
        : { ...prev.reasons, [employeeId]: undefined },
      notes: isSelected 
        ? { ...prev.notes, [employeeId]: '' }
        : { ...prev.notes, [employeeId]: undefined }
    }));
  };

  const handleReasonChange = (employeeId, reason) => {
    setAssignFormData(prev => ({
      ...prev,
      reasons: {
        ...prev.reasons,
        [employeeId]: reason
      }
    }));
  };

  const handleNotesChange = (employeeId, notes) => {
    setAssignFormData(prev => ({
      ...prev,
      notes: {
        ...prev.notes,
        [employeeId]: notes
      }
    }));
  };

  const handleAssignEmployees = async (e) => {
    e.preventDefault();
    if (!reward) return;

    try {
      setAssigning(true);
      
      // Prepare employee assignments
      const employeeAssignments = assignFormData.selectedEmployeeIds.map(employeeId => ({
        employeeId,
        reason: assignFormData.reasons[employeeId] || null,
        notes: assignFormData.notes[employeeId] || null,
      }));

      await rewardAPI.assignRewardToEmployees(reward.id, employeeAssignments);
      toast.success("Employees assigned successfully");
      setShowAssignModal(false);
      setAssignFormData({ selectedEmployeeIds: [], reasons: {}, notes: {} });
      fetchReward(); // Refresh reward data
    } catch (error) {
      console.error("Error assigning employees:", error);
      if (error.response?.data?.message) {
        toast.error(error.response.data.message);
      } else {
        toast.error("Failed to assign employees. Please try again.");
      }
    } finally {
      setAssigning(false);
    }
  };

  const handleUpdateAssignmentStatus = async (assignmentId, status) => {
    try {
      await rewardAPI.updateRewardAssignment(reward.id, assignmentId, {
        status,
        awardedDate: status === 'awarded' ? new Date().toISOString().split('T')[0] : null,
        awardedBy: status === 'awarded' ? user.id : null,
      });
      toast.success("Assignment status updated successfully");
      fetchReward(); // Refresh reward data
    } catch (error) {
      console.error("Error updating assignment:", error);
      if (error.response?.data?.message) {
        toast.error(error.response.data.message);
      } else {
        toast.error("Failed to update assignment. Please try again.");
      }
    }
  };

  const handleDeleteAssignment = async () => {
    if (!deleteDialog.assignment) return;

    try {
      await rewardAPI.removeRewardAssignment(reward.id, deleteDialog.assignment.id);
      toast.success("Assignment removed successfully");
      setDeleteDialog({ show: false, assignment: null });
      fetchReward(); // Refresh reward data
    } catch (error) {
      console.error("Error removing assignment:", error);
      if (error.response?.data?.message) {
        toast.error(error.response.data.message);
      } else {
        toast.error("Failed to remove assignment. Please try again.");
      }
    }
  };

  const getCategoryIcon = (category) => {
    const categoryIcons = {
      performance: <StarIcon className="h-5 w-5" />,
      achievement: <TrophyIcon className="h-5 w-5" />,
      milestone: <GiftTopIcon className="h-5 w-5" />,
      recognition: <GiftIcon className="h-5 w-5" />,
      other: <TrophyIcon className="h-5 w-5" />,
    };
    return categoryIcons[category] || <TrophyIcon className="h-5 w-5" />;
  };

  const getCategoryBadge = (category) => {
    const categoryConfig = {
      performance: { color: "bg-blue-100 text-blue-800" },
      achievement: { color: "bg-green-100 text-green-800" },
      milestone: { color: "bg-purple-100 text-purple-800" },
      recognition: { color: "bg-yellow-100 text-yellow-800" },
      other: { color: "bg-gray-100 text-gray-800" },
    };
    const config = categoryConfig[category] || categoryConfig.other;

    return (
      <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${config.color}`}>
        {getCategoryIcon(category)}
        <span className="ml-2">{category?.replace('_', ' ').toUpperCase()}</span>
      </span>
    );
  };

  const getTypeBadge = (type) => {
    const typeConfig = {
      monetary: { color: "bg-green-100 text-green-800", icon: <CurrencyDollarIcon className="h-4 w-4 mr-2" /> },
      non_monetary: { color: "bg-blue-100 text-blue-800", icon: <GiftIcon className="h-4 w-4 mr-2" /> },
      certificate: { color: "bg-purple-100 text-purple-800", icon: <GiftTopIcon className="h-4 w-4 mr-2" /> },
      trophy: { color: "bg-yellow-100 text-yellow-800", icon: <TrophyIcon className="h-4 w-4 mr-2" /> },
      badge: { color: "bg-indigo-100 text-indigo-800", icon: <StarIcon className="h-4 w-4 mr-2" /> },
      other: { color: "bg-gray-100 text-gray-800", icon: <TrophyIcon className="h-4 w-4 mr-2" /> },
    };
    const config = typeConfig[type] || typeConfig.other;

    return (
      <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${config.color}`}>
        {config.icon}
        {type?.replace('_', ' ').toUpperCase()}
      </span>
    );
  };

  const getStatusBadge = (isActive) => {
    if (isActive) {
      return (
        <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
          <CheckCircleIcon className="h-4 w-4 mr-2" />
          ACTIVE
        </span>
      );
    } else {
      return (
        <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-red-100 text-red-800">
          <XCircleIcon className="h-4 w-4 mr-2" />
          INACTIVE
        </span>
      );
    }
  };

  const getAssignmentStatusBadge = (status) => {
    const statusConfig = {
      assigned: { color: "bg-yellow-100 text-yellow-800", icon: <ClockIcon className="h-3 w-3 mr-1" /> },
      awarded: { color: "bg-green-100 text-green-800", icon: <CheckCircleIcon className="h-3 w-3 mr-1" /> },
      delivered: { color: "bg-blue-100 text-blue-800", icon: <CheckCircleIcon className="h-3 w-3 mr-1" /> },
      cancelled: { color: "bg-red-100 text-red-800", icon: <XCircleIcon className="h-3 w-3 mr-1" /> },
    };
    const config = statusConfig[status] || statusConfig.assigned;

    return (
      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${config.color}`}>
        {config.icon}
        {status?.toUpperCase()}
      </span>
    );
  };

  const formatDate = (dateString) => {
    if (!dateString) return "Not specified";
    try {
      return new Date(dateString).toLocaleDateString();
    } catch (error) {
      return "Invalid date";
    }
  };

  const formatCurrency = (value, currency = 'GYD') => {
    if (!value) return "N/A";
    return new Intl.NumberFormat('en-GY', {
      style: 'currency',
      currency: currency,
    }).format(value);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <LoadingSpinner />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="bg-red-50 border border-red-200 rounded-md p-4">
            <div className="flex">
              <ExclamationTriangleIcon className="h-5 w-5 text-red-400" />
              <div className="ml-3">
                <h3 className="text-sm font-medium text-red-800">
                  Error loading reward
                </h3>
                <div className="mt-2 text-sm text-red-700">
                  <p>{error}</p>
                </div>
                <div className="mt-4">
                  <Link
                    to="/hr-core/rewards"
                    className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-red-700 bg-red-100 hover:bg-red-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                  >
                    <ArrowLeftIcon className="h-4 w-4 mr-2" />
                    Back to Rewards
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!reward) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <TrophyIcon className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">Reward not found</h3>
            <p className="mt-1 text-sm text-gray-500">
              The reward you're looking for doesn't exist or has been deleted.
            </p>
            <div className="mt-6">
              <Link
                to="/hr-core/rewards"
                className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                <ArrowLeftIcon className="h-4 w-4 mr-2" />
                Back to Rewards
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link
                to="/hr-core/rewards"
                className="inline-flex items-center text-sm font-medium text-gray-500 hover:text-gray-700"
              >
                <ArrowLeftIcon className="h-4 w-4 mr-2" />
                Back to Rewards
              </Link>
            </div>
            <div className="flex space-x-3">
              {hasPermission('hr_core', 'update') && (
                <button

                onClick={() => setShowAssignModal(true)}
                disabled={!reward.isActive}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                <PlusIcon className="h-4 w-4 mr-2" />
                Assign Employees
              </button>
              )}
              {hasPermission('hr_core', 'update') && (
                <Link
                  to={`/hr-core/rewards/${reward.id}/edit`}
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  <PencilIcon className="h-4 w-4 mr-2" />
                  Edit Reward
                </Link>
              )}
            </div>
          </div>
        </div>

        {/* Reward Details */}
        <div className="bg-white shadow rounded-lg">
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex items-center">
              <div className="flex-shrink-0 h-12 w-12">
                <div className="h-12 w-12 rounded-full bg-yellow-100 flex items-center justify-center">
                  <TrophyIcon className="h-6 w-6 text-yellow-600" />
                </div>
              </div>
              <div className="ml-4">
                <h1 className="text-2xl font-bold text-gray-900">{reward.title}</h1>
                <p className="text-sm text-gray-500">
                  Created {formatDate(reward.createdAt)} • {reward.assignedCount || 0} assignments
                </p>
              </div>
            </div>
          </div>

          <div className="px-6 py-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Main Content */}
              <div className="lg:col-span-2 space-y-8">
                {/* Description */}
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-3">Description</h3>
                  <div className="bg-gray-50 rounded-lg p-4">
                    <p className="text-gray-700 whitespace-pre-wrap">{reward.description}</p>
                  </div>
                </div>

                {/* Criteria */}
                {reward.criteria && (
                  <div>
                    <h3 className="text-lg font-medium text-gray-900 mb-3">Criteria</h3>
                    <div className="bg-gray-50 rounded-lg p-4">
                      <p className="text-gray-700 whitespace-pre-wrap">{reward.criteria}</p>
                    </div>
                  </div>
                )}

                {/* Eligibility Criteria */}
                {reward.eligibilityCriteria && (
                  <div>
                    <h3 className="text-lg font-medium text-gray-900 mb-3">Eligibility Criteria</h3>
                    <div className="bg-gray-50 rounded-lg p-4">
                      <p className="text-gray-700 whitespace-pre-wrap">{reward.eligibilityCriteria}</p>
                    </div>
                  </div>
                )}

                {/* Assignments */}
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-3">Employee Assignments</h3>
                  
                  {reward.assignments && reward.assignments.length > 0 ? (
                    <div className="space-y-4">
                      {reward.assignments.map((assignment) => (
                        <div key={assignment.id} className="border border-gray-200 rounded-lg p-4">
                          <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center">
                              <div className="flex-shrink-0 h-10 w-10">
                                <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                                  <span className="text-sm font-medium text-blue-600">
                                    {assignment.employee?.firstName?.charAt(0)}{assignment.employee?.lastName?.charAt(0)}
                                  </span>
                                </div>
                              </div>
                              <div className="ml-3">
                                <p className="text-sm font-medium text-gray-900">
                                  {assignment.employee?.firstName} {assignment.employee?.lastName}
                                </p>
                                <p className="text-xs text-gray-500">{assignment.employee?.employeeId}</p>
                                 {assignment.employee?.department && (
                                   <p className="text-xs text-gray-400">
                                     {assignment.employee.department.name}
                                     {assignment.employee.department.agency && 
                                       ` - ${assignment.employee.department.agency.name}`
                                     }
                                   </p>
                                 )}
                              </div>
                            </div>
                            <div className="flex items-center space-x-2">
                              {getAssignmentStatusBadge(assignment.status)}
                              <div className="flex space-x-1">
                                {assignment.status === 'assigned' && (
                                  <button
                                    onClick={() => handleUpdateAssignmentStatus(assignment.id, 'awarded')}
                                    className="text-green-600 hover:text-green-900 text-xs"
                                    title="Mark as Awarded"
                                  >
                                    Award
                                  </button>
                                )}
                                {assignment.status === 'awarded' && (
                                  <button
                                    onClick={() => handleUpdateAssignmentStatus(assignment.id, 'delivered')}
                                    className="text-blue-600 hover:text-blue-900 text-xs"
                                    title="Mark as Delivered"
                                  >
                                    Deliver
                                  </button>
                                )}
                                <button
                                  onClick={() => setDeleteDialog({ show: true, assignment })}
                                  className="text-red-600 hover:text-red-900 text-xs"
                                  title="Remove Assignment"
                                >
                                  Remove
                                </button>
                              </div>
                            </div>
                          </div>
                          
                          <div className="text-xs text-gray-500 space-y-1">
                            <div>Assigned: {formatDate(assignment.assignedDate)}</div>
                            {assignment.awardedDate && <div>Awarded: {formatDate(assignment.awardedDate)}</div>}
                            {assignment.reason && <div>Reason: {assignment.reason}</div>}
                            {assignment.notes && <div>Notes: {assignment.notes}</div>}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <UserGroupIcon className="mx-auto h-12 w-12 text-gray-400" />
                      <h3 className="mt-2 text-sm font-medium text-gray-900">No assignments</h3>
                      <p className="mt-1 text-sm text-gray-500">
                        No employees have been assigned to this reward yet.
                      </p>
                      <div className="mt-6">
                      {hasPermission('hr_core', 'update') && (

                        <button
                          onClick={() => setShowAssignModal(true)}
                          disabled={!reward.isActive}
                          className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:bg-gray-400 disabled:cursor-not-allowed"
                        >
                          <PlusIcon className="h-4 w-4 mr-2" />
                          Assign Employees
                        </button>
                      )}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Sidebar */}
              <div className="space-y-6">
                {/* Status & Type */}
                <div className="bg-white border border-gray-200 rounded-lg p-4">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Status & Type</h3>
                  <div className="space-y-3">
                    <div>
                      <p className="text-sm font-medium text-gray-500 mb-1">Status</p>
                      {getStatusBadge(reward.isActive)}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-500 mb-1">Category</p>
                      {getCategoryBadge(reward.category)}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-500 mb-1">Type</p>
                      {getTypeBadge(reward.type)}
                    </div>
                  </div>
                </div>

                {/* Value */}
                {reward.type === 'monetary' && (
                  <div className="bg-white border border-gray-200 rounded-lg p-4">
                    <h3 className="text-lg font-medium text-gray-900 mb-4">Value</h3>
                    <div className="text-2xl font-bold text-green-600">
                      {formatCurrency(reward.value, reward.currency)}
                    </div>
                  </div>
                )}

                {/* Eligibility */}
                <div className="bg-white border border-gray-200 rounded-lg p-4">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Eligibility</h3>
                  <div className="space-y-3">
                    <div>
                      <p className="text-sm font-medium text-gray-500">Type</p>
                      <p className="text-sm text-gray-900">{reward.eligibility?.replace('_', ' ').toUpperCase()}</p>
                    </div>
                    {reward.maxRecipients && (
                      <div>
                        <p className="text-sm font-medium text-gray-500">Max Recipients</p>
                        <p className="text-sm text-gray-900">{reward.maxRecipients}</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Validity Period */}
                <div className="bg-white border border-gray-200 rounded-lg p-4">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Validity Period</h3>
                  <div className="space-y-3">
                    <div className="flex items-center">
                      <CalendarIcon className="h-5 w-5 text-gray-400 mr-3" />
                      <div>
                        <p className="text-sm font-medium text-gray-900">Valid From</p>
                        <p className="text-sm text-gray-500">{formatDate(reward.validFrom)}</p>
                      </div>
                    </div>
                    <div className="flex items-center">
                      <CalendarIcon className="h-5 w-5 text-gray-400 mr-3" />
                      <div>
                        <p className="text-sm font-medium text-gray-900">Valid Until</p>
                        <p className="text-sm text-gray-500">{formatDate(reward.validUntil)}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Additional Info */}
                <div className="bg-white border border-gray-200 rounded-lg p-4">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Additional Info</h3>
                  <div className="space-y-3">
                    <div>
                      <p className="text-sm font-medium text-gray-500">Created</p>
                      <p className="text-sm text-gray-900">{formatDate(reward.createdAt)}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-500">Last Updated</p>
                      <p className="text-sm text-gray-900">{formatDate(reward.updatedAt)}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-500">Created By</p>
                      <p className="text-sm text-gray-900">
                        {reward.creator?.firstName} {reward.creator?.lastName}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Assign Employees Modal */}
        {showAssignModal && (
          <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
            <div className="relative top-20 mx-auto p-5 border w-11/12 md:w-3/4 lg:w-1/2 shadow-lg rounded-md bg-white">
              <div className="mt-3">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-medium text-gray-900">
                    Assign Employees to "{reward.title}"
                  </h3>
                  <button
                    onClick={() => {
                      setShowAssignModal(false);
                      setAssignFormData({ selectedEmployeeIds: [], reasons: {}, notes: {} });
                    }}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <XCircleIcon className="h-6 w-6" />
                  </button>
                </div>
                
                <form onSubmit={handleAssignEmployees} className="space-y-4">
                  <div className="max-h-96 overflow-y-auto border border-gray-200 rounded-md p-4">
                    <h4 className="text-sm font-medium text-gray-700 mb-3">Select Employees:</h4>
                    <div className="space-y-4">
                      {employees.map((employee) => (
                        <div key={employee.id} className="border border-gray-200 rounded-lg p-3">
                          <div className="flex items-center space-x-3 mb-2">
                            <Input
                              type="checkbox"
                              checked={assignFormData.selectedEmployeeIds.includes(employee.id)}
                              onChange={(e) => handleEmployeeSelection(employee.id, e.target.checked)}
                              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                            />
                            <div className="flex-1">
                              <span className="text-sm font-medium text-gray-900">
                                {employee.firstName} {employee.lastName}
                              </span>
                              <span className="text-sm text-gray-500 ml-2">
                                ({employee.employeeId})
                              </span>
                               {employee.department && (
                                 <span className="text-xs text-gray-400 ml-2">
                                   - {employee.department.name}
                                   {employee.department.agency && 
                                     ` (${employee.department.agency.name})`
                                   }
                                 </span>
                               )}
                            </div>
                          </div>
                          
                          {/* Reason and Notes - Only show if employee is selected */}
                          {assignFormData.selectedEmployeeIds.includes(employee.id) && (
                            <div className="ml-7 space-y-2">
                              <div>
                                <label className="block text-xs font-medium text-gray-600 mb-1">
                                  Reason for Assignment:
                                </label>
                                <Input
                                  type="text"
                                  value={assignFormData.reasons[employee.id] || ''}
                                  onChange={(e) => handleReasonChange(employee.id, e.target.value)}
                                  className="block w-full text-sm border border-gray-300 rounded-md px-3 py-1 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                                  placeholder="Enter reason for assignment"
                                />
                              </div>
                              <div>
                                <label className="block text-xs font-medium text-gray-600 mb-1">
                                  Notes:
                                </label>
                                <TextArea
                                  value={assignFormData.notes[employee.id] || ''}
                                  onChange={(e) => handleNotesChange(employee.id, e.target.value)}
                                  rows={2}
                                  className="block w-full text-sm border border-gray-300 rounded-md px-3 py-1 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                                  placeholder="Additional notes"
                                />
                              </div>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex justify-end space-x-3 pt-4">
                    <button
                      type="button"
                      onClick={() => {
                        setShowAssignModal(false);
                        setAssignFormData({ selectedEmployeeIds: [], reasons: {}, notes: {} });
                      }}
                      className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={assigning || assignFormData.selectedEmployeeIds.length === 0}
                      className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:bg-gray-400 disabled:cursor-not-allowed"
                    >
                      {assigning ? "Assigning..." : `Assign Employees (${assignFormData.selectedEmployeeIds.length})`}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* Delete Assignment Confirmation Dialog */}
        <ConfirmDialog
          isOpen={deleteDialog.show}
          onClose={() => setDeleteDialog({ show: false, assignment: null })}
          onConfirm={handleDeleteAssignment}
          title="Remove Assignment"
          message={`Are you sure you want to remove the assignment for ${deleteDialog.assignment?.employee?.firstName} ${deleteDialog.assignment?.employee?.lastName}? This action cannot be undone.`}
          confirmText="Remove"
          confirmColor="red"
        />
      </div>
    </div>
  );
};

export default RewardsDetail;
