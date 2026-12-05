import axios from 'axios';

const API = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '',
});

const CACHE_TTL_MS = 30_000;
const publicGetCache = new Map();

const isCacheablePublicGet = (url = '') =>
  url.startsWith('/api/products') || url.startsWith('/api/categories');

API.interceptors.request.use(
  (config) => {
    const userInfo = localStorage.getItem('velour_user');
    if (userInfo) {
      const parsed = JSON.parse(userInfo);
      if (parsed.token) {
        config.headers.Authorization = `Bearer ${parsed.token}`;
      }
    }

    const method = (config.method || 'get').toLowerCase();
    if (method !== 'get') {
      publicGetCache.clear();
    } else if (isCacheablePublicGet(config.url)) {
      const cached = publicGetCache.get(config.url);
      if (cached && Date.now() - cached.ts < CACHE_TTL_MS) {
        config.adapter = () =>
          Promise.resolve({
            data: cached.data,
            status: 200,
            statusText: 'OK',
            headers: {},
            config,
          });
      }
    }

    return config;
  },
  (error) => Promise.reject(error)
);

API.interceptors.response.use(
  (response) => {
    const method = (response.config?.method || 'get').toLowerCase();
    const url = response.config?.url || '';
    if (method === 'get' && response.status === 200 && isCacheablePublicGet(url)) {
      publicGetCache.set(url, { data: response.data, ts: Date.now() });
    }
    return response;
  },
  (error) => Promise.reject(error)
);

export default API;
