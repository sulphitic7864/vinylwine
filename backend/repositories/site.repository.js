import pool from "../config/db.config.js";
import { defaultPages } from "../config/defaultPages.js";

const defaultContentBySlug = new Map(defaultPages.map(({ slug, content }) => [slug, content]));

function withDefaultContent(page) {
  if (!page) return null;
  const parsedContent = typeof page.content === "string" ? JSON.parse(page.content) : page.content;
  const content = parsedContent && typeof parsedContent === "object" && !Array.isArray(parsedContent) ? parsedContent : {};
  return { ...page, content: { ...(defaultContentBySlug.get(page.slug) || {}), ...content } };
}

export async function findAdminByEmail(email) {
  const [rows] = await pool.execute(
    "SELECT id, email, password_hash AS passwordHash, is_active AS isActive FROM admin_users WHERE email = ? LIMIT 1",
    [email]
  );
  return rows[0] || null;
}

export async function findPage(slug) {
  const [rows] = await pool.execute(
    "SELECT slug, title, meta_description AS metaDescription, content FROM site_pages WHERE slug = ?",
    [slug]
  );
  return withDefaultContent(rows[0] || null);
}

export async function listPages() {
  const [rows] = await pool.execute(
    "SELECT slug, title, meta_description AS metaDescription, content, updated_at AS updatedAt FROM site_pages ORDER BY slug"
  );
  return rows.map(withDefaultContent);
}

export async function upsertPage(slug, title, metaDescription, content) {
  await pool.execute(
    "INSERT INTO site_pages (slug, title, meta_description, content) VALUES (?, ?, ?, ?) ON DUPLICATE KEY UPDATE title = VALUES(title), meta_description = VALUES(meta_description), content = VALUES(content)",
    [slug, title, metaDescription, JSON.stringify(content)]
  );
}

export async function removePage(slug) {
  const [result] = await pool.execute("DELETE FROM site_pages WHERE slug = ?", [slug]);
  return result.affectedRows > 0;
}

export async function listUpcomingEvents() {
  const [rows] = await pool.execute(
    "SELECT id, slug, title, start_at, end_at, category, description, booking_url, published FROM events WHERE published = TRUE AND start_at >= UTC_TIMESTAMP() ORDER BY start_at LIMIT 50"
  );
  return rows;
}

export async function listEvents() {
  const [rows] = await pool.execute(
    "SELECT id, slug, title, start_at, end_at, category, description, booking_url, published FROM events ORDER BY start_at DESC"
  );
  return rows;
}

export async function findEventBySlug(slug) {
  const [rows] = await pool.execute(
    "SELECT slug, title, start_at, end_at, category, description, booking_url FROM events WHERE slug = ? AND published = TRUE",
    [slug]
  );
  return rows[0] || null;
}

export async function upsertEvent(event, id) {
  const values = [event.slug, event.title, event.startAt, event.endAt, event.category, event.description, event.bookingUrl, event.published];
  if (id) {
    const [result] = await pool.execute(
      "UPDATE events SET slug = ?, title = ?, start_at = ?, end_at = ?, category = ?, description = ?, booking_url = ?, published = ? WHERE id = ?",
      [...values, id]
    );
    return result.affectedRows > 0;
  }
  await pool.execute(
    "INSERT INTO events (slug, title, start_at, end_at, category, description, booking_url, published) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
    values
  );
  return true;
}

export async function removeEvent(id) {
  const [result] = await pool.execute("DELETE FROM events WHERE id = ?", [id]);
  return result.affectedRows > 0;
}

export async function addInquiry(inquiry) {
  await pool.execute(
    "INSERT INTO inquiries (type, name, email, phone, message, details) VALUES (?, ?, ?, ?, ?, ?)",
    [inquiry.type, inquiry.name, inquiry.email, inquiry.phone, inquiry.message, inquiry.details]
  );
}

