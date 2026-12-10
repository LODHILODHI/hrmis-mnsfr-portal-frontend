import React, { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { toast } from "react-hot-toast";
import {
  CalendarIcon,
  ClockIcon,
  CheckCircleIcon,
  XCircleIcon,
  ExclamationTriangleIcon,
  ArrowLeftIcon,
  PlusIcon,
} from "@heroicons/react/24/outline";
import { Input, TextArea } from "../../components/shared";
import { employeeSelfServiceAPI } from "../../api/employeeSelfService";
const EmployeeResumption = () => {
  const { user } = useSelector((state) => state.auth);
  const [resumptions, setResumptions] = useState([]);
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [formData, setFormData] = useState({
    leaveId: "",
    resumptionDate: "",
    reason: "",
  });

  useEffect(() => {
    fetchResumptions();
    fetchActiveLeaves();
  }, []);

  const fetchResumptions = async () => {
    setLoading(true);
    try {
      const data = await employeeSelfServiceAPI.getMyResumptions();
      if (data.status === "success") {
        setResumptions(data.data.resumptions || data.data || []);
      }
    } catch (error) {
      console.error("Error fetching resumptions:", error);
      toast.error(error.response?.data?.message || "Failed to load resumptions");
    } finally {
      setLoading(false);
    }
  };

  const fetchActiveLeaves = async () => {
    try {
      const data = await employeeSelfServiceAPI.getMyLeaves({ status: "approved" });
      if (data.status === "success") {
        // Filter leaves that are approved and can be resumed
        // Show all approved leaves that don't have a resumption yet
        const leaves = data.data?.leaves || data.data || [];
        const activeLeaves = leaves.filter(leave => {
          return leave.status === "approved" && !leave.resumption;
        });
        setLeaves(activeLeaves);
      }
    } catch (error) {
      console.error("Error fetching active leaves:", error);
      toast.error(error.response?.data?.message || "Failed to load leaves");
    }
  };

  const handleCreateResumption = async (e) => {
    e.preventDefault();
    
    if (!formData.leaveId || !formData.resumptionDate) {
      toast.error("Please fill in all required fields");
      return;
    }

    try {
      const data = await employeeSelfServiceAPI.createResumption(formData);
      
      if (data.status === "success") {
        toast.success(data.message || "Resumption request submitted successfully");
        setShowCreateModal(false);
        setFormData({ leaveId: "", resumptionDate: "", reason: "" });
        fetchResumptions();
        fetchActiveLeaves(); // Refresh leaves list
      } else {
        toast.error(data.message || "Failed to submit resumption request");
      }
    } catch (error) {
      console.error("Error creating resumption:", error);
      toast.error(error.response?.data?.message || "Failed to submit resumption request");
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "-";
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      pending: {
        color: "bg-yellow-100 text-yellow-800",
        icon: ClockIcon,
        label: "Pending"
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

  const getReturnTypeBadge = (returnType) => {
    const typeConfig = {
      early: {
        color: "bg-blue-100 text-blue-800",
        icon: ArrowLeftIcon,
        label: "Early Return"
      },
      on_time: {
        color: "bg-green-100 text-green-800",
        icon: CheckCircleIcon,
        label: "On Time"
      },
      late: {
        color: "bg-red-100 text-red-800",
        icon: ExclamationTriangleIcon,
        label: "Late Return"
      },
    };

    const config = typeConfig[returnType] || typeConfig.on_time;
    const Icon = config.icon;

    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.color}`}>
        <Icon className="h-3 w-3 mr-1" />
        {config.label}
      </span>
    );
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
            <h1 className="text-2xl font-bold text-gray-900">Office Resumption</h1>
            <p className="text-gray-600 mt-1">
              Submit resumption requests when returning from leave
            </p>
          </div>
          {leaves.length > 0 && (
            <button
              onClick={() => setShowCreateModal(true)}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700"
            >
              <PlusIcon className="h-4 w-4 mr-2" />
              Submit Resumption
            </button>
          )}
        </div>
      </div>

      {/* Approved Leaves Info */}
      {leaves.length > 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-center">
            <CalendarIcon className="h-5 w-5 text-blue-600 mr-2" />
            <div>
              <h3 className="text-sm font-medium text-blue-800">Approved Leaves</h3>
              <p className="text-sm text-blue-600">
                You have {leaves.length} approved leave{leaves.length !== 1 ? 's' : ''} that can be resumed. 
                Submit a resumption request when you return to work.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Resumptions List */}
      <div className="bg-white shadow rounded-lg">
        {resumptions.length === 0 ? (
          <div className="text-center py-12">
            <CalendarIcon className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No resumption requests</h3>
            <p className="mt-1 text-sm text-gray-500">
              {leaves.length > 0 
                ? "You have approved leaves that can be resumed. Use the 'Submit Resumption' button above to create a resumption request."
                : "You haven't submitted any resumption requests yet."
              }
            </p>
          </div>
        ) : (
          <div className="overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Leave Period
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Resumption Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Return Type
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Days Difference
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {resumptions.map((resumption) => (
                  <tr key={resumption.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {formatDate(resumption.leaveStartDate)} - {formatDate(resumption.leaveEndDate)}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatDate(resumption.resumptionDate)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getReturnTypeBadge(resumption.returnType)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getStatusBadge(resumption.status)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {resumption.daysDifference > 0 ? `+${resumption.daysDifference}` : resumption.daysDifference} days
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create Resumption Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-11/12 md:w-1/2 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900">
                  Submit Resumption Request
                </h3>
                <button
                  onClick={() => setShowCreateModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <XCircleIcon className="h-6 w-6" />
                </button>
              </div>

              <form onSubmit={handleCreateResumption} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Select Leave *
                  </label>
                  <select
                    value={formData.leaveId}
                    onChange={(e) => setFormData({ ...formData, leaveId: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  >
                    <option value="">Select a leave</option>
                    {leaves.map((leave) => (
                      <option key={leave.id} value={leave.id}>
                        {leave.leaveType?.name} - {formatDate(leave.startDate)} to {formatDate(leave.endDate)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Resumption Date *
                  </label>
                  <Input
                    type="date"
                    value={formData.resumptionDate}
                    onChange={(e) => setFormData({ ...formData, resumptionDate: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Reason (Optional)
                  </label>
                  <TextArea
                    value={formData.reason}
                    onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Explain any early or late return..."
                  />
                </div>

                <div className="flex items-center justify-end space-x-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowCreateModal(false)}
                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700"
                  >
                    Submit Resumption
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EmployeeResumption;
