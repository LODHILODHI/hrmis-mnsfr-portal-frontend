import React from "react";
import GenericIndex from "../genericIndex";
import { contractTypesAPI } from "../../../api/hrCore";

const ContractTypes = () => {
  const columns = [
    { key: "name", label: "Name", sortable: true },
    { key: "code", label: "Code", sortable: true },
    { key: "type", label: "Type", sortable: true },
    { key: "duration", label: "Duration (months)", sortable: true },
    { key: "noticePeriod", label: "Notice Period (days)", sortable: true },
    { key: "requiresRenewal", label: "Requires Renewal", sortable: true, type: "boolean" },
    { key: "status", label: "Status", sortable: true },
    { key: "createdAt", label: "Created", sortable: true, type: "date" },
  ];

  const filterOptions = {
    type: [
      { value: "permanent", label: "Permanent" },
      { value: "temporary", label: "Temporary" },
      { value: "contract", label: "Contract" },
      { value: "probation", label: "Probation" },
      { value: "internship", label: "Internship" },
    ],
  };

  return (
    <GenericIndex
      title="Contract Types"
      api={contractTypesAPI}
      columns={columns}
      basePath="/hr-core/contract-types"
      searchFields={["name", "code", "description"]}
      filterOptions={filterOptions}
      statusField="status"
    />
  );
};

export default ContractTypes;
