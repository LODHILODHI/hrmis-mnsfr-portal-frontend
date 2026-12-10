import axios from "axios";

const workflowAPI = {
  // Initialize workflow for a request
  initializeWorkflow: async (requestType, requestId, employeeId) => {
    const response = await axios.post("/workflow/initialize", {
      requestType,
      requestId,
      employeeId
    });
    return response.data;
  },

  // Process workflow action (approve/reject)
  processWorkflowAction: async (requestType, requestId, action, notes) => {
    const response = await axios.post("/workflow/action", {
      requestType,
      requestId,
      action,
      notes
    });
    return response.data;
  },

  // Get workflow history for a request
  getWorkflowHistory: async (requestType, requestId) => {
    const response = await axios.get(`/workflow/history/${requestType}/${requestId}`);
    return response.data;
  },

  // Get pending requests for a specific role
  getPendingRequests: async (role) => {
    const response = await axios.get(`/workflow/pending/${role}`);
    return response.data;
  },

  // Get workflow statistics
  getWorkflowStats: async () => {
    const response = await axios.get("/workflow/stats");
    return response.data;
  },

  // Get next approver for a request
  getNextApprover: async (requestType, requestId) => {
    const response = await axios.get(`/workflow/next-approver/${requestType}/${requestId}`);
    return response.data;
  }
};

export default workflowAPI;
