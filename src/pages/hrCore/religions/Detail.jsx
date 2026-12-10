import React from "react";
import GenericDetail from "../genericDetail";
import { religionsAPI } from "../../../api/hrCore";

const ReligionDetail = () => {
  const fields = [
    {
      name: "name",
      label: "Religion Name",
      type: "text",
    },
    {
      name: "code",
      label: "Code",
      type: "text",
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
      title="Religion"
      api={religionsAPI}
      fields={fields}
      basePath="/hr-core/religions"
    />
  );
};

export default ReligionDetail;
