import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  timeout: 30000,
});

api.interceptors.request.use((config) => {
  const doctor = JSON.parse(localStorage.getItem('doctor') || 'null');
  const patient = JSON.parse(localStorage.getItem('patient') || 'null');
  if (doctor) config.headers['x-doctor-id'] = doctor.id;
  if (patient) config.headers['x-patient-id'] = patient.id;
  return config;
});

export default api;
