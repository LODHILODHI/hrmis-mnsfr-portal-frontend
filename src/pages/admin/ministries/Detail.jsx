import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { usePermissions } from "../../../hooks/usePermissions";
import { Card, Button, Badge, Alert, Tabs } from "../../../components/shared";
import { getMinistry } from "../../../api/ministries";

const MinistryDetail = () => {
  const { id } = useParams();
  const { hasPermission } = usePermissions();
  const [ministry, setMinistry] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchMinistry();
  }, [id]);

  const fetchMinistry = async () => {
    try {
      setLoading(true);
      const response = await getMinistry(id);
      const ministryData = response.data.data.ministry;
      setMinistry(ministryData);
    } catch (err) {
      console.error("Error fetching ministry:", err);
      setError(err.response?.data?.message || "Failed to fetch ministry");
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

  if (!ministry) {
    return <Alert variant="error">Ministry not found</Alert>;
  }

  const tabItems = [
    {
      key: "overview",
      label: "Overview",
      content: (
        <div className="p-4">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Overview</h3>
          <p>Ministry Name: {ministry.name}</p>
          <p>Code: {ministry.code}</p>
          <p>Status: {ministry.status}</p>
          <p>Description: {ministry.description}</p>
        </div>
      ),
    },
    {
      key: "agencies",
      label: `Agencies (${ministry.agencies?.length || 0})`,
      content: (
        <div className="space-y-4">
          {ministry.agencies && ministry.agencies.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {ministry.agencies.map((agency) => (
                <Card key={agency.id} className="p-4">
                  <div className="space-y-2">
                    <div className="flex justify-between items-start">
                      <h4 className="font-medium text-gray-900">
                        {agency.name}
                      </h4>
                      <Badge
                        variant={
                          agency.status === "Active" ? "success" : "warning"
                        }
                        className="text-xs"
                      >
                        {agency.status}
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-500">Code: {agency.code}</p>
                    <p className="text-sm text-gray-600">
                      {agency.departments?.length || 0} departments
                    </p>
                    {agency.departments && agency.departments.length > 0 && (
                      <div className="mt-2">
                        <p className="text-xs text-gray-500 font-medium">
                          Departments:
                        </p>
                        <div className="space-y-1">
                          {agency.departments.map((dept) => (
                            <div
                              key={dept.id}
                              className="text-xs text-gray-600 flex justify-between"
                            >
                              <span>
                                {dept.name} ({dept.code})
                              </span>
                              <Badge
                                variant={
                                  dept.status === "Active"
                                    ? "success"
                                    : "warning"
                                }
                                className="text-xs"
                              >
                                {dept.status}
                              </Badge>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    <div className="flex space-x-2 pt-2">
                      {hasPermission('admin_management', 'read') && (
                        <Link
                          to={`/admin/agencies/${agency.id}`}
                          className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                        >
                          View
                        </Link>
                      )}
                      {hasPermission('admin_management', 'update') && (
                        <Link
                          to={`/admin/agencies/${agency.id}/edit`}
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
                No agencies found for this ministry.
              </p>
              {hasPermission('admin_management', 'create') && (
                <Link
                  to="/admin/agencies/create"
                  className="text-blue-600 hover:text-blue-800 font-medium"
                >
                  Add Agency
                </Link>
              )}
            </div>
          )}
        </div>
      ),
    },
    {
      key: "departments",
      label: `All Departments (${
        ministry.agencies?.reduce(
          (total, agency) => total + (agency.departments?.length || 0),
          0
        ) || 0
      })`,
      content: (
        <div className="space-y-4">
          {ministry.agencies &&
          ministry.agencies.some((agency) => agency.departments?.length > 0) ? (
            <div className="space-y-6">
              {ministry.agencies.map((agency) =>
                agency.departments && agency.departments.length > 0 ? (
                  <div key={agency.id} className="border rounded-lg p-4">
                    <h4 className="font-medium text-gray-900 mb-3">
                      {agency.name} ({agency.code})
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                      {agency.departments.map((department) => (
                        <Card key={department.id} className="p-3">
                          <div className="space-y-2">
                            <div className="flex justify-between items-start">
                              <h5 className="font-medium text-gray-900 text-sm">
                                {department.name}
                              </h5>
                              <Badge
                                variant={
                                  department.status === "Active"
                                    ? "success"
                                    : "warning"
                                }
                                className="text-xs"
                              >
                                {department.status}
                              </Badge>
                            </div>
                            <p className="text-xs text-gray-500">
                              Code: {department.code}
                            </p>
                            <div className="flex space-x-2 pt-1">
                              {hasPermission('admin_management', 'read') && (
                                <Link
                                  to={`/admin/departments/${department.id}`}
                                  className="text-blue-600 hover:text-blue-800 text-xs font-medium"
                                >
                                  View
                                </Link>
                              )}
                              {hasPermission('admin_management', 'update') && (
                                <Link
                                  to={`/admin/departments/${department.id}/edit`}
                                  className="text-green-600 hover:text-green-800 text-xs font-medium"
                                >
                                  Edit
                                </Link>
                              )}
                            </div>
                          </div>
                        </Card>
                      ))}
                    </div>
                  </div>
                ) : null
              )}
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-gray-500">
                No departments found for this ministry.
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
          <h1 className="text-2xl font-bold text-gray-900">{ministry.name}</h1>
          <p className="text-gray-600">Ministry Details</p>
        </div>
        <div className="flex space-x-3">
          <Link to="/admin/ministries">
            <Button variant="secondary">Back to Ministries</Button>
          </Link>
          {hasPermission('admin_management', 'update') && (
            <Link to={`/admin/ministries/${id}/edit`}>
              <Button variant="primary">Edit Ministry</Button>
            </Link>
          )}
        </div>
      </div>

      <Tabs items={tabItems} defaultActiveKey="overview" />
    </div>
  );
};

export default MinistryDetail;
