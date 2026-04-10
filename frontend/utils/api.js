import axios from "axios";
import Cookies from "js-cookie";

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
});

// Attach token to every request automatically
api.interceptors.request.use((config) => {
  const token = Cookies.get("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// ── Auth ─────────────────────────────────────────────────────
export const login = (email, password) =>
  api.post("/api/auth/login", { email, password });

// ── Admin — Employees ────────────────────────────────────────
export const getEmployees = () => api.get("/api/admin/employees");

export const createEmployee = (data) => api.post("/api/admin/employees", data);

export const updateEmployee = (id, data) =>
  api.patch(`/api/admin/employees/${id}`, data);

export const deleteEmployee = (id) => api.delete(`/api/admin/employees/${id}`);

// ── Admin — Company ──────────────────────────────────────────
export const getCompany = () => api.get("/api/admin/company");

export const updateCompany = (data) => api.patch("/api/admin/company", data);

export const uploadCompanyLogo = (file) => {
  const form = new FormData();
  form.append("file", file);
  return api.post("/api/admin/company/logo", form);
};

// ── Employee ─────────────────────────────────────────────────
export const getMyProfile = () => api.get("/api/employee/me");

export const uploadMyPhoto = (file) => {
  const form = new FormData();
  form.append("file", file);
  return api.post("/api/employee/me/photo", form);
};

// ── Public (used server-side in getServerSideProps) ───────────
export const getPublicProfile = (slug) =>
  api.get(`/api/staff/${slug}`);
