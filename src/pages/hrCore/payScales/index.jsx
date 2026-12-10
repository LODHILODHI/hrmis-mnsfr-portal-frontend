import React, { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { usePermissions } from "../../../hooks/usePermissions";
import { payScalesAPI, gradesAPI } from "../../../api/hrCore";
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
  CurrencyDollarIcon,
  ChartBarIcon,
} from "@heroicons/react/24/outline";

const PayScalesIndex = () => {
  const { user } = useSelector((state) => state.auth);
  const navigate = useNavigate();
  const { hasPermission } = usePermissions();
  const [payScales, setPayScales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({
    search: "",
    gradeId: "",
    status: "",
  });
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
  });
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedPayScale, setSelectedPayScale] = useState(null);
  const [grades, setGrades] = useState([]);

  useEffect(() => {
    fetchPayScales();
  }, [pagination.page, pagination.limit, filters]);

  useEffect(() => {
    fetchGrades();
  }, []);

  const fetchGrades = async () => {
    try {
      const response = await gradesAPI.getActive();
      const gradesData = response.data.data.grades || response.data.data || [];
      setGrades(gradesData);
    } catch (error) {
      console.error("Error fetching grades:", error);
      setGrades([]);
    }
  };

  const fetchPayScales = async () => {
    try {
      setLoading(true);
      const params = {
        page: pagination.page,
        limit: pagination.limit,
        ...filters,
      };
      const response = await payScalesAPI.getAll(params);
      setPayScales(response.data.data.payScales);
      setPagination((prev) => ({
        ...prev,
        total: response.data.totalPages * pagination.limit,
      }));
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch pay scales");
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    navigate("/hr-core/pay-scales/create");
  };

  const handleView = (id) => {
    navigate(`/hr-core/pay-scales/${id}`);
  };

  const handleEdit = (id) => {
    navigate(`/hr-core/pay-scales/${id}/edit`);
  };

  const handleDelete = async (id) => {
    const payScale = payScales.find((ps) => ps.id === id);
    setSelectedPayScale(payScale);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    try {
      await payScalesAPI.delete(selectedPayScale.id);
      setShowDeleteModal(false);
      setSelectedPayScale(null);
      fetchPayScales();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete pay scale");
    }
  };

  const handleReport = () => {
    navigate("/hr-core/pay-scales/report");
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      active: { color: "green", text: "Active" },
      inactive: { color: "gray", text: "Inactive" },
      archived: { color: "red", text: "Archived" },
    };
    const config = statusConfig[status] || { color: "gray", text: status };
    return <Badge color={config.color}>{config.text}</Badge>;
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-GY", {
      style: "currency",
      currency: "GYD",
    }).format(amount);
  };

  const columns = [
    {
      key: "id",
      label: "ID",
      render: (row) => (
        <div className="flex items-center">
          <CurrencyDollarIcon className="h-5 w-5 mr-2 text-gray-400" />
          <span className="font-medium text-sm">{row.id}</span>
        </div>
      ),
    },
    {
      key: "name",
      label: "Pay Scale",
      render: (row) => (
        <div>
          <div className="font-medium">{row.name}</div>
          <div className="text-sm text-gray-500">{row.code}</div>
        </div>
      ),
    },
    {
      key: "grade",
      label: "Grade",
      render: (row) => (
        <div>
          <div className="font-medium">{row.grade?.name}</div>
          <div className="text-sm text-gray-500">Level {row.grade?.level}</div>
        </div>
      ),
    },
    {
      key: "basicSalary",
      label: "Basic Salary",
      render: (row) => (
        <div className="font-medium text-green-600">
          {formatCurrency(row.basicSalary)}
        </div>
      ),
    },
    {
      key: "totalSteps",
      label: "Steps",
      render: (row) => (
        <div className="text-center">
          <div className="font-medium">{row.currentStep}</div>
          <div className="text-sm text-gray-500">of {row.totalSteps}</div>
        </div>
      ),
    },
    {
      key: "effectiveDate",
      label: "Effective Date",
      render: (row) => new Date(row.effectiveDate).toLocaleDateString(),
    },
    {
      key: "status",
      label: "Status",
      render: (row) => getStatusBadge(row.status),
    },
    {
      key: "actions",
      label: "Actions",
      render: (row) => (
        <div className="flex space-x-2">
          {hasPermission('hr_core', 'read') && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => handleView(row.id)}
            >
              <EyeIcon className="h-4 w-4" />
            </Button>
          )}
          {hasPermission('hr_core', 'update') && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => handleEdit(row.id)}
            >
              <PencilIcon className="h-4 w-4" />
            </Button>
          )}
          {hasPermission('hr_core', 'delete') && (
            <Button
              size="sm"
              variant="outline"
              color="red"
              onClick={() => handleDelete(row.id)}
            >
              <TrashIcon className="h-4 w-4" />
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Pay Scales</h1>
          <p className="text-gray-600 mt-1">
            Manage salary scales and compensation structures
          </p>
        </div>
        <div className="flex space-x-3">
          <Button variant="outline" onClick={handleReport}>
            <ChartBarIcon className="h-5 w-5 mr-2" />
            Report
          </Button>
          {hasPermission('hr_core', 'create') && (
            <Button onClick={handleCreate}>
              <PlusIcon className="h-5 w-5 mr-2" />
              Add Pay Scale
            </Button>
          )}
        </div>
      </div>

      {error && (
        <Alert color="red" onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      <Card>
        <div className="p-6">
          <div className="flex gap-4 mb-6">
            <div className="flex-1">
              <Input
                placeholder="Search pay scales..."
                value={filters.search}
                onChange={(e) =>
                  setFilters((prev) => ({ ...prev, search: e.target.value }))
                }
                icon={<MagnifyingGlassIcon className="h-5 w-5" />}
              />
            </div>
            <Select
              placeholder="Grade"
              value={filters.gradeId}
              onChange={(value) =>
                setFilters((prev) => ({ ...prev, gradeId: value }))
              }
              options={grades.map((grade) => ({
                value: grade.id.toString(),
                label: grade.level
                  ? `${grade.name} (Level ${grade.level})`
                  : grade.name,
              }))}
            />
            <Select
              placeholder="Status"
              value={filters.status}
              onChange={(value) =>
                setFilters((prev) => ({ ...prev, status: value }))
              }
              options={[
                { value: "active", label: "Active" },
                { value: "inactive", label: "Inactive" },
                { value: "archived", label: "Archived" },
              ]}
            />
          </div>

          <Table
            columns={columns}
            data={payScales}
            loading={loading}
            pagination={pagination}
            onPageChange={(page) =>
              setPagination((prev) => ({ ...prev, page }))
            }
          />
        </div>
      </Card>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && selectedPayScale && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3 text-center">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                Delete Pay Scale
              </h3>
              <p className="text-sm text-gray-500 mb-6">
                Are you sure you want to delete "{selectedPayScale.name}"? This
                action cannot be undone.
              </p>
              <div className="flex justify-center space-x-3">
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowDeleteModal(false);
                    setSelectedPayScale(null);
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

export default PayScalesIndex;
