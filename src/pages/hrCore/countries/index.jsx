import React from "react";
import GenericIndex from "../genericIndex";
import { countriesAPI } from "../../../api/hrCore";

const Countries = () => {
  const columns = [
    { key: "name", label: "Name", sortable: true },
    { key: "code", label: "Code", sortable: true },
    { key: "code3", label: "3-Letter Code", sortable: true },
    { key: "phoneCode", label: "Phone Code", sortable: true },
    { key: "currency", label: "Currency", sortable: true },
    { key: "region", label: "Region", sortable: true },
    { key: "status", label: "Status", sortable: true },
    { key: "createdAt", label: "Created", sortable: true, type: "date" },
  ];

  return (
    <GenericIndex
      title="Countries"
      api={countriesAPI}
      columns={columns}
      basePath="/hr-core/countries"
      searchFields={["name", "code", "code3", "region"]}
      statusField="status"
    />
  );
};

export default Countries;
