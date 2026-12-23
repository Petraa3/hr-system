import { getSession, setSession } from "./auth";

// fetch + token login
export async function apiFetch(url, options = {}) {
  const token = getSession()?.token;
  const res = await fetch(url, {
    ...options,
    headers: {
      ...options.headers,
      ...(token && { Authorization: `Bearer ${token}` }),
    },
  });
  if (res.status === 401 && token && !url.endsWith("/change-password-once")) {
    setSession(null);
    window.location.reload();
  }
  return res;
}
