import React from "react";
import GenericForm from "../genericForm";
import { allowancesAPI } from "../../../api/hrCore";

const AllowanceCreate = () => {
  const fields = [
    {
      name: "name",
      label: "Allowance Name",
      type: "text",
      required: true,
      placeholder: "Enter allowance name",
    },
    {
      name: "code",
      label: "Code",
      type: "text",
      required: true,
      placeholder: "Enter unique code",
    },
    {
      name: "category",
      label: "Category",
      type: "select",
      required: true,
      options: [
        { value: "housing", label: "Housing" },
        { value: "transport", label: "Transport" },
        { value: "meal", label: "Meal" },
        { value: "medical", label: "Medical" },
        { value: "education", label: "Education" },
        { value: "entertainment", label: "Entertainment" },
        { value: "other", label: "Other" },
      ],
    },
    {
      name: "type",
      label: "Type",
      type: "select",
      required: true,
      options: [
        { value: "fixed", label: "Fixed" },
        { value: "percentage", label: "Percentage" },
        { value: "variable", label: "Variable" },
      ],
    },
    {
      name: "amount",
      label: "Amount",
      type: "number",
      placeholder: "Enter amount",
      min: 0,
      step: 0.01,
    },
    {
      name: "percentage",
      label: "Percentage",
      type: "number",
      placeholder: "Enter percentage",
      min: 0,
      max: 100,
      step: 0.01,
    },
    {
      name: "minAmount",
      label: "Minimum Amount",
      type: "number",
      placeholder: "Enter minimum amount",
      min: 0,
      step: 0.01,
    },
    {
      name: "maxAmount",
      label: "Maximum Amount",
      type: "number",
      placeholder: "Enter maximum amount",
      min: 0,
      step: 0.01,
    },
    {
      name: "taxable",
      label: "Taxable",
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
      name: "effectiveDate",
      label: "Effective Date",
      type: "date",
      required: true,
    },
    {
      name: "expiryDate",
      label: "Expiry Date",
      type: "date",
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
      title="Allowance"
      api={allowancesAPI}
      fields={fields}
      basePath="/hr-core/allowances"
      isEdit={false}
    />
  );
};

export default AllowanceCreate;
