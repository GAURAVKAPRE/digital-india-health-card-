import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000, // 15s — prevents requests hanging forever
});

// ─── Request interceptor — attach JWT token ───────────────────────────────
api.interceptors.request.use(
  (config) => {
    const token = sessionStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ─── Response interceptor — handle auth errors ────────────────────────────
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid — clear session and redirect to login
      sessionStorage.removeItem('token');
      sessionStorage.removeItem('user');
      // Only redirect if not already on an auth page
      if (!window.location.pathname.startsWith('/login') &&
          !window.location.pathname.startsWith('/register')) {
        window.location.replace('/login');
      }
    }
    return Promise.reject(error);
  }
);

// ─── Auth ─────────────────────────────────────────────────────────────────
export const authAPI = {
  registerPatient: (data) => api.post('/auth/register/patient', data),
  registerDoctor:  (data) => api.post('/auth/register/doctor', data),
  login:           (data) => api.post('/auth/login', data),
  getMe:           ()     => api.get('/auth/me'),
};

// ─── Patient ──────────────────────────────────────────────────────────────
export const patientAPI = {
  getProfile:       ()       => api.get('/patients/profile'),
  updateProfile:    (data)   => api.put('/patients/profile', data),
  updateAvatar:     (form)   => api.put('/patients/avatar', form, { headers: { 'Content-Type': 'multipart/form-data' } }),
  getHealthCard:    ()       => api.get('/patients/health-card'),
  getDashboard:     ()       => api.get('/patients/dashboard'),
  getMedicalRecords:()       => api.get('/patients/records'),
  getReports:       ()       => api.get('/patients/reports'),
  getPrescriptions: ()       => api.get('/patients/prescriptions'),
  getAppointments:  ()       => api.get('/patients/appointments'),
};

// ─── Doctor ───────────────────────────────────────────────────────────────
export const doctorAPI = {
  getProfile:        ()             => api.get('/doctors/profile'),
  updateProfile:     (data)         => api.put('/doctors/profile', data),
  getDashboard:      ()             => api.get('/doctors/dashboard'),
  searchPatient:     (params)       => api.get('/doctors/search-patient', { params }),
  getPatientData:    (patientId)    => api.get(`/doctors/patient/${patientId}`),
  addMedicalRecord:  (data)         => api.post('/doctors/records', data),
  addPrescription:   (data)         => api.post('/doctors/prescriptions', data),
  scheduleAppointment:(data)        => api.post('/doctors/appointments', data),
  updateAppointment: (id, data)     => api.put(`/doctors/appointments/${id}`, data),
};

// ─── Reports ──────────────────────────────────────────────────────────────
export const reportAPI = {
  upload:  (form) => api.post('/reports/upload', form, { headers: { 'Content-Type': 'multipart/form-data' } }),
  analyze: (id)   => api.post(`/reports/${id}/analyze`),
  delete:  (id)   => api.delete(`/reports/${id}`),
};

// ─── AI ───────────────────────────────────────────────────────────────────
export const aiAPI = {
  predict: (symptoms) => api.post('/ai/predict', { symptoms }),
};

// ─── Emergency (public — no auth needed) ─────────────────────────────────
export const emergencyAPI = {
  getInfo: (qrToken) => api.get(`/emergency/${qrToken}`),
};

export default api;
