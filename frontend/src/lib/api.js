import axios from "axios";

export const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:8000";

const client = axios.create({ baseURL: API_BASE });

export const api = {
  login: (username, password) =>
    client.post("/api/auth/login", { username, password }).then((r) => r.data),

  reference: () => client.get("/api/reference").then((r) => r.data),

  dashboardSummary: () => client.get("/api/dashboard/summary").then((r) => r.data),

  listSchemes: () => client.get("/api/schemes").then((r) => r.data),

  createScheme: (payload) => client.post("/api/schemes", payload).then((r) => r.data),

  simulateScheme: (id) => client.post(`/api/schemes/${id}/simulate`).then((r) => r.data),

  simulateDraft: (payload) =>
    client.post("/api/schemes/simulate-draft", payload).then((r) => r.data),

  parseNlScheme: (prompt) =>
    client.post("/api/nl/parse-scheme", { prompt }).then((r) => r.data),

  listMsmes: (params) => client.get("/api/msmes", { params }).then((r) => r.data),
};

export default api;
