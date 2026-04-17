import axios from 'axios';

const API = axios.create({
  baseURL: '/api',
  timeout: 30000,
});

export const processNode = (data) => API.post('/process', data);
export const runPipeline = (data) => API.post('/pipeline', data);
export const validateConnection = (data) => API.post('/validate', data);
export const healthCheck = () => API.get('/health');
