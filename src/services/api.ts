import axios from 'axios';

const api = axios.create({
  baseURL: 'http://192.168.1.8:3000',
  timeout: 10000,
});

export const getClienti = () => api.get('/clienti').then(res => res.data);
export const deleteCliente = (id: string) => api.delete(`/clienti/${id}`);
export const getLavoriFatti = () => api.get('/lavori-fatti').then(res => res.data);
export const getLavoriDaFare = () => api.get('/lavori-da-fare').then(res => res.data);

export default api;
