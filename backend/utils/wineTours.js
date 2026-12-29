export const wineTourStatusLabels = Object.freeze({
  reserve: "Reserve Now",
  waitlist: "Join the Waitlist",
  "sold-out": "Sold Out"
});

export function getWineTourInquiryLabel(trip) {
  const date = trip.dateLabel ? `, ${trip.dateLabel}` : "";
  const action = trip.buttonText || wineTourStatusLabels[trip.status] || "";
  const title = trip.title.replace(/[.]+$/, "");
  return `${title}${date}${action ? ` — ${action}` : ""}`;
}

export function isWineTourButtonUrl(value) {
  if (typeof value !== "string") return false;
  if (value.startsWith("#") || (value.startsWith("/") && !value.startsWith("//"))) return true;
  try {
    return ["https:", "mailto:"].includes(new URL(value).protocol);
  } catch {
    return false;
  }
}

const isButtonUrl = isWineTourButtonUrl;

function isPhotoUrl(value, requestOrigin) {
  if (!value) return true;
  try {
    const url = new URL(value);
    return url.protocol === "https:" ||
      (url.protocol === "http:" && url.origin === requestOrigin && url.pathname.startsWith("/uploads/"));
  } catch {
    return false;
  }
}

function readText(value, field, maxLength, { required = false } = {}) {
  if (typeof value !== "string") return { error: `${field} must be text.` };
  const text = value.trim();
  if (required && !text) return { error: `${field} is required.` };
  if (text.length > maxLength) return { error: `${field} cannot exceed ${maxLength} characters.` };
  return { value: text };
}

export function validateWineTours(trips, requestOrigin) {
  if (!Array.isArray(trips) || trips.length > 50) {
    return { error: "Add no more than 50 wine trips." };
  }

  const ids = new Set();
  const validatedTrips = [];
  for (const [index, trip] of trips.entries()) {
    const row = index + 1;
    if (!trip || typeof trip !== "object" || Array.isArray(trip)) {
      return { error: `Trip ${row} is invalid.` };
    }

    const id = readText(trip.id, `Trip ${row} ID`, 80, { required: true }).value;
    if (!id || !/^[A-Za-z0-9][A-Za-z0-9_-]*$/.test(id) || ids.has(id)) {
      return { error: `Trip ${row} needs a unique ID containing only letters, numbers, hyphens, and underscores.` };
    }
    ids.add(id);

    const fields = {
      title: readText(trip.title, `Trip ${row} title`, 200, { required: true }),
      dateLabel: readText(trip.dateLabel, `Trip ${row} dates`, 200, { required: true }),
      description: readText(trip.description, `Trip ${row} description`, 4000),
      price: readText(trip.price, `Trip ${row} price`, 120),
      photo: readText(trip.photo, `Trip ${row} photo URL`, 2048),
      photoAlt: readText(trip.photoAlt, `Trip ${row} photo alt text`, 300),
      buttonText: readText(trip.buttonText, `Trip ${row} button text`, 100),
      buttonLink: readText(trip.buttonLink, `Trip ${row} button link`, 1000, { required: true }),
      infoButtonText: readText(trip.infoButtonText, `Trip ${row} information button text`, 100, { required: true }),
      infoButtonLink: readText(trip.infoButtonLink, `Trip ${row} information button link`, 1000, { required: true })
    };
    const fieldError = Object.values(fields).find((field) => field.error);
    if (fieldError) return { error: fieldError.error };
    if (!["reserve", "waitlist", "sold-out"].includes(trip.status)) {
      return { error: `Trip ${row} needs a valid availability status.` };
    }
    if (trip.visible !== true && trip.visible !== false) {
      return { error: `Trip ${row} visibility must be selected.` };
    }
    if (!isButtonUrl(fields.buttonLink.value) || !isButtonUrl(fields.infoButtonLink.value)) {
      return { error: `Trip ${row} button links must be an in-page link, a site path, HTTPS, or mailto URL.` };
    }
    if (!isPhotoUrl(fields.photo.value, requestOrigin)) {
      return { error: `Trip ${row} photo must use HTTPS or a URL from this API's uploads folder.` };
    }
    if (fields.photo.value && !fields.photoAlt.value) {
      return { error: `Trip ${row} needs descriptive alt text for its photo.` };
    }
    if (!Array.isArray(trip.itinerary) || trip.itinerary.length > 30) {
      return { error: `Trip ${row} can have no more than 30 itinerary stops.` };
    }
    const itinerary = [];
    for (const [stopIndex, stop] of trip.itinerary.entries()) {
      if (!stop || typeof stop !== "object" || Array.isArray(stop)) {
        return { error: `Trip ${row}, itinerary stop ${stopIndex + 1} is invalid.` };
      }
      const place = readText(stop.stop, `Trip ${row}, stop ${stopIndex + 1} name`, 120, { required: true });
      const dates = readText(stop.dates, `Trip ${row}, stop ${stopIndex + 1} dates`, 160, { required: true });
      const nights = readText(stop.nights, `Trip ${row}, stop ${stopIndex + 1} nights`, 2, { required: true });
      if (place.error || dates.error || nights.error) return { error: place.error || dates.error || nights.error };
      if (!/^\d{1,2}$/.test(nights.value)) return { error: `Trip ${row}, stop ${stopIndex + 1} nights must be a whole number.` };
      itinerary.push({ stop: place.value, dates: dates.value, nights: nights.value });
    }
    if (!Array.isArray(trip.highlights) || trip.highlights.length > 20) {
      return { error: `Trip ${row} can have no more than 20 highlights.` };
    }
    const highlights = [];
    for (const [highlightIndex, highlight] of trip.highlights.entries()) {
      const item = readText(highlight, `Trip ${row}, highlight ${highlightIndex + 1}`, 60, { required: true });
      if (item.error) return { error: item.error };
      highlights.push(item.value);
    }
    if (!Array.isArray(trip.included) || trip.included.length > 50) {
      return { error: `Trip ${row} can have no more than 50 included items.` };
    }
    const included = [];
    for (const [itemIndex, item] of trip.included.entries()) {
      const includedItem = readText(item, `Trip ${row}, included item ${itemIndex + 1}`, 500, { required: true });
      if (includedItem.error) return { error: includedItem.error };
      included.push(includedItem.value);
    }

    validatedTrips.push({
      id,
      title: fields.title.value,
      dateLabel: fields.dateLabel.value,
      description: fields.description.value,
      itinerary,
      highlights,
      included,
      price: fields.price.value,
      photo: fields.photo.value,
      photoAlt: fields.photoAlt.value,
      status: trip.status,
      buttonText: fields.buttonText.value || wineTourStatusLabels[trip.status],
      buttonLink: fields.buttonLink.value,
      infoButtonText: fields.infoButtonText.value,
      infoButtonLink: fields.infoButtonLink.value,
      visible: trip.visible
    });
  }
  return { value: validatedTrips };
}
