import React from "react";
import GenericIndex from "../genericIndex";
import { leaveTypesAPI } from "../../../api/hrCore";
import { Badge } from "../../../components/shared";

const LeaveTypes = () => {
  const getStatusBadge = (status) => {
    const statusConfig = {
      active: { color: "bg-green-100 text-green-800", label: "Active" },
      inactive: { color: "bg-red-100 text-red-800", label: "Inactive" },
      archived: { color: "bg-gray-100 text-gray-800", label: "Archived" },
    };
    const config = statusConfig[status] || {
      color: "bg-gray-100 text-gray-800",
      label: status,
    };
    return <Badge className={config.color}>{config.label}</Badge>;
  };

  const formatDate = (dateString) => {
    if (!dateString) return "-";
    return new Date(dateString).toLocaleDateString();
  };

  const columns = [
    { key: "name", label: "Name", sortable: true },
    { key: "code", label: "Code", sortable: true },
    { key: "defaultDays", label: "Default Days", sortable: true },
    { key: "description", label: "Description" },
    {
      key: "status",
      label: "Status",
      sortable: true,
      render: (row) => getStatusBadge(row.status),
    },
    {
      key: "createdAt",
      label: "Created",
      sortable: true,
      type: "date",
      render: (row) => formatDate(row.createdAt),
    },
  ];

  const filterOptions = {};

  return (
    <GenericIndex
      title="Leave Types"
      api={leaveTypesAPI}
      columns={columns}
      basePath="/hr-core/leave-types"
      searchFields={["name", "code", "description"]}
      filterOptions={filterOptions}
      statusField="status"
    />
  );
};

export default LeaveTypes;
