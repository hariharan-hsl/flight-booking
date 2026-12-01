// In dev, Vite proxies /api to http://localhost:5000 (see vite.config.js).
// For production set VITE_API_URL, e.g. https://your-api.onrender.com
const BASE = (import.meta.env.VITE_API_URL || "") + "/api/bookings";

async function request(url, options) {
  const res = await fetch(url, { headers: { "Content-Type": "application/json" }, ...options });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || "Request failed");
  return data;
}

export const fetchBookings = (params = {}) => {
  const qs = new URLSearchParams(Object.entries(params).filter(([, v]) => v && v !== "all"));
  return request(`${BASE}${qs.toString() ? `?${qs}` : ""}`);
};
export const fetchBookingStats = () => request(`${BASE}/stats`);
export const createBooking = (payload) => request(BASE, { method: "POST", body: JSON.stringify(payload) });
export const updateBooking = (id, payload) => request(`${BASE}/${id}`, { method: "PATCH", body: JSON.stringify(payload) });
export const cancelBooking = (id) => request(`${BASE}/${id}/cancel`, { method: "PATCH" });
