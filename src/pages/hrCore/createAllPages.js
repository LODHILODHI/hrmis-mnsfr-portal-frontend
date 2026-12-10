// This script generates all the remaining HR Core pages
// Run this script to create all the missing pages

const fs = require("fs");
const path = require("path");

const entities = [
  "deductions",
  "countries",
  "religions",
  "policies",
  "shifts",
  "announcements",
];

const pageTypes = ["index", "Create", "Edit", "Detail"];

const generatePage = (entity, pageType) => {
  const entityName = entity.charAt(0).toUpperCase() + entity.slice(1);
  const apiName = `${entity}API`;

  let content = "";

  if (pageType === "index") {
    content = `import React from "react";
import GenericIndex from "../genericIndex";
import { ${apiName} } from "../../../api/hrCore";

const ${entityName} = () => {
  const columns = [
    { key: "name", label: "Name", sortable: true },
    { key: "code", label: "Code", sortable: true },
    { key: "status", label: "Status", sortable: true },
    { key: "createdAt", label: "Created", sortable: true, type: "date" },
  ];

  return (
    <GenericIndex
      title="${entityName}"
      api={${apiName}}
      columns={columns}
      basePath="/hr-core/${entity}"
      searchFields={["name", "code", "description"]}
      statusField="status"
    />
  );
};

export default ${entityName};`;
  } else if (pageType === "Create" || pageType === "Edit") {
    const isEdit = pageType === "Edit";
    content = `import React from "react";
import GenericForm from "../genericForm";
import { ${apiName} } from "../../../api/hrCore";

const ${entityName}${pageType} = () => {
  const fields = [
    {
      name: "name",
      label: "${entityName} Name",
      type: "text",
      required: true,
      placeholder: "Enter ${entity} name",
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
      title="${entityName}"
      api={${apiName}}
      fields={fields}
      basePath="/hr-core/${entity}"
      isEdit={${isEdit}}
    />
  );
};

export default ${entityName}${pageType};`;
  } else if (pageType === "Detail") {
    content = `import React from "react";
import GenericDetail from "../genericDetail";
import { ${apiName} } from "../../../api/hrCore";

const ${entityName}Detail = () => {
  const fields = [
    {
      name: "name",
      label: "${entityName} Name",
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
      title="${entityName}"
      api={${apiName}}
      fields={fields}
      basePath="/hr-core/${entity}"
    />
  );
};

export default ${entityName}Detail;`;
  }

  return content;
};

// Generate all pages
entities.forEach((entity) => {
  pageTypes.forEach((pageType) => {
    const fileName = pageType === "index" ? "index.jsx" : `${pageType}.jsx`;
    const filePath = path.join(__dirname, entity, fileName);
    const content = generatePage(entity, pageType);

    // Create directory if it doesn't exist
    const dir = path.dirname(filePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    // Write file
    fs.writeFileSync(filePath, content);
    console.log(`Created: ${filePath}`);
  });
});

console.log("All HR Core pages generated successfully!");
