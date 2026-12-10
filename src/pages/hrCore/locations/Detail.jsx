import React from "react";
import GenericDetail from "../genericDetail";
import { locationsAPI } from "../../../api/hrCore";

const LocationDetail = () => {
  const fields = [
    {
      name: "name",
      label: "Location Name",
      type: "text",
    },
    {
      name: "code",
      label: "Code",
      type: "text",
    },
    {
      name: "type",
      label: "Type",
      type: "text",
    },
    {
      name: "address",
      label: "Address",
      type: "textarea",
    },
    {
      name: "city",
      label: "City",
      type: "text",
    },
    {
      name: "state",
      label: "State",
      type: "text",
    },
    {
      name: "postalCode",
      label: "Postal Code",
      type: "text",
    },
    {
      name: "phone",
      label: "Phone",
      type: "text",
    },
    {
      name: "email",
      label: "Email",
      type: "text",
    },
    {
      name: "contactPerson",
      label: "Contact Person",
      type: "text",
    },
    {
      name: "capacity",
      label: "Capacity",
      type: "number",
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
      title="Location"
      api={locationsAPI}
      fields={fields}
      basePath="/hr-core/locations"
    />
  );
};

export default LocationDetail;
