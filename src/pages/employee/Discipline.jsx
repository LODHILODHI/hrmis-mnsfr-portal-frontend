import React, { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { toast } from "react-hot-toast";
import {
  CalendarIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  XCircleIcon,
  ClockIcon,
  EyeIcon,
  ShieldExclamationIcon,
} from "@heroicons/react/24/outline";
import disciplinaryAPI from "../../api/disciplinary";
import { Input } from "../../components/shared";
const EmployeeDiscipline = () => {
  const { user } = useSelector((state) => state.auth);
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedCase, setSelectedCase] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [filters, setFilters] = useState({
    status: "",
    severity: "",
    category: "",
    sortBy: "reportDate",
    sortOrder: "DESC",
  });

  useEffect(() => {
    fetchCases();
  }, [filters]);

  const fetchCases = async () => {
    setLoading(true);
    try {
      const response = await disciplinaryAPI.getMyDisciplinaryCases(filters);
      setCases(response.data.data?.cases || []);
    } catch (error) {
      console.error("Error fetching disciplinary cases:", error);
      toast.error("Failed to load disciplinary cases");
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetails = (caseData) => {
    setSelectedCase(caseData);
    setShowDetailModal(true);
  };

  const closeDetailModal = () => {
    setShowDetailModal(false);
    setSelectedCase(null);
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
      open: { 
        color: "bg-blue-100 text-blue-800", 
        icon: ClockIcon,
        label: "Open"
      },
      pending_hearing: { 
        color: "bg-yellow-100 text-yellow-800", 
        icon: ClockIcon,
        label: "Pending Hearing"
      },
      pending_appeal: { 
        color: "bg-orange-100 text-orange-800", 
        icon: ClockIcon,
        label: "Pending Appeal"
      },
      closed: { 
        color: "bg-gray-100 text-gray-800", 
        icon: CheckCircleIcon,
        label: "Closed"
      },
      appealed: { 
        color: "bg-purple-100 text-purple-800", 
        icon: ExclamationTriangleIcon,
        label: "Appealed"
      },
    };

    const config = statusConfig[status] || statusConfig.open;
    const Icon = config.icon;

    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.color}`}>
        <Icon className="h-3 w-3 mr-1" />
        {config.label}
      </span>
    );
  };

  const getSeverityBadge = (severity) => {
    const severityConfig = {
      low: { color: "bg-green-100 text-green-800", label: "Low" },
      moderate: { color: "bg-yellow-100 text-yellow-800", label: "Moderate" },
      high: { color: "bg-red-100 text-red-800", label: "High" },
      critical: { color: "bg-red-200 text-red-900", label: "Critical" },
    };

    const config = severityConfig[severity] || severityConfig.low;

    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.color}`}>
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
            <h1 className="text-2xl font-bold text-gray-900">My Disciplinary Cases</h1>
            <p className="text-gray-600 mt-1">
              View your disciplinary cases and their outcomes
            </p>
          </div>
          <div className="flex items-center space-x-2 text-sm text-gray-500">
            <ShieldExclamationIcon className="h-5 w-5" />
            <span>{cases.length} Case{cases.length !== 1 ? 's' : ''}</span>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white shadow rounded-lg p-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Status
            </label>
            <select
              value={filters.status}
              onChange={(e) => setFilters({ ...filters, status: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Status</option>
              <option value="open">Open</option>
              <option value="pending_hearing">Pending Hearing</option>
              <option value="pending_appeal">Pending Appeal</option>
              <option value="closed">Closed</option>
              <option value="appealed">Appealed</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Severity
            </label>
            <select
              value={filters.severity}
              onChange={(e) => setFilters({ ...filters, severity: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Severity</option>
              <option value="low">Low</option>
              <option value="moderate">Moderate</option>
              <option value="high">High</option>
              <option value="critical">Critical</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Category
            </label>
            <select
              value={filters.category}
              onChange={(e) => setFilters({ ...filters, category: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Categories</option>
              <option value="attendance">Attendance</option>
              <option value="performance">Performance</option>
              <option value="conduct">Conduct</option>
              <option value="policy_violation">Policy Violation</option>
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
              <option value="reportDate">Report Date</option>
              <option value="createdAt">Created Date</option>
              <option value="status">Status</option>
              <option value="severity">Severity</option>
            </select>
          </div>
        </div>
      </div>

      {/* Cases List */}
      <div className="bg-white shadow rounded-lg">
        {cases.length === 0 ? (
          <div className="text-center py-12">
            <ShieldExclamationIcon className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No disciplinary cases found</h3>
            <p className="mt-1 text-sm text-gray-500">
              You don't have any disciplinary cases on record.
            </p>
          </div>
        ) : (
          <div className="overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Case Number
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Category
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Report Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Severity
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
                {cases.map((caseData) => (
                  <tr key={caseData.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {caseData.caseNumber}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900 capitalize">
                        {caseData.category?.replace('_', ' ')}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatDate(caseData.reportDate)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getSeverityBadge(caseData.severity)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getStatusBadge(caseData.status)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <button
                        onClick={() => handleViewDetails(caseData)}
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

      {/* Case Detail Modal */}
      {showDetailModal && selectedCase && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-11/12 md:w-3/4 lg:w-1/2 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              {/* Modal Header */}
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900">
                  Disciplinary Case Details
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
                {/* Case Information */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <h5 className="text-sm font-medium text-gray-900 mb-2">Case Number</h5>
                    <p className="text-sm text-gray-600">{selectedCase.caseNumber}</p>
                  </div>
                  <div>
                    <h5 className="text-sm font-medium text-gray-900 mb-2">Report Date</h5>
                    <p className="text-sm text-gray-600">{formatDate(selectedCase.reportDate)}</p>
                  </div>
                  <div>
                    <h5 className="text-sm font-medium text-gray-900 mb-2">Status</h5>
                    {getStatusBadge(selectedCase.status)}
                  </div>
                  <div>
                    <h5 className="text-sm font-medium text-gray-900 mb-2">Severity</h5>
                    {getSeverityBadge(selectedCase.severity)}
                  </div>
                </div>

                {/* Case Details */}
                <div className="border-t pt-4">
                  <h5 className="text-sm font-medium text-gray-900 mb-2">Case Details</h5>
                  <div className="space-y-3">
                    <div>
                      <span className="font-medium">Category:</span> {selectedCase.category?.replace('_', ' ')}
                    </div>
                    <div>
                      <span className="font-medium">Location:</span> {selectedCase.incidentLocation || 'N/A'}
                    </div>
                    <div>
                      <span className="font-medium">Description:</span>
                      <p className="text-sm text-gray-600 mt-1">{selectedCase.description}</p>
                    </div>
                    {selectedCase.allegations && (
                      <div>
                        <span className="font-medium">Allegations:</span>
                        <p className="text-sm text-gray-600 mt-1">{selectedCase.allegations}</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Investigations */}
                {selectedCase.investigations && selectedCase.investigations.length > 0 && (
                  <div className="border-t pt-4">
                    <h5 className="text-sm font-medium text-gray-900 mb-2">Investigations</h5>
                    <div className="space-y-3">
                      {selectedCase.investigations.map((investigation) => (
                        <div key={investigation.id} className="bg-gray-50 p-3 rounded-md">
                          <div className="flex items-center justify-between mb-2">
                            <span className="font-medium text-sm">{investigation.investigator}</span>
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                              investigation.status === 'completed' ? 'bg-green-100 text-green-800' :
                              investigation.status === 'in_progress' ? 'bg-blue-100 text-blue-800' :
                              'bg-yellow-100 text-yellow-800'
                            }`}>
                              {investigation.status?.replace('_', ' ')}
                            </span>
                          </div>
                          <div className="text-xs text-gray-600 mb-2">
                            {formatDate(investigation.startDate)} - {formatDate(investigation.endDate)}
                          </div>
                          {investigation.findings && (
                            <div className="text-sm text-gray-700">
                              <span className="font-medium">Findings:</span> {investigation.findings}
                            </div>
                          )}
                          {investigation.recommendations && (
                            <div className="text-sm text-gray-700 mt-1">
                              <span className="font-medium">Recommendations:</span> {investigation.recommendations}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Decision and Outcome */}
                {(selectedCase.decision || selectedCase.penalty) && (
                  <div className="border-t pt-4">
                    <h5 className="text-sm font-medium text-gray-900 mb-2">Decision & Outcome</h5>
                    <div className="space-y-2">
                      {selectedCase.decision && (
                        <div>
                          <span className="font-medium">Decision:</span> {selectedCase.decision}
                        </div>
                      )}
                      {selectedCase.decisionDetails && (
                        <div>
                          <span className="font-medium">Decision Details:</span>
                          <p className="text-sm text-gray-600 mt-1">{selectedCase.decisionDetails}</p>
                        </div>
                      )}
                      {selectedCase.penalty && (
                        <div>
                          <span className="font-medium">Penalty:</span> {selectedCase.penalty}
                        </div>
                      )}
                      {selectedCase.decisionDate && (
                        <div>
                          <span className="font-medium">Decision Date:</span> {formatDate(selectedCase.decisionDate)}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Appeal Information */}
                {(selectedCase.appealFiled || selectedCase.appealOutcome) && (
                  <div className="border-t pt-4">
                    <h5 className="text-sm font-medium text-gray-900 mb-2">Appeal Information</h5>
                    <div className="space-y-2">
                      {selectedCase.appealFiled && (
                        <div>
                          <span className="font-medium">Appeal Filed:</span> {selectedCase.appealFiled ? 'Yes' : 'No'}
                        </div>
                      )}
                      {selectedCase.appealOutcome && (
                        <div>
                          <span className="font-medium">Appeal Outcome:</span> {selectedCase.appealOutcome}
                        </div>
                      )}
                      {selectedCase.appealDate && (
                        <div>
                          <span className="font-medium">Appeal Date:</span> {formatDate(selectedCase.appealDate)}
                        </div>
                      )}
                    </div>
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

export default EmployeeDiscipline;
