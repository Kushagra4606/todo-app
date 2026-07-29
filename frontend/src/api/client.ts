import axios from 'axios';
import { getToken } from '../utils/storage';

// 10.0.2.2 is how the Android emulator reaches the host machine's localhost.
// Swap this for your machine's LAN IP (e.g. http://192.168.1.20:5000/api)
// when testing on a physical device.
export const API_BASE_URL = 'http://10.0.2.2:5000/api';

export const apiClient = axios.create({ baseURL: API_BASE_URL });

// Attach the stored JWT to every outgoing request, if we have one.
apiClient.interceptors.request.use(async (config) => {
  const token = await getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
