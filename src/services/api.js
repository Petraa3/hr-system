const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

async function parseJsonSafe(res) {
  return res.json().catch(() => ({}));
}

export async function getDashboardSummary() {
  const res = await fetch(`${API_URL}/api/dashboard/summary`);
  const data = await parseJsonSafe(res);
  if (!res.ok) {
    throw new Error(data.message || "Gagal memuat ringkasan dashboard");
  }
  return data;
}

export async function getSummaryEmployees(params = {}) {
  const query = new URLSearchParams(params).toString();
  const res = await fetch(
    `${API_URL}/api/employees/summary${query ? `?${query}` : ""}`
  );
  const data = await parseJsonSafe(res);
  if (!res.ok) throw new Error(data.message || "Gagal mengambil jumlah karyawan");
  return data;
}

export async function getDataEmployees(params = {}) {
  const query = new URLSearchParams(params).toString();
  const url = `${API_URL}/api/employees${query ? `?${query}` : ""}`;
  const res = await fetch(url);
  const data = await parseJsonSafe(res);
  if (!res.ok) throw new Error(data.message || "Gagal mengambil data karyawan");
  return data;
}

export async function createDataEmployee(payload) {
  const res = await fetch(`${API_URL}/api/employees`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await parseJsonSafe(res);
  if (!res.ok) throw new Error(data.message || "Gagal menambah data karyawan");
  return data;
}

export async function updateDataEmployee(id, payload) {
  const res = await fetch(`${API_URL}/api/employees/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await parseJsonSafe(res);
  if (!res.ok) throw new Error(data.message || "Gagal mengedit data karyawan");
  return data;
}

export async function deleteDataEmployee(id) {
  const res = await fetch(`${API_URL}/api/employees/${id}`, {
    method: "DELETE",
  });
  const data = await parseJsonSafe(res);
  if (!res.ok) throw new Error(data.message || "Gagal menghapus data karyawan");
  return data;
}

// ----- Cuti & Izin -----
export async function getLeaves(params = {}) {
  const q = new URLSearchParams(params).toString();
  const res = await fetch(`${API_URL}/api/leaves${q ? `?${q}` : ""}`);
  const data = await parseJsonSafe(res);
  if (!res.ok) throw new Error(data.message || "Gagal memuat data cuti");
  return data;
}

export async function createLeave(payload) {
  const res = await fetch(`${API_URL}/api/leaves`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await parseJsonSafe(res);
  if (!res.ok) throw new Error(data.message || "Gagal mengajukan cuti");
  return data;
}

export async function updateLeaveStatus(id, payload) {
  const res = await fetch(`${API_URL}/api/leaves/${id}/status`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await parseJsonSafe(res);
  if (!res.ok) throw new Error(data.message || "Gagal mengubah status cuti");
  return data;
}

export async function deleteLeave(id) {
  const res = await fetch(`${API_URL}/api/leaves/${id}`, {
    method: "DELETE",
  });
  const data = await parseJsonSafe(res);
  if (!res.ok) throw new Error(data.message || "Gagal menghapus pengajuan");
  return data;
}

// ----- Rekrutmen -----
export async function getRecruitment(params = {}) {
  const q = new URLSearchParams(params).toString();
  const res = await fetch(`${API_URL}/api/recruitment${q ? `?${q}` : ""}`);
  const data = await parseJsonSafe(res);
  if (!res.ok) throw new Error(data.message || "Gagal memuat rekrutmen");
  return data;
}

export async function createRecruitment(payload) {
  const res = await fetch(`${API_URL}/api/recruitment`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await parseJsonSafe(res);
  if (!res.ok) throw new Error(data.message || "Gagal membuat permintaan");
  return data;
}

export async function updateRecruitment(id, payload) {
  const res = await fetch(`${API_URL}/api/recruitment/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await parseJsonSafe(res);
  if (!res.ok)
    throw new Error(data.message || "Gagal memperbarui jumlah rekrutmen");
  return data;
}

export async function approveRecruitment(id, payload = {}) {
  const res = await fetch(`${API_URL}/api/recruitment/${id}/approve`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await parseJsonSafe(res);
  if (!res.ok) throw new Error(data.message || "Gagal menyetujui rekrutmen");
  return data;
}

export async function rejectRecruitment(id) {
  const res = await fetch(`${API_URL}/api/recruitment/${id}`, {
    method: "DELETE",
  });
  const data = await parseJsonSafe(res);
  if (!res.ok) throw new Error(data.message || "Gagal menolak rekrutmen");
  return data;
}

export async function addRecruitmentCandidate(id, payload) {
  const res = await fetch(`${API_URL}/api/recruitment/${id}/candidates`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await parseJsonSafe(res);
  if (!res.ok) throw new Error(data.message || "Gagal menambah kandidat.");
  return data;
}

export async function updateRecruitmentCandidate(id, candidateId, payload) {
  const res = await fetch(
    `${API_URL}/api/recruitment/${id}/candidates/${candidateId}`,
    {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }
  );
  const data = await parseJsonSafe(res);
  if (!res.ok) throw new Error(data.message || "Gagal memperbarui kandidat.");
  return data;
}

export async function onboardRecruitmentCandidate(id, payload) {
  const res = await fetch(`${API_URL}/api/recruitment/${id}/onboard`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await parseJsonSafe(res);
  if (!res.ok) throw new Error(data.message || "Gagal onboarding karyawan.");
  return data;
}

// ----- Absensi & Shift -----
export async function getAttendance(params = {}) {
  const q = new URLSearchParams(params).toString();
  const res = await fetch(`${API_URL}/api/attendance${q ? `?${q}` : ""}`);
  const data = await parseJsonSafe(res);
  if (!res.ok) throw new Error(data.message || "Gagal memuat absensi");
  return data;
}

export async function createAttendance(payload) {
  const res = await fetch(`${API_URL}/api/attendance`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await parseJsonSafe(res);
  if (!res.ok) throw new Error(data.message || "Gagal menyimpan absensi");
  return data;
}

export async function updateAttendance(id, payload) {
  const res = await fetch(`${API_URL}/api/attendance/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await parseJsonSafe(res);
  if (!res.ok) throw new Error(data.message || "Gagal mengubah absensi");
  return data;
}

// ----- Rekap / Laporan -----
export async function getEmployeeReportSummary(params = {}) {
  const q = new URLSearchParams(params).toString();
  const res = await fetch(
    `${API_URL}/api/reports/employee-summary${q ? `?${q}` : ""}`
  );
  const data = await parseJsonSafe(res);
  if (!res.ok) throw new Error(data.message || "Gagal memuat rekap karyawan");
  return data;
}

// ----- Akun & Profil Karyawan -----
export async function loginEmployee(payload) {
  const res = await fetch(`${API_URL}/api/employees/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await parseJsonSafe(res);
  if (!res.ok) throw new Error(data.message || "Gagal login karyawan.");
  return data;
}

export async function updateEmployeeProfile(id, payload) {
  const res = await fetch(`${API_URL}/api/employees/${id}/profile`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await parseJsonSafe(res);
  if (!res.ok) throw new Error(data.message || "Gagal memperbarui profil.");
  return data;
}

export async function resetEmployeePassword(id) {
  const res = await fetch(`${API_URL}/api/employees/${id}/reset-password`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
  });
  const data = await parseJsonSafe(res);
  if (!res.ok) throw new Error(data.message || "Gagal mereset password.");
  return data;
}