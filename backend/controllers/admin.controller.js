import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { defaultGallerySections } from "../config/defaultPages.js";
import * as siteRepository from "../repositories/site.repository.js";
import { sendBrandedReply } from "../services/email.service.js";
import { isWineTourButtonUrl, validateWineTours } from "../utils/wineTours.js";

const asString = (value, max = 1000) => (typeof value === "string" ? value.trim().slice(0, max) : "");
const parseJson = (value) => typeof value === "string" ? JSON.parse(value) : value;
function venueTimeToUtc(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(value || "");
  if (!match) return new Date(value);
  const [, year, month, day, hour, minute, second = "0"] = match;
  const desired = Date.UTC(Number(year), Number(month) - 1, Number(day), Number(hour), Number(minute), Number(second));
  const local = Object.fromEntries(new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Los_Angeles",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23"
  }).formatToParts(new Date(desired)).map((part) => [part.type, part.value]));
  const represented = Date.UTC(Number(local.year), Number(local.month) - 1, Number(local.day), Number(local.hour), Number(local.minute), Number(local.second));
  return new Date(desired - (represented - desired));
}
const serializeEvent = (row) => ({
  id: row.id,
  slug: row.slug,
  title: row.title,
  startAt: new Date(row.start_at).toISOString(),
  endAt: row.end_at ? new Date(row.end_at).toISOString() : null,
  category: row.category,
  description: row.description,
  bookingUrl: row.booking_url || "",
  published: Boolean(row.published)
});

export async function login(req, res) {
  const email = asString(req.body?.email, 254).toLowerCase();
  const password = typeof req.body?.password === "string" ? req.body.password : "";
  if (!process.env.JWT_SECRET) {
    return res.status(503).json({ error: "Administrator login is not configured on the server." });
  }
  const admin = await siteRepository.findAdminByEmail(email);
  if (!admin || !admin.isActive || !(await bcrypt.compare(password, admin.passwordHash))) {
    return res.status(401).json({ error: "Email or password is incorrect." });
  }
  const token = jwt.sign({ sub: String(admin.id), email: admin.email, role: "admin" }, process.env.JWT_SECRET, {
    expiresIn: "8h",
    issuer: "vinylwine-admin"
  });
  res.json({ token, email: admin.email });
}

export async function getPages(_req, res) {
  const pages = await siteRepository.listPages();
  res.json(pages.filter((page) => page.slug !== "gallery").map((page) => ({ ...page, content: parseJson(page.content) })));
}

export async function savePage(req, res) {
  const slug = asString(req.params.slug, 100).toLowerCase();
  if (slug === "gallery") return res.status(400).json({ error: "Manage gallery images in the Gallery section." });
  const title = asString(req.body?.title, 200);
  const metaDescription = asString(req.body?.metaDescription, 320);
  const content = req.body?.content;
  if (!/^[a-z0-9-]+$/.test(slug) || title.length < 2 || !content || typeof content !== "object" || Array.isArray(content)) {
    return res.status(400).json({ error: "Page slug, title, and page content are required." });
  }
  let pageContent = content;
  if (slug === "wine-tours") {
    if (!["exploreButtonLink", "requestInfoButtonLink"].every((key) => isWineTourButtonUrl(content[key]))) {
      return res.status(400).json({ error: "Wine tour page buttons must link to an in-page link, a site path, HTTPS, or mailto URL." });
    }
    const result = validateWineTours(content.trips, `${req.protocol}://${req.get("host")}`);
    if (result.error) return res.status(400).json({ error: result.error });
    pageContent = { ...content, trips: result.value };
  }
  await siteRepository.upsertPage(slug, title, metaDescription, pageContent);
  res.json({ message: "Page saved." });
}

export async function deletePage(req, res) {
  if (["home", "gallery", "wine-tours"].includes(req.params.slug)) return res.status(400).json({ error: "This page cannot be deleted." });
  if (!(await siteRepository.removePage(asString(req.params.slug, 100)))) return res.status(404).json({ error: "Page not found." });
  res.status(204).end();
}

export async function getGallery(_req, res) {
  const page = await siteRepository.findPage("gallery");
  if (!page) return res.status(404).json({ error: "Gallery content was not found." });
  if (!Array.isArray(page.content.gallerySections)) return res.status(500).json({ error: "Gallery content is not configured correctly." });
  res.json(page.content.gallerySections);
}

