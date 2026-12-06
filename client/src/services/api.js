import axios from 'axios';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '',
});

export async function fetchHistory() {
  const { data } = await apiClient.get('/api/research');
  return data;
}

export async function fetchResearchById(id) {
  const { data } = await apiClient.get(`/api/research/${id}`);
  return data;
}

export async function deleteResearchById(id) {
  const { data } = await apiClient.delete(`/api/research/${id}`);
  return data;
}
