import axios from "axios";

// The API is dual-hosted; https is the primary one used by the existing
// Client/Web projects. Change this if your API runs elsewhere.
export const API_BASE = "https://localhost:7290/api/";

const client = axios.create({ baseURL: API_BASE });

client.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default client;

// The Conversation endpoints live OUTSIDE /api (route prefix commented out
// server-side), so they need the bare host instead of API_BASE.
export const rootClient = axios.create({
  baseURL: "https://localhost:7290/",
});
rootClient.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