export async function listInquiries() {
  const [rows] = await pool.execute(
    `SELECT i.id, i.type, i.name, i.email, i.phone, i.message, i.details, i.status, i.created_at AS createdAt,
      (SELECT COUNT(*) FROM inquiry_replies r WHERE r.inquiry_id = i.id AND r.status = 'sent') AS replyCount
      FROM inquiries i ORDER BY i.created_at DESC LIMIT 500`
  );
  return rows;
}

export async function findInquiryById(id) {
  const [rows] = await pool.execute(
    "SELECT id, name, email FROM inquiries WHERE id = ? LIMIT 1",
    [id]
  );
  return rows[0] || null;
}

export async function addInquiryReply({ inquiryId, recipientEmail, adminEmail, message }) {
  const [result] = await pool.execute(
    "INSERT INTO inquiry_replies (inquiry_id, recipient_email, admin_email, message) VALUES (?, ?, ?, ?)",
    [inquiryId, recipientEmail, adminEmail, message]
  );
  return result.insertId;
}

export async function updateInquiryReplyStatus(id, status) {
  const [result] = await pool.execute(
    "UPDATE inquiry_replies SET status = ?, sent_at = IF(? = 'sent', CURRENT_TIMESTAMP, NULL) WHERE id = ?",
    [status, status, id]
  );
  return result.affectedRows > 0;
}

export async function listInquiryReplies(inquiryId) {
  const [rows] = await pool.execute(
    `SELECT id, recipient_email AS recipientEmail, admin_email AS adminEmail, message, status,
      created_at AS createdAt, sent_at AS sentAt
      FROM inquiry_replies WHERE inquiry_id = ? ORDER BY created_at ASC, id ASC`,
    [inquiryId]
  );
  return rows;
}

export async function addSubscriberReply({ subscriberId, recipientEmail, adminEmail, message }) {
  const [result] = await pool.execute(
    "INSERT INTO subscriber_replies (subscriber_id, recipient_email, admin_email, message) VALUES (?, ?, ?, ?)",
    [subscriberId, recipientEmail, adminEmail, message]
  );
  return result.insertId;
}

export async function updateSubscriberReplyStatus(id, status) {
  const [result] = await pool.execute(
    "UPDATE subscriber_replies SET status = ?, sent_at = IF(? = 'sent', CURRENT_TIMESTAMP, NULL) WHERE id = ?",
    [status, status, id]
  );
  return result.affectedRows > 0;
}

export async function findSubscriberById(id) {
  const [rows] = await pool.execute(
    "SELECT id, name, email, consent FROM subscribers WHERE id = ? LIMIT 1",
    [id]
  );
  return rows[0] || null;
}

export async function listSubscriberReplies(subscriberId) {
  const [rows] = await pool.execute(
    `SELECT id, recipient_email AS recipientEmail, admin_email AS adminEmail, message, status,
      created_at AS createdAt, sent_at AS sentAt
      FROM subscriber_replies WHERE subscriber_id = ? ORDER BY created_at ASC, id ASC`,
    [subscriberId]
  );
  return rows;
}

export async function changeInquiryStatus(id, status) {
  const [result] = await pool.execute("UPDATE inquiries SET status = ? WHERE id = ?", [status, id]);
  return result.affectedRows > 0;
}

export async function addSubscriber(name, email) {
  await pool.execute(
    "INSERT INTO subscribers (name, email, consent) VALUES (?, ?, TRUE) ON DUPLICATE KEY UPDATE name = VALUES(name), consent = TRUE",
    [name, email]
  );
}

export async function listSubscribers() {
  const [rows] = await pool.execute(
    `SELECT s.id, s.name, s.email, s.consent, s.created_at AS createdAt,
      (SELECT COUNT(*) FROM subscriber_replies r WHERE r.subscriber_id = s.id AND r.status = 'sent') AS replyCount
      FROM subscribers s ORDER BY s.created_at DESC`
  );
  return rows;
}
