import React, { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { memosAPI } from "../../../api";
import { usePermissions } from "../../../hooks/usePermissions";
// Memo index component - updated to fix memoNumber error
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
  DocumentTextIcon,
} from "@heroicons/react/24/outline";

const MemosIndex = () => {
  const { user } = useSelector((state) => state.auth);
  const navigate = useNavigate();
  const { hasPermission } = usePermissions();
  const [memos, setMemos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({
    search: "",
    type: "",
    status: "",
  });
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
  });
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedMemo, setSelectedMemo] = useState(null);

  useEffect(() => {
    fetchMemos();
  }, [pagination.page, pagination.limit, filters]);

  const fetchMemos = async () => {
    try {
      setLoading(true);
      const params = {
        page: pagination.page,
        limit: pagination.limit,
        ...filters,
      };
      const response = await memosAPI.getAll(params);
      console.log("API Response:", response.data.memos); // Debug log
      console.log("Memos array length:", response.data.memos?.length); // Debug log
      console.log("First memo:", response.data.memos?.[0]); // Debug log

      // Ensure we have a valid array
      const memosArray = Array.isArray(response.data.memos)
        ? response.data.memos
        : [];
      setMemos(memosArray);

      setPagination((prev) => ({
        ...prev,
        total: response.data.totalPages * pagination.limit,
      }));
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch memos");
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    navigate("/memos/create");
  };

  const handleView = (id) => {
    navigate(`/memos/${id}`);
  };

  const handleEdit = (id) => {
    navigate(`/memos/${id}/edit`);
  };

  const handleDelete = async (id) => {
    const memo = memos.find((m) => m.id === id);
    setSelectedMemo(memo);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    try {
      await memosAPI.delete(selectedMemo.id);
      setShowDeleteModal(false);
      setSelectedMemo(null);
      fetchMemos();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete memo");
    }
  };

  const getTypeBadge = (type) => {
    const typeConfig = {
      initial: { color: "blue", text: "Initial" },
      external: { color: "purple", text: "External" },
      pensionable: { color: "green", text: "Pensionable" },
      interview_result: { color: "orange", text: "Interview Result" },
    };
    const config = typeConfig[type] || { color: "gray", text: type };
    return <Badge color={config.color}>{config.text}</Badge>;
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      draft: { color: "gray", text: "Draft" },
      pending: { color: "yellow", text: "Pending" },
      approved: { color: "green", text: "Approved" },
      rejected: { color: "red", text: "Rejected" },
      sent_external: { color: "blue", text: "Sent External" },
      approved_external: { color: "green", text: "Approved by External" },
      rejected_external: { color: "red", text: "Rejected by External" },
    };
    const config = statusConfig[status] || { color: "gray", text: status };
    return <Badge color={config.color}>{config.text}</Badge>;
  };

  const columns = [
    {
      key: "id",
      label: "Memo ID",
      render: (row) => (
        <div className="flex items-center">
          <DocumentTextIcon className="h-5 w-5 mr-2 text-gray-400" />
          <span className="font-medium text-sm">{row.id}</span>
        </div>
      ),
    },
    {
      key: "subject",
      label: "Subject",
      render: (row) => (
        <div>
          <div className="font-medium">{row.subject}</div>
          <div className="text-sm text-gray-500">
            {/* <div 
              className="prose prose-sm max-w-none line-clamp-2"
              dangerouslySetInnerHTML={{ 
                __html: row.content?.slice(0, 100) + '...' || 'No content available'
              }}
            /> */}
          </div>
        </div>
      ),
    },
    {
      key: "type",
      label: "Type",
      render: (row) => getTypeBadge(row.type),
    },
    {
      key: "recipient",
      label: "Recipient",
      render: (row) => (
        <div>
          <div className="font-medium">
            {row.recipient?.firstName} {row.recipient?.lastName}
          </div>
          <div className="text-sm text-gray-500">
            {row.recipient?.role?.name}
          </div>
        </div>
      ),
    },
    {
      key: "status",
      label: "Status",
      render: (row) => getStatusBadge(row.status),
    },
    {
      key: "createdAt",
      label: "Created",
      render: (row) => new Date(row.createdAt).toLocaleDateString(),
    },
    {
      key: "actions",
      label: "Actions",
      render: (row) => {
        const canView = hasPermission('job_management', 'read');
        const canEdit = hasPermission('job_management', 'update');
        const canDelete = hasPermission('job_management', 'delete');
        
        return (
          <div className="flex space-x-2">
            {canView && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleView(row.id)}
                title="View Memo Details"
              >
                <EyeIcon className="h-4 w-4" />
              </Button>
            )}
            {canEdit && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleEdit(row.id)}
                title="Edit Memo"
              >
                <PencilIcon className="h-4 w-4" />
              </Button>
            )}
            {canDelete && (
              <Button
                size="sm"
                variant="outline"
                color="red"
                onClick={() => handleDelete(row.id)}
                title="Delete Memo"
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
        <h1 className="text-2xl font-bold text-gray-900">Memos</h1>
        {hasPermission('job_management', 'create') && (
          <Button onClick={handleCreate}>
            <PlusIcon className="h-5 w-5 mr-2" />
            Add Memo
          </Button>
        )}
      </div>

      {error && (
        <Alert color="red" onClose={() => setError(null)}>
          {error.message || "Not found"}
        </Alert>
      )}

      <Card>
        <div className="p-6">
          <div className="flex gap-4 mb-6">
            <div className="flex-1">
              <Input
                placeholder="Search memos..."
                value={filters.search}
                onChange={(e) =>
                  setFilters((prev) => ({ ...prev, search: e.target.value }))
                }
                icon={<MagnifyingGlassIcon className="h-5 w-5" />}
              />
            </div>
            <Select
              placeholder="Type"
              value={filters.type}
              onChange={(value) =>
                setFilters((prev) => ({ ...prev, type: value }))
              }
              options={[
                { value: "initial", label: "Initial" },
                { value: "external", label: "External" },
                { value: "pensionable", label: "Pensionable" },
                { value: "interview_result", label: "Interview Result" },
              ]}
            />
            <Select
              placeholder="Status"
              value={filters.status}
              onChange={(value) =>
                setFilters((prev) => ({ ...prev, status: value }))
              }
              options={[
                { value: "draft", label: "Draft" },
                { value: "pending", label: "Pending" },
                { value: "approved", label: "Approved" },
                { value: "rejected", label: "Rejected" },
                { value: "sent_external", label: "Sent External" },
                { value: "approved_external", label: "Approved by External" },
                { value: "rejected_external", label: "Rejected by External" },
              ]}
            />
          </div>

          <Table
            columns={columns}
            data={Array.isArray(memos) ? memos : []}
            loading={loading}
            pagination={pagination}
            onPageChange={(page) =>
              setPagination((prev) => ({ ...prev, page }))
            }
          />
        </div>
      </Card>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && selectedMemo && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3 text-center">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                Delete Memo
              </h3>
              <p className="text-sm text-gray-500 mb-6">
                Are you sure you want to delete "{selectedMemo.subject}"? This
                action cannot be undone.
              </p>
              <div className="flex justify-center space-x-3">
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowDeleteModal(false);
                    setSelectedMemo(null);
                  }}
                >
                  Cancel
                </Button>
                <Button color="red" onClick={confirmDelete}>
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

export default MemosIndex;