export async function saveGallery(req, res) {
  const submittedSections = req.body?.gallerySections;
  const sectionTitles = defaultGallerySections.map(({ title }) => title);
  if (!Array.isArray(submittedSections) || submittedSections.length !== sectionTitles.length ||
      submittedSections.some((section) => !sectionTitles.includes(section?.title)) ||
      new Set(submittedSections.map((section) => section.title)).size !== sectionTitles.length) {
    return res.status(400).json({ error: "Choose valid gallery collections." });
  }

  const ids = new Set();
  let imageCount = 0;
  const sections = [];
  for (const { title } of defaultGallerySections) {
    const submitted = submittedSections.find((section) => section.title === title);
    if (!Array.isArray(submitted.images) || submitted.images.length > 100) {
      return res.status(400).json({ error: "Each gallery collection must contain no more than 100 images." });
    }
    const images = [];
    for (const image of submitted.images) {
      const id = asString(image?.id, 80);
      const src = asString(image?.src, 2048);
      const alt = asString(image?.alt, 300);
      let validSource = false;
      try {
        const url = new URL(src);
        validSource = url.protocol === "https:" ||
          (url.protocol === "http:" && url.origin === `${req.protocol}://${req.get("host")}`);
      } catch {
        validSource = false;
      }
      if (!/^[A-Za-z0-9_-]{1,80}$/.test(id) || ids.has(id) || !validSource || !alt) {
        return res.status(400).json({ error: "Every gallery image needs a unique ID, a valid image URL, and alt text." });
      }
      ids.add(id);
      images.push({ id, src, alt });
      imageCount += 1;
    }
    sections.push({ title, images });
  }
  if (imageCount > 200) return res.status(400).json({ error: "The gallery cannot contain more than 200 images." });

  await siteRepository.upsertPage(
    "gallery",
    "Gallery · Vinyl Wine Bar & Shop",
    "A look inside Vinyl Wine Bar & Shop in Alameda: good wine, vinyl records, and time well spent.",
    { gallerySections: sections }
  );
  res.json({ message: "Gallery saved." });
}

export async function getEvents(_req, res) {
  res.json((await siteRepository.listEvents()).map(serializeEvent));
}

export async function saveEvent(req, res) {
  const slug = asString(req.body?.slug, 160).toLowerCase();
  const title = asString(req.body?.title, 200);
  const startAt = venueTimeToUtc(req.body?.startAt);
  const endAt = req.body?.endAt ? venueTimeToUtc(req.body.endAt) : null;
  const category = asString(req.body?.category, 100);
  const description = asString(req.body?.description, 4000);
  const bookingUrl = asString(req.body?.bookingUrl, 1000);
  if (!/^[a-z0-9-]+$/.test(slug) || title.length < 2 || !Number.isFinite(startAt.getTime()) || !category || !description) {
    return res.status(400).json({ error: "A valid slug, title, date, category, and description are required." });
  }
  if (endAt && (!Number.isFinite(endAt.getTime()) || endAt <= startAt)) {
    return res.status(400).json({ error: "The event end must be a valid time after it starts." });
  }
  if (bookingUrl) {
    try {
      if (!["https:", "mailto:"].includes(new URL(bookingUrl).protocol)) {
        return res.status(400).json({ error: "Booking links must use HTTPS or mailto." });
      }
    } catch {
      return res.status(400).json({ error: "Enter a valid HTTPS or mailto booking link." });
    }
  }
  const id = req.params.id ? Number(req.params.id) : null;
  if (id !== null && (!Number.isInteger(id) || id < 1)) return res.status(400).json({ error: "Invalid event identifier." });
  const event = {
    slug, title,
    startAt,
    endAt,
    category, description, bookingUrl, published: req.body?.published !== false
  };
  if (!(await siteRepository.upsertEvent(event, id))) return res.status(404).json({ error: "Event not found." });
  res.status(id ? 200 : 201).json({ message: "Event saved." });
}

export async function deleteEvent(req, res) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) return res.status(400).json({ error: "Invalid event identifier." });
  if (!(await siteRepository.removeEvent(id))) return res.status(404).json({ error: "Event not found." });
  res.status(204).end();
}

export async function getInquiries(_req, res) {
  const inquiries = await siteRepository.listInquiries();
  res.json(inquiries.map((item) => ({ ...item, details: parseJson(item.details) })));
}

