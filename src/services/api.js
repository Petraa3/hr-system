const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

export async function getSummaryEmployees(params = {}) {
    const res = await fetch(`${API_URL}/api/employees/summary`);
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Gagal mengambil jumlah karyawan");
    return data;
}

export async function getDataEmployees(params = {}) {
  const query = new URLSearchParams(params).toString();
  const url = `${API_URL}/api/employees${query ? `?${query}` : ""}`;
  const res = await fetch(url);
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Gagal mengambil data karyawan");
  return data;
}

export async function createDataEmployee(payload) {
  const res = await fetch(`${API_URL}/api/employees`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Gagal menambah data karyawan");
  return data;
}

export async function updateDataEmployee(id, payload) {
  const res = await fetch(`${API_URL}/api/employees/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Gagal mengedit data karyawan");
  return data;
}

export async function deleteDataEmployee(id) {
  const res = await fetch(`${API_URL}/api/employees/${id}`, {
    method: "DELETE",
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Gagal menghapus data karyawan");
  return data;
}