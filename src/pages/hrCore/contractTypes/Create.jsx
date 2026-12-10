import React from "react";
import GenericForm from "../genericForm";
import { contractTypesAPI } from "../../../api/hrCore";

const ContractTypeCreate = () => {
  const fields = [
    {
      name: "name",
      label: "Contract Type Name",
      type: "text",
      required: true,
      placeholder: "Enter contract type name",
    },
    {
      name: "code",
      label: "Code",
      type: "text",
      required: true,
      placeholder: "Enter unique code",
    },
    {
      name: "type",
      label: "Type",
      type: "select",
      required: true,
      options: [
        { value: "permanent", label: "Permanent" },
        { value: "temporary", label: "Temporary" },
        { value: "contract", label: "Contract" },
        { value: "probation", label: "Probation" },
        { value: "internship", label: "Internship" },
      ],
    },
    {
      name: "duration",
      label: "Duration (months)",
      type: "number",
      placeholder: "Enter duration in months",
      min: 0,
    },
    {
      name: "noticePeriod",
      label: "Notice Period (days)",
      type: "number",
      placeholder: "Enter notice period in days",
      min: 0,
    },
    {
      name: "requiresRenewal",
      label: "Requires Renewal",
      type: "checkbox",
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
      title="Contract Type"
      api={contractTypesAPI}
      fields={fields}
      basePath="/hr-core/contract-types"
      isEdit={false}
    />
  );
};

export default ContractTypeCreate;
