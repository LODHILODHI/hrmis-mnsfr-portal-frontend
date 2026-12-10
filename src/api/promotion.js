import axios from './axios';

const promotionAPI = {
  // Admin methods
  getAllPromotions: (params = {}) => {
    return axios.get('/promotions', { params });
  },

  getPromotionStats: () => {
    return axios.get('/promotions/stats');
  },

  getPromotionById: (id) => {
    return axios.get(`/promotions/${id}`);
  },

  createPromotion: (data) => {
    return axios.post('/promotions', data);
  },

  updatePromotion: (id, data) => {
    return axios.put(`/promotions/${id}`, data);
  },

  updatePromotionStatus: (id, data) => {
    return axios.patch(`/promotions/${id}/status`, data);
  },

  deletePromotion: (id) => {
    return axios.delete(`/promotions/${id}`);
  },

  // Employee self-service methods
  getMyPromotions: (params = {}) => {
    return axios.get('/employee-self/promotions', { params });
  },

  getMyPromotion: (id) => {
    return axios.get(`/employee-self/promotions/${id}`);
  },
};

export { promotionAPI };
export default promotionAPI;