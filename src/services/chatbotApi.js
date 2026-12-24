import { getSession } from "./auth";

const BASE = `${import.meta.env.VITE_API_URL || "http://localhost:5000"}/api/chatbot`;

async function request(path, options = {}) {
  const res = await fetch(BASE + path, {
    ...options,
    headers: {
      ...options.headers,
      Authorization: `Bearer ${getSession()?.token || ""}`,
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || "Permintaan gagal.");
  return data;
}

export const askChatbot = (question) =>
  request("/ask", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ question }),
  });
export const getDocuments = () => request("/documents");
export const uploadDocument = (formData) =>
  request("/documents", { method: "POST", body: formData });
export const deleteDocument = (id) => request(`/documents/${id}`, { method: "DELETE" });