export function venueDateKey(value, includeMonth = false) {
  const parts = Object.fromEntries(new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Los_Angeles",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).formatToParts(new Date(value)).map((part) => [part.type, part.value]));
  return includeMonth ? `${parts.year}-${parts.month}` : `${parts.year}-${parts.month}-${parts.day}`;
}

export function venueDateTime(value, options) {
  return new Date(value).toLocaleString("en-US", { timeZone: "America/Los_Angeles", ...options });
}
