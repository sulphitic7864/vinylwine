import * as siteRepository from "../repositories/site.repository.js";
import { getWineTourInquiryLabel } from "../utils/wineTours.js";

const asString = (value, max = 1000) => (typeof value === "string" ? value.trim().slice(0, max) : "");
const emailIsValid = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 254;
const parseJson = (value) => typeof value === "string" ? JSON.parse(value) : value;
const serializeEvent = (row) => ({
  slug: row.slug,
  title: row.title,
  startAt: new Date(row.start_at).toISOString(),
  endAt: row.end_at ? new Date(row.end_at).toISOString() : null,
  category: row.category,
  description: row.description,
  bookingUrl: row.booking_url || ""
});

export async function getPage(req, res) {
  const page = await siteRepository.findPage(asString(req.params.slug, 100));
  if (!page) return res.status(404).json({ error: "Page not found." });
  res.json({ ...page, content: parseJson(page.content) });
}

export async function getUpcomingEvents(_req, res) {
  res.json((await siteRepository.listUpcomingEvents()).map(serializeEvent));
}

export async function getEvent(req, res) {
  const event = await siteRepository.findEventBySlug(asString(req.params.slug, 160));
  if (!event) return res.status(404).json({ error: "Event not found." });
  res.json(serializeEvent(event));
}

export async function submitInquiry(req, res) {
  let body = req.body;
  if (typeof body?.payload === "string") {
    try { body = JSON.parse(body.payload); }
    catch { return res.status(400).json({ error: "The submitted form data is invalid." }); }
  }
  const allowedTypes = ["contact", "private-event", "selector", "wine-club", "wine-tour", "reservation"];
  const type = allowedTypes.includes(body?.type) ? body.type : "contact";
  const name = asString(body?.name, 160);
  const email = asString(body?.email, 254).toLowerCase();
  const phone = asString(body?.phone, 50);
  const message = asString(body?.message, 4000);
  if (name.length < 2 || !emailIsValid(email) || message.length < 3) {
    return res.status(400).json({ error: "Please provide a name, valid email address, and message." });
  }
  if (req.file && type !== "selector") return res.status(400).json({ error: "Only selector applications may include a photo." });
  const submittedDetails = body?.details && typeof body.details === "object" && !Array.isArray(body.details) ? body.details : {};
  if (type === "wine-club" && !["The Novice — $69/month", "The Nostalgist — $149/month"].includes(submittedDetails.membershipTier)) {
    return res.status(400).json({ error: "Choose a Wine Club membership tier." });
  }
  if (type === "wine-tour" || type === "wine-club") {
    const rawTourIds = submittedDetails.tourInterest;
    const tourIds = Array.isArray(rawTourIds) ? rawTourIds : rawTourIds == null || rawTourIds === "" ? [] : [rawTourIds];
    const toursPage = await siteRepository.findPage("wine-tours");
    const visibleTrips = Array.isArray(toursPage?.content?.trips)
      ? toursPage.content.trips.filter((trip) => trip?.visible !== false)
      : [];
    const tripsById = new Map(visibleTrips.map((trip) => [trip.id, trip]));
    const invalidSelection = tourIds.some((id) => typeof id !== "string" || !tripsById.has(id));
    if (invalidSelection || (type === "wine-tour" && visibleTrips.length > 0 && tourIds.length === 0) || new Set(tourIds).size !== tourIds.length) {
      return res.status(400).json({ error: "Choose a current wine tour to receive information about." });
    }
    submittedDetails.tourInterest = tourIds.map((id) => getWineTourInquiryLabel(tripsById.get(id)));
  }
  const requestedDate = submittedDetails.requestedDate;
  const parsedRequestedDate = new Date(`${requestedDate}T00:00:00Z`);
  const validRequestedDate = /^\d{4}-\d{2}-\d{2}$/.test(requestedDate || "")
    && Number.isFinite(parsedRequestedDate.getTime())
    && parsedRequestedDate.toISOString().slice(0, 10) === requestedDate;
  const guestCount = Number(submittedDetails.guestCount);
  if (type === "reservation" && (submittedDetails.wineClubMember !== "yes" || !validRequestedDate || !Number.isInteger(guestCount) || guestCount < 1 || guestCount > 20)) {
    return res.status(400).json({ error: "Table reservations are for Wine Club members. Enter a date and party size to continue." });
  }
  if (type === "selector" && (!submittedDetails.selectorName || !submittedDetails.legalName || !submittedDetails.style || submittedDetails.recordingConsent !== true || Number(submittedDetails.hourlyRate) < 1 || !["Zelle", "Paper Check — allow up to 3 business days"].includes(submittedDetails.paymentPreference))) {
    return res.status(400).json({ error: "Complete the required selector application details and recording consent." });
  }
  const details = JSON.stringify({
    ...submittedDetails,
    ...(req.file ? { headshotUrl: `${req.protocol}://${req.get("host")}/uploads/${req.file.filename}` } : {})
  });
  await siteRepository.addInquiry({ type, name, email, phone, message, details });
  res.status(201).json({ message: "Thanks — your message has been received." });
}

export async function subscribe(req, res) {
  const name = asString(req.body?.name, 160);
  const email = asString(req.body?.email, 254).toLowerCase();
  if (!emailIsValid(email) || req.body?.consent !== true) {
    return res.status(400).json({ error: "Enter a valid email address and agree to receive marketing emails." });
  }
  await siteRepository.addSubscriber(name, email);
  res.status(201).json({ message: "Thanks — your signup request has been recorded." });
}

export async function getCalendarFeed(_req, res) {
  const events = await siteRepository.listUpcomingEvents();
  const escapeIcs = (value) => String(value || "").replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
  const toIcsDate = (value) => new Date(value).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
  const entries = events.map((event) => [
    "BEGIN:VEVENT",
    `UID:${escapeIcs(event.slug)}@sipspinsavor.com`,
    `DTSTAMP:${toIcsDate(new Date())}`,
    `DTSTART:${toIcsDate(event.start_at)}`,
    ...(event.end_at ? [`DTEND:${toIcsDate(event.end_at)}`] : []),
    `SUMMARY:${escapeIcs(event.title)}`,
    `DESCRIPTION:${escapeIcs(event.description)}`,
    "END:VEVENT"
  ].join("\r\n"));
  res.type("text/calendar; charset=utf-8");
  res.send(["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Vinyl Wine Bar//Events//EN", "CALSCALE:GREGORIAN", ...entries, "END:VCALENDAR"].join("\r\n"));
}
