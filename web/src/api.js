const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:8080/api").replace(/\/$/, "");

export async function apiRequest(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      ...(options.body instanceof FormData ? {} : { "Content-Type": "application/json" }),
      ...options.headers
    }
  });
  const data = response.status === 204 ? null : await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data?.error || "The request could not be completed.");
  return data;
}

export const fallbackEvents = [
  {
    slug: "resident-selector-cephas-4",
    title: "Resident Selector: Cephas",
    startAt: "2026-12-12T03:00:00.000Z",
    endAt: "2026-12-12T06:00:00.000Z",
    category: "Selector Series",
    description: "An evening of vinyl selections with resident selector Cephas. Reservations for Wine Club members only."
  },
  {
    slug: "resident-selector-cephas-5",
    title: "Resident Selector: Cephas",
    startAt: "2027-01-01T04:00:00.000Z",
    endAt: "2027-01-01T07:00:00.000Z",
    category: "Selector Series",
    description: "Ring in the new year with resident selector Cephas. Reservations for Wine Club members only."
  }
];
