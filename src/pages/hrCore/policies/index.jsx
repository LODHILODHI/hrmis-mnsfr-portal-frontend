import React from "react";
import GenericIndex from "../genericIndex";
import { policiesAPI } from "../../../api/hrCore";

const Policies = () => {
  const columns = [
    { key: "title", label: "Title", sortable: true },
    { key: "code", label: "Code", sortable: true },
    { key: "category", label: "Category", sortable: true },
    { key: "version", label: "Version", sortable: true },
    { key: "status", label: "Status", sortable: true },
    { key: "createdAt", label: "Created", sortable: true, type: "date" },
  ];

  const filterOptions = {
    category: [
      { value: "hr", label: "HR" },
      { value: "leave", label: "Leave" },
      { value: "attendance", label: "Attendance" },
      { value: "payroll", label: "Payroll" },
      { value: "performance", label: "Performance" },
      { value: "disciplinary", label: "Disciplinary" },
      { value: "general", label: "General" },
    ],
    status: [
      { value: "draft", label: "Draft" },
      { value: "review", label: "Under Review" },
      { value: "approved", label: "Approved" },
      { value: "published", label: "Published" },
      { value: "archived", label: "Archived" },
    ],
  };

  return (
    <GenericIndex
      title="Policies"
      api={policiesAPI}
      columns={columns}
      basePath="/hr-core/policies"
      searchFields={["title", "code", "summary"]}
      filterOptions={filterOptions}
      statusField="status"
    />
  );
};

export default Policies;
