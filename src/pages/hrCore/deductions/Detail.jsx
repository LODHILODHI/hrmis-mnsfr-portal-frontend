import React from "react";
import GenericDetail from "../genericDetail";
import { deductionsAPI } from "../../../api/hrCore";

const DeductionDetail = () => {
  const fields = [
    {
      name: "name",
      label: "Deduction Name",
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
      name: "type",
      label: "Type",
      type: "text",
    },
    {
      name: "amount",
      label: "Amount",
      type: "currency",
    },
    {
      name: "percentage",
      label: "Percentage",
      type: "percentage",
    },
    {
      name: "minAmount",
      label: "Minimum Amount",
      type: "currency",
    },
    {
      name: "maxAmount",
      label: "Maximum Amount",
      type: "currency",
    },
    {
      name: "mandatory",
      label: "Mandatory",
      type: "boolean",
    },
    {
      name: "description",
      label: "Description",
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
      title="Deduction"
      api={deductionsAPI}
      fields={fields}
      basePath="/hr-core/deductions"
    />
  );
};

export default DeductionDetail;
