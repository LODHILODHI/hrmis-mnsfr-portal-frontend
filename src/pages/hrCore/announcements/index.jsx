import React from "react";
import GenericIndex from "../genericIndex";
import { announcementsAPI } from "../../../api/hrCore";

const Announcements = () => {
  const columns = [
    { key: "title", label: "Title", sortable: true },
    { key: "category", label: "Category", sortable: true },
    { key: "priority", label: "Priority", sortable: true },
    { key: "targetAudience", label: "Target Audience", sortable: true },
    { key: "publishDate", label: "Publish Date", sortable: true, type: "date" },
    { key: "status", label: "Status", sortable: true },
    { key: "createdAt", label: "Created", sortable: true, type: "date" },
  ];

  const filterOptions = {
    category: [
      { value: "general", label: "General" },
      { value: "hr", label: "HR" },
      { value: "policy", label: "Policy" },
      { value: "event", label: "Event" },
      { value: "maintenance", label: "Maintenance" },
      { value: "security", label: "Security" },
      { value: "other", label: "Other" },
    ],
    priority: [
      { value: "low", label: "Low" },
      { value: "normal", label: "Normal" },
      { value: "high", label: "High" },
      { value: "urgent", label: "Urgent" },
    ],
  };

  return (
    <GenericIndex
      title="Announcements"
      api={announcementsAPI}
      columns={columns}
      basePath="/hr-core/announcements"
      searchFields={["title", "summary"]}
      filterOptions={filterOptions}
      statusField="status"
    />
  );
};

export default Announcements;
