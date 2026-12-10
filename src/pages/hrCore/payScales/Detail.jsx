import React from "react";
import GenericDetail from "../genericDetail";
import { payScalesAPI } from "../../../api/hrCore";

const PayScaleDetail = () => {
  const fields = [
    {
      name: "name",
      label: "Pay Scale Name",
      type: "text",
    },
    {
      name: "code",
      label: "Code",
      type: "text",
    },
    {
      name: "gradeId",
      label: "Grade ID",
      type: "number",
    },
    {
      name: "basicSalary",
      label: "Basic Salary",
      type: "currency",
    },
    {
      name: "maxSalary",
      label: "Maximum Salary",
      type: "currency",
    },
    {
      name: "incrementAmount",
      label: "Increment Amount",
      type: "currency",
    },
    {
      name: "incrementPercentage",
      label: "Increment Percentage",
      type: "percentage",
    },
    {
      name: "totalSteps",
      label: "Total Steps",
      type: "number",
    },
    {
      name: "currentStep",
      label: "Current Step",
      type: "number",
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
      title="Pay Scale"
      api={payScalesAPI}
      fields={fields}
      basePath="/hr-core/pay-scales"
    />
  );
};

export default PayScaleDetail;
