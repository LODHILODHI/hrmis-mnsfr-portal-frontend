import React from "react";
import GenericDetail from "../genericDetail";
import { gradesAPI } from "../../../api/hrCore";

const GradeDetail = () => {
  const fields = [
    {
      name: "name",
      label: "Grade Name",
      type: "text",
    },
    {
      name: "code",
      label: "Code",
      type: "text",
    },
    {
      name: "level",
      label: "Level",
      type: "number",
    },
    {
      name: "minSalary",
      label: "Minimum Salary",
      type: "currency",
    },
    {
      name: "maxSalary",
      label: "Maximum Salary",
      type: "currency",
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
      title="Grade"
      api={gradesAPI}
      fields={fields}
      basePath="/hr-core/grades"
    />
  );
};

export default GradeDetail;
