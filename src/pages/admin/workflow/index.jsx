import React from "react";
import { Routes, Route } from "react-router-dom";
import WorkflowDashboard from "./WorkflowDashboard";
import RequestDetail from "./RequestDetail";

const WorkflowRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<WorkflowDashboard />} />
      <Route path="/request/:requestType/:requestId" element={<RequestDetail />} />
    </Routes>
  );
};

export default WorkflowRoutes;
