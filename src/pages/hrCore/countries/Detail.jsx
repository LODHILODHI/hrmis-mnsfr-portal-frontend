import React from "react";
import GenericDetail from "../genericDetail";
import { countriesAPI } from "../../../api/hrCore";

const CountryDetail = () => {
  const fields = [
    {
      name: "name",
      label: "Country Name",
      type: "text",
    },
    {
      name: "code",
      label: "Code",
      type: "text",
    },
    {
      name: "code3",
      label: "3-Letter Code",
      type: "text",
    },
    {
      name: "phoneCode",
      label: "Phone Code",
      type: "text",
    },
    {
      name: "currency",
      label: "Currency",
      type: "text",
    },
    {
      name: "currencySymbol",
      label: "Currency Symbol",
      type: "text",
    },
    {
      name: "timezone",
      label: "Timezone",
      type: "text",
    },
    {
      name: "region",
      label: "Region",
      type: "text",
    },
    {
      name: "subRegion",
      label: "Sub Region",
      type: "text",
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
      title="Country"
      api={countriesAPI}
      fields={fields}
      basePath="/hr-core/countries"
    />
  );
};

export default CountryDetail;
