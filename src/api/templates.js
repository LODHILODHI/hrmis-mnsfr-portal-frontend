import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';

// Create axios instance with default config
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add request interceptor to include auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Template API functions
export const templateAPI = {
  // Get form schema for template creation
  getFormSchema: async () => {
    const response = await api.get('/dms/templates/schema');
    return response;
  },

  // Get all templates (note: DMS doesn't have list endpoint)
  getAllTemplates: async () => {
    const response = await api.get('/dms/templates');
    return response;
  },

  // Get template by ID
  getTemplate: async (templateId) => {
    const response = await api.get(`/dms/templates/${templateId}`);
    return response;
  },

  // Create a new template
  createTemplate: async (templateData) => {
    const response = await api.post('/dms/templates', templateData);
    return response;
  },

  // Extract data from document using template
  extractData: async (file, templateId) => {
    const formData = new FormData();
    formData.append('document', file);
    formData.append('template_id', templateId);

    const response = await api.post('/dms/extract', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      timeout: 300000, // 5 minutes timeout for extraction
    });
    return response;
  },

  // Extract data from existing document
  extractFromDocument: async (documentId, templateId) => {
    const response = await api.post(`/media/documents/${documentId}/extract`, {
      template_id: templateId,
    });
    return response;
  },

  // Get DMS Template Builder configuration
  getDMSConfig: async () => {
    const response = await api.get('/dms/config');
    return response;
  },
};

export default templateAPI;
