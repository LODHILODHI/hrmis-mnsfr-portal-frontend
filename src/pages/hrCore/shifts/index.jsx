import React from "react";
import GenericIndex from "../genericIndex";
import { shiftsAPI } from "../../../api/hrCore";
import { Input } from "../../../components/shared";
const Shifts = () => {
  const columns = [
    { key: "name", label: "Name", sortable: true },
    { key: "code", label: "Code", sortable: true },
    { key: "type", label: "Type", sortable: true },
    { key: "startTime", label: "Start Time", sortable: true },
    { key: "endTime", label: "End Time", sortable: true },
    { key: "status", label: "Status", sortable: true },
    { key: "createdAt", label: "Created", sortable: true, type: "date" },
  ];

  const filterOptions = {
    type: [
      { value: "day", label: "Day" },
      { value: "night", label: "Night" },
      { value: "rotating", label: "Rotating" },
      { value: "flexible", label: "Flexible" },
      { value: "split", label: "Split" },
    ],
  };

  return (
    <GenericIndex
      title="Shifts"
      api={shiftsAPI}
      columns={columns}
      basePath="/hr-core/shifts"
      searchFields={["name", "code", "description"]}
      filterOptions={filterOptions}
      statusField="status"
    />
  );
};

export default Shifts;