export async function updateInquiry(req, res) {
  const status = ["new", "read", "archived"].includes(req.body?.status) ? req.body.status : null;
  const id = Number(req.params.id);
  if (!status || !Number.isInteger(id) || id < 1) return res.status(400).json({ error: "Choose a valid inquiry and status." });
  if (!(await siteRepository.changeInquiryStatus(id, status))) return res.status(404).json({ error: "Inquiry not found." });
  res.json({ message: "Inquiry updated." });
}

export async function getInquiryReplies(req, res) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) return res.status(400).json({ error: "Invalid inquiry identifier." });
  if (!(await siteRepository.findInquiryById(id))) return res.status(404).json({ error: "Inquiry not found." });
  res.json(await siteRepository.listInquiryReplies(id));
}

export async function sendInquiryReplyToGuest(req, res) {
  const id = Number(req.params.id);
  const message = typeof req.body?.message === "string" ? req.body.message.trim() : "";
  if (!Number.isInteger(id) || id < 1) return res.status(400).json({ error: "Invalid inquiry identifier." });
  if (!message) return res.status(400).json({ error: "Enter a reply message before sending." });
  if (message.length > 5000) return res.status(400).json({ error: "A reply cannot exceed 5,000 characters." });
  const inquiry = await siteRepository.findInquiryById(id);
  if (!inquiry) return res.status(404).json({ error: "Inquiry not found." });

  const replyId = await siteRepository.addInquiryReply({
    inquiryId: id,
    recipientEmail: inquiry.email,
    adminEmail: asString(req.admin?.email, 254),
    message
  });
  try {
    await sendBrandedReply({
      recipient: inquiry.email,
      recipientName: inquiry.name,
      replyTo: asString(req.admin?.email, 254) || undefined,
      message,
      subject: "Re: Your inquiry to Vinyl Wine Bar & Shop"
    });
  } catch (error) {
    await siteRepository.updateInquiryReplyStatus(replyId, "failed");
    if (error.code === "SMTP_NOT_CONFIGURED") {
      return res.status(503).json({ error: error.message });
    }
    console.error("Could not send inquiry reply:", error);
    return res.status(502).json({ error: "The reply could not be sent. Check the email service configuration and try again." });
  }
  await siteRepository.updateInquiryReplyStatus(replyId, "sent");
  res.status(201).json({ message: "Reply sent." });
}

export async function getSubscribers(_req, res) {
  res.json(await siteRepository.listSubscribers());
}

export async function getSubscriberReplies(req, res) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) return res.status(400).json({ error: "Invalid subscriber identifier." });
  if (!(await siteRepository.findSubscriberById(id))) return res.status(404).json({ error: "Subscriber not found." });
  res.json(await siteRepository.listSubscriberReplies(id));
}

export async function sendSubscriberReply(req, res) {
  const id = Number(req.params.id);
  const message = typeof req.body?.message === "string" ? req.body.message.trim() : "";
  if (!Number.isInteger(id) || id < 1) return res.status(400).json({ error: "Invalid subscriber identifier." });
  if (!message) return res.status(400).json({ error: "Enter a reply message before sending." });
  if (message.length > 5000) return res.status(400).json({ error: "A reply cannot exceed 5,000 characters." });
  const subscriber = await siteRepository.findSubscriberById(id);
  if (!subscriber) return res.status(404).json({ error: "Subscriber not found." });
  if (!subscriber.consent) return res.status(403).json({ error: "This subscriber has not consented to email updates." });

  const replyId = await siteRepository.addSubscriberReply({
    subscriberId: id,
    recipientEmail: subscriber.email,
    adminEmail: asString(req.admin?.email, 254),
    message
  });
  try {
    await sendBrandedReply({
      recipient: subscriber.email,
      recipientName: subscriber.name || "there",
      replyTo: asString(req.admin?.email, 254) || undefined,
      message,
      subject: "A note from Vinyl Wine Bar & Shop"
    });
  } catch (error) {
    await siteRepository.updateSubscriberReplyStatus(replyId, "failed");
    if (error.code === "SMTP_NOT_CONFIGURED") {
      return res.status(503).json({ error: error.message });
    }
    console.error("Could not send subscriber reply:", error);
    return res.status(502).json({ error: "The reply could not be sent. Check the email service configuration and try again." });
  }
  await siteRepository.updateSubscriberReplyStatus(replyId, "sent");
  res.status(201).json({ message: "Reply sent." });
}

export function getUploadedImage(req, res) {
  if (!req.file) return res.status(400).json({ error: "Choose an image to upload." });
  res.status(201).json({ url: `${req.protocol}://${req.get("host")}/uploads/${req.file.filename}` });
}
