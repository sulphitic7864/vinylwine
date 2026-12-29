export const wineTourStatusLabels = {
  reserve: "Reserve Now",
  waitlist: "Join the Waitlist",
  "sold-out": "Sold Out"
};

export function getVisibleWineTrips(trips) {
  return Array.isArray(trips) ? trips.filter((trip) => trip && trip.visible !== false) : [];
}

export function getWineTourOptionLabel(trip) {
  const date = trip.dateLabel ? `, ${trip.dateLabel}` : "";
  const action = trip.buttonText || wineTourStatusLabels[trip.status] || "";
  const title = trip.title.replace(/[.]+$/, "");
  return `${title}${date}${action ? ` — ${action}` : ""}`;
}
