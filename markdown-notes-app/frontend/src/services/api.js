import axios from "axios";

const BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";

const api = axios.create({
  baseURL: BASE_URL,
  headers: { "Content-Type": "application/json" },
  timeout: 10000,
});

// ─── Notes API ────────────────────────────────────────────────────

export const fetchNotes = (params = {}) =>
  api.get("/notes", { params }).then((r) => r.data);

export const fetchNote = (id) =>
  api.get(`/notes/${id}`).then((r) => r.data);

export const createNote = (data) =>
  api.post("/notes", data).then((r) => r.data);

export const updateNote = (id, data) =>
  api.put(`/notes/${id}`, data).then((r) => r.data);

export const deleteNote = (id) =>
  api.delete(`/notes/${id}`).then((r) => r.data);

export default api;
