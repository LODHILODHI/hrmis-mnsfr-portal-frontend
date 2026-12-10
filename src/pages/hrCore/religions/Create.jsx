import React from "react";
import GenericForm from "../genericForm";
import { religionsAPI } from "../../../api/hrCore";

const ReligionCreate = () => {
  const fields = [
    {
      name: "name",
      label: "Religion Name",
      type: "text",
      required: true,
      placeholder: "Enter religion name",
    },
    {
      name: "code",
      label: "Code",
      type: "text",
      required: true,
      placeholder: "Enter unique code",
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
      title="Religion"
      api={religionsAPI}
      fields={fields}
      basePath="/hr-core/religions"
      isEdit={false}
    />
  );
};

export default ReligionCreate;
