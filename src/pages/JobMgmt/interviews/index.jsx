import React, { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { interviewsAPI } from "../../../api";
import { usePermissions } from "../../../hooks/usePermissions";
import {
  Button,
  Card,
  Input,
  Select,
  Table,
  Badge,
  Alert,
} from "../../../components/shared";
import {
  PlusIcon,
  MagnifyingGlassIcon,
  EyeIcon,
  PencilIcon,
  TrashIcon,
  UserGroupIcon,
  DocumentTextIcon,
  CalendarIcon,
} from "@heroicons/react/24/outline";

const InterviewsIndex = () => {
  const { user } = useSelector((state) => state.auth);
  const navigate = useNavigate();
  const { hasPermission } = usePermissions();
  const [activeTab, setActiveTab] = useState("panels");
  const [panels, setPanels] = useState([]);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({
    search: "",
    status: "",
  });
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
  });

  console.log("InterviewsIndex component rendered", {
    activeTab,
    panels,
    results,
    loading,
    error,
  });

  // Initial load of panels
  useEffect(() => {
    fetchPanels();
  }, []);

  // Fetch data when tab changes
  useEffect(() => {
    if (activeTab === "panels") {
      fetchPanels();
    } else if (activeTab === "results") {
      fetchResults();
    }
  }, [activeTab]);

  const fetchPanels = async () => {
    try {
      setLoading(true);
      const params = {
        page: pagination.page,
        limit: pagination.limit,
        ...filters,
      };
      const response = await interviewsAPI.getAllPanels(params);
      console.log("Panels response:", response);
      setPanels(response.data || []);
      setPagination((prev) => ({
        ...prev,
        total: response.total || 0,
      }));
    } catch (err) {
      console.error("Error fetching panels:", err);
      setError(
        err.response?.data?.message || "Failed to fetch interview panels"
      );
      setPanels([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchResults = async () => {
    try {
      setLoading(true);
      const params = {
        page: pagination.page,
        limit: pagination.limit,
        ...filters,
      };
      const response = await interviewsAPI.getAllResults(params);
      console.log("Results response:", response);
      setResults(response.data || []);
      setPagination((prev) => ({
        ...prev,
        total: response.total || 0,
      }));
    } catch (err) {
      console.error("Error fetching results:", err);
      setError(
        err.response?.data?.message || "Failed to fetch interview results"
      );
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  const handleCreatePanel = () => {
    navigate("/interviews/panels/create");
  };

  const handleCreateResult = () => {
    navigate("/interviews/results/create");
  };

  const handleViewPanel = (id) => {
    navigate(`/interviews/panels/${id}`);
  };

  const handleViewResult = (id) => {
    navigate(`/interviews/results/${id}`);
  };

  const handleEditPanel = (id) => {
    navigate(`/interviews/panels/${id}/edit`);
  };

  const handleEditResult = (id) => {
    navigate(`/interviews/results/${id}/edit`);
  };

  const handleDeletePanel = async (id) => {
    if (
      window.confirm("Are you sure you want to delete this interview panel?")
    ) {
      try {
        await interviewsAPI.deletePanel(id);
        fetchPanels();
      } catch (err) {
        setError(
          err.response?.data?.message || "Failed to delete interview panel"
        );
      }
    }
  };

  const handleDeleteResult = async (id) => {
    if (
      window.confirm("Are you sure you want to delete this interview result?")
    ) {
      try {
        await interviewsAPI.deleteResult(id);
        fetchResults();
      } catch (err) {
        setError(
          err.response?.data?.message || "Failed to delete interview result"
        );
      }
    }
  };

  const getStatusBadge = (status) => {
    if (!status) return <Badge color="gray">Unknown</Badge>;
    const statusConfig = {
      scheduled: { color: "blue", text: "Scheduled" },
      completed: { color: "green", text: "Completed" },
      cancelled: { color: "red", text: "Cancelled" },
    };
    const config = statusConfig[status] || { color: "gray", text: status };
    return <Badge color={config.color}>{config.text}</Badge>;
  };

  const getDecisionBadge = (decision) => {
    if (!decision) return <Badge color="gray">Unknown</Badge>;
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

  const panelColumns = [
    {
      key: "panelName",
      label: "Panel Name",
      render: (item) => (
        <div className="flex items-center">
          <UserGroupIcon className="h-5 w-5 mr-2 text-gray-400" />
          <span className="font-medium">{item?.panelName || "N/A"}</span>
        </div>
      ),
    },
    {
      key: "interviewDate",
      label: "Interview Date",
      render: (item) => (
        <div className="flex items-center">
          <CalendarIcon className="h-5 w-5 mr-2 text-gray-400" />
          <span>
            {item?.interviewDate
              ? new Date(item.interviewDate).toLocaleDateString()
              : "N/A"}
          </span>
        </div>
      ),
    },
    {
      key: "status",
      label: "Status",
      render: (item) => getStatusBadge(item?.status),
    },
    {
      key: "createdAt",
      label: "Created",
      render: (item) =>
        item?.createdAt ? new Date(item.createdAt).toLocaleDateString() : "N/A",
    },
    {
      key: "actions",
      label: "Actions",
      render: (item) => {
        const canView = hasPermission('job_management', 'read');
        const canEdit = hasPermission('job_management', 'update');
        const canDelete = hasPermission('job_management', 'delete');
        
        return (
          <div className="flex space-x-2">
            {canView && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleViewPanel(item.id)}
                title="View Panel Details"
              >
                <EyeIcon className="h-4 w-4" />
              </Button>
            )}
            {canEdit && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleEditPanel(item.id)}
                title="Edit Panel"
              >
                <PencilIcon className="h-4 w-4" />
              </Button>
            )}
            {canDelete && (
              <Button
                size="sm"
                variant="outline"
                color="red"
                onClick={() => handleDeletePanel(item.id)}
                title="Delete Panel"
              >
                <TrashIcon className="h-4 w-4" />
              </Button>
            )}
          </div>
        );
      },
    },
  ];

  const resultColumns = [
    {
      key: "applicantName",
      label: "Applicant",
      render: (item) => (
        <div className="flex items-center">
          <UserGroupIcon className="h-5 w-5 mr-2 text-gray-400" />
          <span className="font-medium">
            {item?.application?.firstName && item?.application?.lastName
              ? `${item.application.firstName} ${item.application.lastName}`
              : "N/A"}
          </span>
        </div>
      ),
    },
    {
      key: "interviewDate",
      label: "Interview Date",
      render: (item) => (
        <div className="flex items-center">
          <CalendarIcon className="h-5 w-5 mr-2 text-gray-400" />
          <span>
            {item?.panel?.interviewDate
              ? new Date(item.panel.interviewDate).toLocaleDateString()
              : "N/A"}
          </span>
        </div>
      ),
    },
    {
      key: "decision",
      label: "Decision",
      render: (item) => getDecisionBadge(item?.decision),
    },
    {
      key: "score",
      label: "Score",
      render: (item) => `${item?.totalScore || 0}/100`,
    },
    {
      key: "createdAt",
      label: "Created",
      render: (item) =>
        item?.createdAt ? new Date(item.createdAt).toLocaleDateString() : "N/A",
    },
    {
      key: "actions",
      label: "Actions",
      render: (item) => {
        const canView = hasPermission('job_management', 'read');
        const canEdit = hasPermission('job_management', 'update');
        const canDelete = hasPermission('job_management', 'delete');
        
        return (
          <div className="flex space-x-2">
            {canView && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleViewResult(item.id)}
                title="View Result Details"
              >
                <EyeIcon className="h-4 w-4" />
              </Button>
            )}
            {canEdit && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleEditResult(item.id)}
                title="Edit Result"
              >
                <PencilIcon className="h-4 w-4" />
              </Button>
            )}
            {canDelete && (
              <Button
                size="sm"
                variant="outline"
                color="red"
                onClick={() => handleDeleteResult(item.id)}
                title="Delete Result"
              >
                <TrashIcon className="h-4 w-4" />
              </Button>
            )}
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Interviews</h1>
      </div>

      {error && (
        <Alert color="red" onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {/* Debug info */}
      {/* <div className="bg-yellow-50 border border-yellow-200 rounded p-4 mb-4">
        <p className="text-sm text-yellow-800">
          Debug: Loading={loading.toString()}, Panels={panels.length}, Results=
          {results.length}, ActiveTab={activeTab}
        </p>
      </div> */}

      {/* Simple test content */}
      <div className="bg-white shadow rounded-lg p-6">
        <h2 className="text-lg font-medium text-gray-900 mb-4">
          Interview Management
        </h2>
        <div className="space-y-4">
          <div className="flex space-x-4">
            <Button onClick={handleCreatePanel}>
              <PlusIcon className="h-5 w-5 mr-2" />
              Create Interview Panel
            </Button>
            <Button onClick={handleCreateResult}>
              <PlusIcon className="h-5 w-5 mr-2" />
              Create Interview Result
            </Button>
          </div>

          <div className="border-t pt-4">
            <h3 className="text-md font-medium text-gray-900 mb-2">
              Quick Stats
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-blue-50 p-3 rounded">
                <p className="text-sm text-blue-600">
                  Interview Panels: {panels.length}
                </p>
              </div>
              <div className="bg-green-50 p-3 rounded">
                <p className="text-sm text-green-600">
                  Interview Results: {results.length}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="bg-white shadow rounded-lg">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8 px-6">
            <button
              onClick={() => setActiveTab("panels")}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === "panels"
                  ? "border-blue-500 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              Interview Panels
            </button>
            <button
              onClick={() => setActiveTab("results")}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === "results"
                  ? "border-blue-500 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              Interview Results
            </button>
          </nav>
        </div>

        <div className="p-6">
          {activeTab === "panels" ? (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-lg font-medium text-gray-900">
                  Interview Panels
                </h2>
                {hasPermission('job_management', 'create') && (
                  <Button onClick={handleCreatePanel}>
                    <PlusIcon className="h-5 w-5 mr-2" />
                    Add Panel
                  </Button>
                )}
              </div>

              <div className="flex gap-4 mb-6">
                <div className="flex-1">
                  <Input
                    placeholder="Search panel names..."
                    value={filters.search}
                    onChange={(e) =>
                      setFilters((prev) => ({
                        ...prev,
                        search: e.target.value,
                      }))
                    }
                    icon={<MagnifyingGlassIcon className="h-5 w-5" />}
                  />
                </div>
                <Select
                  placeholder="Status"
                  value={filters.status}
                  onChange={(value) =>
                    setFilters((prev) => ({ ...prev, status: value }))
                  }
                  options={[
                    { value: "scheduled", label: "Scheduled" },
                    { value: "completed", label: "Completed" },
                    { value: "cancelled", label: "Cancelled" },
                  ]}
                />
              </div>

              {!loading && panels.length === 0 ? (
                <div className="text-center py-8">
                  <UserGroupIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    No Interview Panels
                  </h3>
                  <p className="text-gray-500 mb-4">
                    Get started by creating your first interview panel.
                  </p>
                  <Button onClick={handleCreatePanel}>
                    <PlusIcon className="h-5 w-5 mr-2" />
                    Create Panel
                  </Button>
                </div>
              ) : (
                <Table
                  columns={panelColumns}
                  data={panels}
                  loading={loading}
                  pagination={pagination}
                  onPageChange={(page) =>
                    setPagination((prev) => ({ ...prev, page }))
                  }
                />
              )}
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-lg font-medium text-gray-900">
                  Interview Results
                </h2>
                {hasPermission('job_management', 'create') && (
                  <Button onClick={handleCreateResult}>
                    <PlusIcon className="h-5 w-5 mr-2" />
                    Add Result
                  </Button>
                )}
              </div>

              <div className="flex gap-4 mb-6">
                <div className="flex-1">
                  <Input
                    placeholder="Search applicant names..."
                    value={filters.search}
                    onChange={(e) =>
                      setFilters((prev) => ({
                        ...prev,
                        search: e.target.value,
                      }))
                    }
                    icon={<MagnifyingGlassIcon className="h-5 w-5" />}
                  />
                </div>
                <Select
                  placeholder="Decision"
                  value={filters.status}
                  onChange={(value) =>
                    setFilters((prev) => ({ ...prev, status: value }))
                  }
                  options={[
                    { value: "passed", label: "Passed" },
                    { value: "failed", label: "Failed" },
                    { value: "pending", label: "Pending" },
                  ]}
                />
              </div>

              {!loading && results.length === 0 ? (
                <div className="text-center py-8">
                  <DocumentTextIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    No Interview Results
                  </h3>
                  <p className="text-gray-500 mb-4">
                    Interview results will appear here once they are recorded.
                  </p>
                  <Button onClick={handleCreateResult}>
                    <PlusIcon className="h-5 w-5 mr-2" />
                    Add Result
                  </Button>
                </div>
              ) : (
                <Table
                  columns={resultColumns}
                  data={results}
                  loading={loading}
                  pagination={pagination}
                  onPageChange={(page) =>
                    setPagination((prev) => ({ ...prev, page }))
                  }
                />
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default InterviewsIndex;
