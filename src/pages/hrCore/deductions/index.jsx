import React from "react";
import GenericIndex from "../genericIndex";
import { deductionsAPI } from "../../../api/hrCore";

const Deductions = () => {
  const columns = [
    { key: "name", label: "Name", sortable: true },
    { key: "code", label: "Code", sortable: true },
    { key: "category", label: "Category", sortable: true },
    { key: "type", label: "Type", sortable: true },
    { key: "amount", label: "Amount", sortable: true, type: "currency" },
    { key: "percentage", label: "Percentage", sortable: true },
    { key: "mandatory", label: "Mandatory", sortable: true, type: "boolean" },
    { key: "status", label: "Status", sortable: true },
    { key: "createdAt", label: "Created", sortable: true, type: "date" },
  ];

  const filterOptions = {
    category: [
      { value: "tax", label: "Tax" },
      { value: "insurance", label: "Insurance" },
      { value: "loan", label: "Loan" },
      { value: "pension", label: "Pension" },
      { value: "advance", label: "Advance" },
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
      title="Deductions"
      api={deductionsAPI}
      columns={columns}
      basePath="/hr-core/deductions"
      searchFields={["name", "code", "description"]}
      filterOptions={filterOptions}
      statusField="status"
    />
  );
};

export default Deductions;
