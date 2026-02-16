import axios from 'axios';

// 1. CONFIGURATION
const BASE_URL = "http://127.0.0.1:8000";

// 2. CREATE AXIOS INSTANCE
const api = axios.create({
  baseURL: BASE_URL,
  headers: { "Content-Type": "application/json" },
});

// 3. AUTOMATIC TOKEN INJECTION (Interceptor)
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) config.headers.Authorization = `Token ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

// 4. GLOBAL ERROR HANDLING
api.interceptors.response.use(
  (response) => response,
  (error) => Promise.reject(error) // Allows components to use try/catch
);

// ================= API CALLS =================

// ACCOUNTS
export const registerAPI = (data) => api.post('/api/accounts/register/', data);
export const loginAPI = (data) => api.post('/api/accounts/login/', data);
export const registerBusAPI = (data) => api.post('/api/accounts/register-bus/', data);
export const updateUpiAPI = (upiId) => api.post('/api/accounts/update-upi/', { upi_id: upiId });
export const getBusProfileAPI = () => api.get('/api/accounts/profile/');
export const getCurrentUserAPI = () => api.get('/api/accounts/me/'); // Generic User Profile
export const toggleBookingStatusAPI = () => api.post('/api/accounts/toggle-status/');
export const forgotPasswordAPI = (email) => api.post('/api/accounts/forgot-password/', { email });
export const resetPasswordAPI = (data) => api.patch('/api/accounts/reset-password-confirm/', data);

// ROUTES
export const addRouteAPI = (data) => api.post('/api/routes/add/', data);
export const getRoutesAPI = () => api.get('/api/routes/get/');
export const deleteRouteAPI = (id) => api.delete(`/api/routes/delete/${id}/`);
export const searchBusAPI = (from, to) => api.get(`/api/routes/search/?from=${from}&to=${to}`);
export const getSuggestionsAPI = (query) => api.get(`/api/routes/suggestions/?q=${query}`);
export const getTemplateViasAPI = (start, end) => api.get(`/api/routes/template-vias/?start=${start}&end=${end}`);

// BOOKINGS
export const initiatePaymentAPI = (amount) => api.post('/api/bookings/initiate-payment/', { amount });
export const verifyPaymentAPI = (data) => api.post('/api/bookings/verify-payment/', data);
export const verifyTicketAPI = (ticketId) => api.post('/api/bookings/verify/', { ticket_id: ticketId });

// CHATBOT

export const chatBotAPI = (question, language = "en") =>
  api.post('/api/chatbot/chat/', {
    question,
    language
  });

export default api;