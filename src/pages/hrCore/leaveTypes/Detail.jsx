import React from "react";
import GenericDetail from "../genericDetail";
import { leaveTypesAPI } from "../../../api/hrCore";

const LeaveTypeDetail = () => {
  const fields = [
    {
      name: "name",
      label: "Leave Type Name",
      type: "text",
    },
    {
      name: "code",
      label: "Code",
      type: "text",
    },
    {
      name: "type",
      label: "Type",
      type: "text",
    },
    {
      name: "defaultDays",
      label: "Default Days",
      type: "number",
    },
    {
      name: "description",
      label: "Description",
      type: "textarea",
    },
    {
      name: "status",
      label: "Status",
      type: "status",
    },
    {
      name: "createdAt",
      label: "Created At",
      type: "datetime",
    },
    {
      name: "updatedAt",
      label: "Updated At",
      type: "datetime",
    },
  ];

  return (
    <GenericDetail
      title="Leave Type"
      api={leaveTypesAPI}
      fields={fields}
      basePath="/hr-core/leave-types"
    />
  );
};

export default LeaveTypeDetail;
