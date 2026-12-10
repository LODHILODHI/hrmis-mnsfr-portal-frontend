import React from "react";
import GenericDetail from "../genericDetail";
import { policiesAPI } from "../../../api/hrCore";

const PolicyDetail = () => {
  const fields = [
    {
      name: "title",
      label: "Policy Title",
      type: "text",
    },
    {
      name: "code",
      label: "Code",
      type: "text",
    },
    {
      name: "category",
      label: "Category",
      type: "text",
    },
    {
      name: "version",
      label: "Version",
      type: "text",
    },
    {
      name: "content",
      label: "Content",
      type: "textarea",
    },
    {
      name: "summary",
      label: "Summary",
      type: "textarea",
    },
    {
      name: "effectiveDate",
      label: "Effective Date",
      type: "date",
    },
    {
      name: "expiryDate",
      label: "Expiry Date",
      type: "date",
    },
    {
      name: "approvalRequired",
      label: "Approval Required",
      type: "boolean",
    },
    {
      name: "approvalLevel",
      label: "Approval Level",
      type: "number",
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
      title="Policy"
      api={policiesAPI}
      fields={fields}
      basePath="/hr-core/policies"
    />
  );
};

export default PolicyDetail;
