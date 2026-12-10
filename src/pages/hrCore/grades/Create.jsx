import React from "react";
import GenericForm from "../genericForm";
import { gradesAPI } from "../../../api/hrCore";

const GradeCreate = () => {
  const fields = [
    {
      name: "name",
      label: "Grade Name",
      type: "text",
      required: true,
      placeholder: "Enter grade name",
    },
    {
      name: "code",
      label: "Code",
      type: "text",
      required: true,
      placeholder: "Enter unique code",
    },
    {
      name: "level",
      label: "Level",
      type: "number",
      required: true,
      placeholder: "Enter grade level",
      min: 1,
    },
    {
      name: "minSalary",
      label: "Minimum Salary",
      type: "number",
      placeholder: "Enter minimum salary",
      min: 0,
      step: 0.01,
    },
    {
      name: "maxSalary",
      label: "Maximum Salary",
      type: "number",
      placeholder: "Enter maximum salary",
      min: 0,
      step: 0.01,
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
      title="Grade"
      api={gradesAPI}
      fields={fields}
      basePath="/hr-core/grades"
      isEdit={false}
    />
  );
};

export default GradeCreate;
