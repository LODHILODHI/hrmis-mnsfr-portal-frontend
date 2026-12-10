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

// Media API functions
export const mediaAPI = {
  // Upload multiple files
  uploadFiles: async (files, options = {}) => {
    const formData = new FormData();
    
    // Add files
    files.forEach((file) => {
      formData.append('files', file);
    });
    
    // Add additional options
    if (options.employeeId) {
      formData.append('employeeId', options.employeeId);
    }
    if (options.documentType) {
      formData.append('documentType', options.documentType);
    }
    if (options.description) {
      formData.append('description', options.description);
    }

    const response = await api.post('/media/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response;
  },

  // Upload single file
  uploadSingleFile: async (file, options = {}) => {
    const formData = new FormData();
    formData.append('file', file);
    
    // Add additional options
    if (options.employeeId) {
      formData.append('employeeId', options.employeeId);
    }
    if (options.documentType) {
      formData.append('documentType', options.documentType);
    }
    if (options.description) {
      formData.append('description', options.description);
    }

    const response = await api.post('/media/upload-single', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response;
  },

  // Get DMS configuration
  getDMSConfig: async () => {
    const response = await api.get('/media/config');
    return response;
  },

  // Get document URL
  getDocumentUrl: async (documentId) => {
    const response = await api.get(`/media/document/${documentId}`);
    return response;
  },
};

// Document API functions
export const documentAPI = {
  // Get all documents with filtering
  getAllDocuments: async (params = {}) => {
    const response = await api.get('/documents', { params });
    return response;
  },

  // Get documents by employee
  getDocumentsByEmployee: async (employeeId, params = {}) => {
    const response = await api.get(`/documents/employee/${employeeId}`, { params });
    return response;
  },

  // Get document by ID
  getDocumentById: async (documentId) => {
    const response = await api.get(`/documents/${documentId}`);
    return response;
  },

  // Update document
  updateDocument: async (documentId, data) => {
    const response = await api.put(`/documents/${documentId}`, data);
    return response;
  },

  // Delete document
  deleteDocument: async (documentId) => {
    const response = await api.delete(`/documents/${documentId}`);
    return response;
  },

  // Get document statistics
  getDocumentStats: async (params = {}) => {
    const response = await api.get('/documents/stats', { params });
    return response;
  },
};

export default { mediaAPI, documentAPI };
