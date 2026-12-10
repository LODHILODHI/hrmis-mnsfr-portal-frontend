import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { usePermissions } from "../../../hooks/usePermissions";
import { Card, Button, Badge, Alert, Tabs } from "../../../components/shared";
import { getDepartment } from "../../../api/departments";

const DepartmentDetail = () => {
  const { id } = useParams();
  const { hasPermission } = usePermissions();
  const [department, setDepartment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchDepartment();
  }, [id]);

  const fetchDepartment = async () => {
    try {
      setLoading(true);
      const response = await getDepartment(id);
      setDepartment(response.data.data.department);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch department");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return <Alert variant="error">{error}</Alert>;
  }

  if (!department) {
    return <Alert variant="error">Department not found</Alert>;
  }

  const tabItems = [
    {
      key: "overview",
      label: "Overview",
      content: (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                Basic Information
              </h3>
              <dl className="space-y-3">
                <div>
                  <dt className="text-sm font-medium text-gray-500">Name</dt>
                  <dd className="text-sm text-gray-900">{department.name}</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-500">Code</dt>
                  <dd className="text-sm text-gray-900">{department.code}</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-500">Agency</dt>
                  <dd className="text-sm text-gray-900">
                    {department.agency?.name || "N/A"}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-500">
                    Ministry
                  </dt>
                  <dd className="text-sm text-gray-900">
                    {department.ministry?.name || "N/A"}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-500">Status</dt>
                  <dd>
                    <Badge
                      variant={
                        department.status === "Active" ? "success" : "warning"
                      }
                    >
                      {department.status}
                    </Badge>
                  </dd>
                </div>
                {department.description && (
                  <div>
                    <dt className="text-sm font-medium text-gray-500">
                      Description
                    </dt>
                    <dd className="text-sm text-gray-900">
                      {department.description}
                    </dd>
                  </div>
                )}
              </dl>
            </div>

            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                Contact Information
              </h3>
              <dl className="space-y-3">
                {department.address && (
                  <div>
                    <dt className="text-sm font-medium text-gray-500">
                      Address
                    </dt>
                    <dd className="text-sm text-gray-900">
                      {department.address}
                    </dd>
                  </div>
                )}
                {department.phone && (
                  <div>
                    <dt className="text-sm font-medium text-gray-500">Phone</dt>
                    <dd className="text-sm text-gray-900">
                      {department.phone}
                    </dd>
                  </div>
                )}
                {department.email && (
                  <div>
                    <dt className="text-sm font-medium text-gray-500">Email</dt>
                    <dd className="text-sm text-gray-900">
                      <a
                        href={`mailto:${department.email}`}
                        className="text-blue-600 hover:text-blue-800"
                      >
                        {department.email}
                      </a>
                    </dd>
                  </div>
                )}
              </dl>
            </div>
          </div>
        </div>
      ),
    },
    {
      key: "hierarchy",
      label: "Organizational Hierarchy",
      content: (
        <div className="space-y-4">
          <div className="bg-gray-50 p-4 rounded-lg">
            <h4 className="text-lg font-medium text-gray-900 mb-3">
              Department Structure
            </h4>
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <span className="text-sm font-medium text-gray-500">
                  Ministry:
                </span>
                <span className="text-sm text-gray-900">
                  {department.ministry?.name || "N/A"}
                </span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-sm font-medium text-gray-500">
                  Agency:
                </span>
                <span className="text-sm text-gray-900">
                  {department.agency?.name || "N/A"}
                </span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-sm font-medium text-gray-500">
                  Department:
                </span>
                <span className="text-sm text-gray-900 font-medium">
                  {department.name}
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card className="p-4">
              <h5 className="font-medium text-gray-900 mb-2">Parent Agency</h5>
              <p className="text-sm text-gray-600">
                {department.agency?.name || "N/A"}
              </p>
              <p className="text-xs text-gray-500 mt-1">
                Code: {department.agency?.code || "N/A"}
              </p>
              <div className="mt-3">
                <Link
                  to={`/admin/agencies/${department.agency?.id}`}
                  className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                >
                  View Agency Details →
                </Link>
              </div>
            </Card>

            <Card className="p-4">
              <h5 className="font-medium text-gray-900 mb-2">
                Parent Ministry
              </h5>
              <p className="text-sm text-gray-600">
                {department.ministry?.name || "N/A"}
              </p>
              <p className="text-xs text-gray-500 mt-1">
                Code: {department.ministry?.code || "N/A"}
              </p>
              <div className="mt-3">
                <Link
                  to={`/admin/ministries/${department.ministry?.id}`}
                  className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                >
                  View Ministry Details →
                </Link>
              </div>
            </Card>
          </div>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {department.name}
          </h1>
          <p className="text-gray-600">Department Details</p>
        </div>
        <div className="flex space-x-3">
          <Link to="/admin/departments">
            <Button variant="secondary">Back to Departments</Button>
          </Link>
          {hasPermission('admin_management', 'update') && (
            <Link to={`/admin/departments/${id}/edit`}>
              <Button variant="primary">Edit Department</Button>
            </Link>
          )}
        </div>
      </div>

      <Tabs items={tabItems} defaultActiveKey="overview" />
    </div>
  );
};

export default DepartmentDetail;
