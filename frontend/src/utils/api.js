// utils/api.js
import axios from "axios";

const API_BASE = process.env.REACT_APP_API_URL || "http://localhost:5000/api";

const api = axios.create({
  baseURL: API_BASE,
  timeout: 60000,
  headers: { "Content-Type": "application/json" },
});

export async function sendMessage(message, sessionId) {
  const response = await api.post("/chat", { message, sessionId });
  return response.data;
}

export async function clearSession(sessionId) {
  const response = await api.delete(`/session/${sessionId}`);
  return response.data;
}

export async function checkHealth() {
  const response = await api.get("/health");
  return response.data;
}

export default api;
