import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { usePermissions } from "../../../hooks/usePermissions";
import { Card, Button, Badge, Alert, Tabs } from "../../../components/shared";
import { getAgency } from "../../../api/agencies";

const AgencyDetail = () => {
  const { id } = useParams();
  const { hasPermission } = usePermissions();
  const [agency, setAgency] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchAgency();
  }, [id]);

  const fetchAgency = async () => {
    try {
      setLoading(true);
      const response = await getAgency(id);
      setAgency(response.data.data.agency);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch agency");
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

  if (!agency) {
    return <Alert variant="error">Agency not found</Alert>;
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
                  <dd className="text-sm text-gray-900">{agency.name}</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-500">Code</dt>
                  <dd className="text-sm text-gray-900">{agency.code}</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-500">
                    Ministry
                  </dt>
                  <dd className="text-sm text-gray-900">
                    {agency.ministry?.name || "N/A"}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-500">Status</dt>
                  <dd>
                    <Badge
                      variant={
                        agency.status === "Active" ? "success" : "warning"
                      }
                    >
                      {agency.status}
                    </Badge>
                  </dd>
                </div>
                {agency.description && (
                  <div>
                    <dt className="text-sm font-medium text-gray-500">
                      Description
                    </dt>
                    <dd className="text-sm text-gray-900">
                      {agency.description}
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
                {agency.address && (
                  <div>
                    <dt className="text-sm font-medium text-gray-500">
                      Address
                    </dt>
                    <dd className="text-sm text-gray-900">{agency.address}</dd>
                  </div>
                )}
                {agency.phone && (
                  <div>
                    <dt className="text-sm font-medium text-gray-500">Phone</dt>
                    <dd className="text-sm text-gray-900">{agency.phone}</dd>
                  </div>
                )}
                {agency.email && (
                  <div>
                    <dt className="text-sm font-medium text-gray-500">Email</dt>
                    <dd className="text-sm text-gray-900">
                      <a
                        href={`mailto:${agency.email}`}
                        className="text-blue-600 hover:text-blue-800"
                      >
                        {agency.email}
                      </a>
                    </dd>
                  </div>
                )}
                {agency.website && (
                  <div>
                    <dt className="text-sm font-medium text-gray-500">
                      Website
                    </dt>
                    <dd className="text-sm text-gray-900">
                      <a
                        href={agency.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:text-blue-800"
                      >
                        {agency.website}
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
      key: "departments",
      label: `Departments (${agency.departments?.length || 0})`,
      content: (
        <div className="space-y-4">
          {agency.departments && agency.departments.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {agency.departments.map((department) => (
                <Card key={department.id} className="p-4">
                  <div className="space-y-2">
                    <div className="flex justify-between items-start">
                      <h4 className="font-medium text-gray-900">
                        {department.name}
                      </h4>
                      <Badge
                        variant={
                          department.status === "Active" ? "success" : "warning"
                        }
                        className="text-xs"
                      >
                        {department.status}
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-500">
                      Code: {department.code}
                    </p>
                    <div className="flex space-x-2 pt-2">
                      {hasPermission('admin_management', 'read') && (
                        <Link
                          to={`/admin/departments/${department.id}`}
                          className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                        >
                          View
                        </Link>
                      )}
                      {hasPermission('admin_management', 'update') && (
                        <Link
                          to={`/admin/departments/${department.id}/edit`}
                          className="text-green-600 hover:text-green-800 text-sm font-medium"
                        >
                          Edit
                        </Link>
                      )}
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-gray-500">
                No departments found for this agency.
              </p>
              {hasPermission('admin_management', 'create') && (
                <Link
                  to="/admin/departments/create"
                  className="text-blue-600 hover:text-blue-800 font-medium"
                >
                  Add Department
                </Link>
              )}
            </div>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{agency.name}</h1>
          <p className="text-gray-600">Agency Details</p>
        </div>
        <div className="flex space-x-3">
          <Link to="/admin/agencies">
            <Button variant="secondary">Back to Agencies</Button>
          </Link>
          {hasPermission('admin_management', 'update') && (
            <Link to={`/admin/agencies/${id}/edit`}>
              <Button variant="primary">Edit Agency</Button>
            </Link>
          )}
        </div>
      </div>

      <Tabs items={tabItems} defaultActiveKey="overview" />
    </div>
  );
};

export default AgencyDetail;
