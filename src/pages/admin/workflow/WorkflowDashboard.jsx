import React, { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  ClockIcon,
  CheckCircleIcon,
  XCircleIcon,
  ExclamationTriangleIcon,
  UserIcon,
  DocumentTextIcon,
  CalendarIcon,
  CurrencyDollarIcon,
  MapPinIcon,
} from "@heroicons/react/24/outline";
import { toast } from "react-hot-toast";

const WorkflowDashboard = () => {
  const { user } = useSelector((state) => state.auth);
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("pending");
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState({
    pending: 0,
    approved: 0,
    rejected: 0,
    total: 0
  });

  // Determine user's role for filtering
  const getUserRole = () => {
    if (!user?.role) return null;
    
    const roleName = user.role.name.toLowerCase();
    if (roleName.includes("department")) return "department_hod";
    if (roleName.includes("agency")) return "agency_hod";
    if (roleName.includes("personnel")) return "personnel_hod";
    if (roleName.includes("permanent")) return "permanent_secretary";
    return null;
  };

  const userRole = getUserRole();

  useEffect(() => {
    if (userRole) {
      fetchPendingRequests();
      fetchWorkflowStats();
    }
  }, [userRole]);

  const fetchPendingRequests = async () => {
    if (!userRole) return;
    
    setLoading(true);
    try {
      const response = await fetch(`/api/workflow/pending/${userRole}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });
      
      if (response.ok) {
        const data = await response.json();
        setRequests(data.data.requests || []);
      } else {
        toast.error("Failed to fetch pending requests");
      }
    } catch (error) {
      console.error("Error fetching pending requests:", error);
      toast.error("Error fetching pending requests");
    } finally {
      setLoading(false);
    }
  };

  const fetchWorkflowStats = async () => {
    try {
      const response = await fetch("/api/workflow/stats", {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });
      
      if (response.ok) {
        const data = await response.json();
        // Process stats from different request types
        const allStats = {
          travel: data.data.travel || [],
          advanceSalary: data.data.advance_salary || [],
          overtime: data.data.overtime || [],
          leave: data.data.leave || []
        };
        
        // Calculate totals
        let pending = 0, approved = 0, rejected = 0;
        Object.values(allStats).forEach(requestStats => {
          requestStats.forEach(stat => {
            if (stat.workflowStatus === "approved") approved += parseInt(stat.count);
            else if (stat.workflowStatus === "rejected") rejected += parseInt(stat.count);
            else pending += parseInt(stat.count);
          });
        });
        
        setStats({
          pending,
          approved,
          rejected,
          total: pending + approved + rejected
        });
      }
    } catch (error) {
      console.error("Error fetching workflow stats:", error);
    }
  };

  const getRequestIcon = (requestType) => {
    switch (requestType) {
      case "leave":
        return CalendarIcon;
      case "travel":
        return MapPinIcon;
      case "advance_salary":
        return CurrencyDollarIcon;
      case "overtime":
        return ClockIcon;
      default:
        return DocumentTextIcon;
    }
  };

  const getRequestTypeLabel = (requestType) => {
    switch (requestType) {
      case "leave":
        return "Leave Request";
      case "travel":
        return "Travel Request";
      case "advance_salary":
        return "Advance Salary Request";
      case "overtime":
        return "Overtime Request";
      default:
        return "Request";
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      pending_department_hod: { color: "bg-yellow-100 text-yellow-800", label: "Pending Dept HOD" },
      pending_agency_hod: { color: "bg-blue-100 text-blue-800", label: "Pending Agency HOD" },
      pending_personnel_hod: { color: "bg-purple-100 text-purple-800", label: "Pending Personnel HOD" },
      pending_permanent_secretary: { color: "bg-orange-100 text-orange-800", label: "Pending PS" },
      approved: { color: "bg-green-100 text-green-800", label: "Approved" },
      rejected: { color: "bg-red-100 text-red-800", label: "Rejected" }
    };
    
    const config = statusConfig[status] || statusConfig.pending_department_hod;
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.color}`}>
        {config.label}
      </span>
    );
  };

  const handleRequestAction = (requestId, requestType, action) => {
    navigate(`/admin/workflow/request/${requestType}/${requestId}?action=${action}`);
  };

  if (!userRole) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <ExclamationTriangleIcon className="h-12 w-12 text-yellow-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Access Denied</h2>
          <p className="text-gray-600">You don't have permission to access the workflow dashboard.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white shadow rounded-lg p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Workflow Dashboard</h1>
            <p className="text-gray-600 mt-1">
              Manage pending requests requiring your approval
            </p>
          </div>
          <div className="text-right">
            <p className="text-sm text-gray-500">Your Role</p>
            <p className="text-lg font-semibold text-gray-900">
              {userRole.replace('_', ' ').toUpperCase()}
            </p>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <ExclamationTriangleIcon className="h-6 w-6 text-yellow-500" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Pending</dt>
                  <dd className="text-lg font-medium text-gray-900">{stats.pending}</dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <CheckCircleIcon className="h-6 w-6 text-green-500" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Approved</dt>
                  <dd className="text-lg font-medium text-gray-900">{stats.approved}</dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <XCircleIcon className="h-6 w-6 text-red-500" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Rejected</dt>
                  <dd className="text-lg font-medium text-gray-900">{stats.rejected}</dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <DocumentTextIcon className="h-6 w-6 text-blue-500" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Total</dt>
                  <dd className="text-lg font-medium text-gray-900">{stats.total}</dd>
                </dl>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Pending Requests */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-medium text-gray-900">Pending Requests</h2>
          <p className="text-sm text-gray-500">Requests requiring your approval</p>
        </div>
        
        <div className="p-6">
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <span className="ml-2 text-gray-600">Loading requests...</span>
            </div>
          ) : requests.length === 0 ? (
            <div className="text-center py-8">
              <DocumentTextIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No Pending Requests</h3>
              <p className="text-gray-500">There are no requests currently pending your approval.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {requests.map((request) => {
                const Icon = getRequestIcon(request.requestType);
                return (
                  <div key={`${request.requestType}-${request.id}`} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className="flex-shrink-0">
                          <Icon className="h-8 w-8 text-blue-600" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center space-x-2">
                            <h3 className="text-sm font-medium text-gray-900 truncate">
                              {getRequestTypeLabel(request.requestType)}
                            </h3>
                            {getStatusBadge(request.workflowStatus)}
                          </div>
                          <p className="text-sm text-gray-500">
                            Request ID: {request.id} | Employee: {request.employee?.firstName} {request.employee?.lastName}
                          </p>
                          <p className="text-sm text-gray-500">
                            Department: {request.employee?.department?.name || "Unknown"}
                          </p>
                          <p className="text-sm text-gray-500">
                            Submitted: {new Date(request.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => handleRequestAction(request.id, request.requestType, "approve")}
                          className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                        >
                          <CheckCircleIcon className="h-4 w-4 mr-1" />
                          Approve
                        </button>
                        <button
                          onClick={() => handleRequestAction(request.id, request.requestType, "reject")}
                          className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                        >
                          <XCircleIcon className="h-4 w-4 mr-1" />
                          Reject
                        </button>
                        <button
                          onClick={() => handleRequestAction(request.id, request.requestType, "view")}
                          className="inline-flex items-center px-3 py-2 border border-gray-300 text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                        >
                          <DocumentTextIcon className="h-4 w-4 mr-1" />
                          View
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default WorkflowDashboard;
