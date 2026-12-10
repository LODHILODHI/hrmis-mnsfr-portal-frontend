import React from "react";
import GenericIndex from "../genericIndex";
import { locationsAPI } from "../../../api/hrCore";

const Locations = () => {
  const columns = [
    { key: "name", label: "Name", sortable: true },
    { key: "code", label: "Code", sortable: true },
    { key: "type", label: "Type", sortable: true },
    { key: "city", label: "City", sortable: true },
    { key: "state", label: "State", sortable: true },
    { key: "phone", label: "Phone" },
    { key: "capacity", label: "Capacity", sortable: true },
    { key: "status", label: "Status", sortable: true },
    { key: "createdAt", label: "Created", sortable: true, type: "date" },
  ];

  const filterOptions = {
    type: [
      { value: "head_office", label: "Head Office" },
      { value: "branch", label: "Branch" },
      { value: "regional", label: "Regional" },
      { value: "field_office", label: "Field Office" },
    ],
  };

  return (
    <GenericIndex
      title="Locations"
      api={locationsAPI}
      columns={columns}
      basePath="/hr-core/locations"
      searchFields={["name", "code", "city", "state"]}
      filterOptions={filterOptions}
      statusField="status"
    />
  );
};

export default Locations;
