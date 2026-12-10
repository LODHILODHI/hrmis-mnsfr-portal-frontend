import React from "react";
import GenericIndex from "../genericIndex";
import { religionsAPI } from "../../../api/hrCore";

const Religions = () => {
  const columns = [
    { key: "name", label: "Name", sortable: true },
    { key: "code", label: "Code", sortable: true },
    { key: "description", label: "Description" },
    { key: "status", label: "Status", sortable: true },
    { key: "createdAt", label: "Created", sortable: true, type: "date" },
  ];

  return (
    <GenericIndex
      title="Religions"
      api={religionsAPI}
      columns={columns}
      basePath="/hr-core/religions"
      searchFields={["name", "code", "description"]}
      statusField="status"
    />
  );
};

export default Religions;
