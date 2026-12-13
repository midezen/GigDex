import axios, { type AxiosError } from "axios";

const TOKEN_KEY = "AUTHTOKEN";

const api = axios.create({
  baseURL: "http://localhost:8081/api/v1",
  timeout: 15000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  } else {
    delete config.headers.Authorization;
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      clearToken();
    }
    return Promise.reject(error);
  },
);

const getToken = () => localStorage.getItem(TOKEN_KEY);

const setToken = (token: string | null) => {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    clearToken();
  }
};

const clearToken = () => {
  localStorage.removeItem(TOKEN_KEY);
};

export { api, clearToken, setToken, getToken };
