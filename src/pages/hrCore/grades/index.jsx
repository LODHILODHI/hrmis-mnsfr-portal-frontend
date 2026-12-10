import React from "react";
import GenericIndex from "../genericIndex";
import { gradesAPI } from "../../../api/hrCore";

const Grades = () => {
  const columns = [
    { key: "name", label: "Name", sortable: true },
    { key: "code", label: "Code", sortable: true },
    { key: "level", label: "Level", sortable: true },
    { key: "minSalary", label: "Min Salary", sortable: true, type: "currency" },
    { key: "maxSalary", label: "Max Salary", sortable: true, type: "currency" },
    { key: "status", label: "Status", sortable: true },
    { key: "createdAt", label: "Created", sortable: true, type: "date" },
  ];

  return (
    <GenericIndex
      title="Grades"
      api={gradesAPI}
      columns={columns}
      basePath="/hr-core/grades"
      searchFields={["name", "code", "description"]}
      statusField="status"
    />
  );
};

export default Grades;
