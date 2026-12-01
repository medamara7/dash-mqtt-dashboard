import axios from 'axios';

const API_BASE_URL = '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

export const fetchHealth = async () => {
  const response = await api.get('/health');
  return response.data;
};

export const fetchAlerts = async (page = 1, perPage = 10, attackType = 'ALL') => {
  const response = await api.get('/alerts', {
    params: { page, per_page: perPage, attack_type: attackType }
  });
  return response.data;
};

export const fetchAlertDetail = async (id) => {
  const response = await api.get(`/alerts/${id}`);
  return response.data;
};

export const generateAlertReport = async (alertId) => {
  const response = await api.post(`/alerts/${alertId}/report`);
  return response.data;
};

export const downloadAlertPdf = (alertId) => {
  window.open(`/api/alerts/${alertId}/pdf`, '_blank');
};

export const fetchReports = async (page = 1, perPage = 10, attackType = 'ALL', search = '') => {
  const response = await api.get('/reports', {
    params: { page, per_page: perPage, attack_type: attackType, search }
  });
  return response.data;
};

export const fetchReportDetail = async (reportId) => {
  const response = await api.get(`/reports/${reportId}`);
  return response.data;
};

export const downloadReportPdf = (reportId) => {
  window.open(`/api/reports/${reportId}/pdf`, '_blank');
};

// CODE GENERATOR API SERVICES
export const generateDeviceCode = async (config) => {
  const response = await api.post('/codegen/device', config);
  return response.data;
};

export const generateDockerSetup = async (config) => {
  const response = await api.post('/codegen/docker', config);
  return response.data;
};

export const downloadDockerZip = async (config) => {
  const response = await api.post('/codegen/docker/download', config, {
    responseType: 'blob'
  });
  const blob = new Blob([response.data], { type: 'application/zip' });
  const downloadUrl = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = downloadUrl;
  link.setAttribute('download', 'mosquitto_docker_bundle.zip');
  document.body.appendChild(link);
  link.click();
  link.remove();
};

export const fetchModelMetrics = async () => {
  const response = await api.get('/model/metrics');
  return response.data;
};

export const fetchDevices = async () => {
  const response = await api.get('/devices');
  return response.data;
};

export const createDevice = async (deviceData) => {
  const response = await api.post('/devices', deviceData);
  return response.data;
};

export const triggerAttackSimulation = async (attackType, duration = 10) => {
  const response = await api.post('/simulate/attack', {
    attack_type: attackType,
    duration
  });
  return response.data;
};

export default api;
