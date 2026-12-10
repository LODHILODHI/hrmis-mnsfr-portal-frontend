import React from "react";
import GenericDetail from "../genericDetail";
import { contractTypesAPI } from "../../../api/hrCore";

const ContractTypeDetail = () => {
  const fields = [
    {
      name: "name",
      label: "Contract Type Name",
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
      name: "duration",
      label: "Duration (months)",
      type: "number",
    },
    {
      name: "noticePeriod",
      label: "Notice Period (days)",
      type: "number",
    },
    {
      name: "requiresRenewal",
      label: "Requires Renewal",
      type: "boolean",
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
      title="Contract Type"
      api={contractTypesAPI}
      fields={fields}
      basePath="/hr-core/contract-types"
    />
  );
};

export default ContractTypeDetail;
