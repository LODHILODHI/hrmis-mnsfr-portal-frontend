import React from "react";
import GenericIndex from "../genericIndex";
import { allowancesAPI } from "../../../api/hrCore";

const Allowances = () => {
  const columns = [
    { key: "name", label: "Name", sortable: true },
    { key: "code", label: "Code", sortable: true },
    { key: "category", label: "Category", sortable: true },
    { key: "type", label: "Type", sortable: true },
    { key: "amount", label: "Amount", sortable: true, type: "currency" },
    { key: "percentage", label: "Percentage", sortable: true },
    { key: "taxable", label: "Taxable", sortable: true, type: "boolean" },
    { key: "status", label: "Status", sortable: true },
    { key: "createdAt", label: "Created", sortable: true, type: "date" },
  ];

  const filterOptions = {
    category: [
      { value: "housing", label: "Housing" },
      { value: "transport", label: "Transport" },
      { value: "meal", label: "Meal" },
      { value: "medical", label: "Medical" },
      { value: "education", label: "Education" },
      { value: "entertainment", label: "Entertainment" },
      { value: "other", label: "Other" },
    ],
    type: [
      { value: "fixed", label: "Fixed" },
      { value: "percentage", label: "Percentage" },
      { value: "variable", label: "Variable" },
    ],
  };

  return (
    <GenericIndex
      title="Allowances"
      api={allowancesAPI}
      columns={columns}
      basePath="/hr-core/allowances"
      searchFields={["name", "code", "description"]}
      filterOptions={filterOptions}
      statusField="status"
    />
  );
};

export default Allowances;
