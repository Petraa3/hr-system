import { apiFetch } from "./http";

const SESSION_KEY = "chandari_auth_session_v2";
const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000";

export function getSession() {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setSession(user) {
  if (user) {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(user));
  } else {
    sessionStorage.removeItem(SESSION_KEY);
  }
}

export function generateDefaultUsername(name = "") {
  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, "")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .join("_");
  const suffix = String(Date.now()).slice(-3);
  return `${slug || "karyawan"}_${suffix}`;
}

export function generateDefaultPassword() {
  return `CH-${Math.random().toString(36).slice(2, 6).toUpperCase()}26`;
}

export async function loginAccount(username, password) {
  const res = await fetch(`${API_BASE}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || "Username atau password tidak sesuai.");
  }
  setSession(data.user);
  return data.user;
}

export async function provisionEmployeeAccount(payload) {
  const res = await apiFetch(`${API_BASE}/api/auth/provision-employee`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || "Gagal membuat akun karyawan.");
  }
  return data;
}

export async function changePasswordOnce(userId, currentPassword, newPassword) {
  const res = await apiFetch(`${API_BASE}/api/auth/change-password-once`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ userId, currentPassword, newPassword }),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || "Gagal mengganti password.");
  }
  setSession(data.user);
  return data.user;
}