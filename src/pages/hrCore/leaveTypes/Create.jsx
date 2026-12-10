import React from "react";
import GenericForm from "../genericForm";
import { leaveTypesAPI } from "../../../api/hrCore";

const LeaveTypeCreate = () => {
  const fields = [
    {
      name: "name",
      label: "Leave Type Name",
      type: "text",
      required: true,
      placeholder: "Enter leave type name",
    },
    {
      name: "code",
      label: "Code",
      type: "text",
      required: true,
      placeholder: "Enter unique code",
    },

    {
      name: "defaultDays",
      label: "Default Days",
      type: "number",
      required: true,
      placeholder: "Enter default days",
      min: 0,
    },
    {
      name: "description",
      label: "Description",
      type: "textarea",
      placeholder: "Enter description",
      rows: 3,
    },
    {
      name: "status",
      label: "Status",
      type: "select",
      required: true,
      options: [
        { value: "active", label: "Active" },
        { value: "inactive", label: "Inactive" },
      ],
    },
  ];

  return (
    <GenericForm
      title="Leave Type"
      api={leaveTypesAPI}
      fields={fields}
      basePath="/hr-core/leave-types"
      isEdit={false}
    />
  );
};

export default LeaveTypeCreate;
