import axios from 'axios';
const API_BASE = process.env.REACT_APP_API_BASE || 'http://localhost:5000';

export const api = axios.create({
  baseURL: API_BASE + '/api'
});

export const uploadFile = (file) => {
  const fd = new FormData();
  fd.append('file', file);
  return axios.post(`${API_BASE}/api/upload`, fd, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
};
