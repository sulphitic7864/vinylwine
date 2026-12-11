import pool from "../config/db.config.js";
import { defaultPages } from "../config/defaultPages.js";

const schema = [
  `CREATE TABLE IF NOT EXISTS site_pages (
    slug VARCHAR(100) PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    meta_description VARCHAR(320) NOT NULL DEFAULT '',
    content JSON NOT NULL,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
  )`,
  `CREATE TABLE IF NOT EXISTS events (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    slug VARCHAR(160) NOT NULL UNIQUE,
    title VARCHAR(200) NOT NULL,
    start_at DATETIME NOT NULL,
    end_at DATETIME NULL,
    category VARCHAR(100) NOT NULL DEFAULT 'Vinyl nights',
    description TEXT NOT NULL,
    booking_url VARCHAR(1000) NOT NULL DEFAULT '',
    published BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE TABLE IF NOT EXISTS admin_users (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(254) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
  )`,
  `CREATE TABLE IF NOT EXISTS inquiries (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    type ENUM('contact','private-event','selector','wine-club','wine-tour','reservation') NOT NULL,
    name VARCHAR(160) NOT NULL,
    email VARCHAR(254) NOT NULL,
    phone VARCHAR(50) NOT NULL DEFAULT '',
    message TEXT NOT NULL,
    details JSON NULL,
    status ENUM('new','read','archived') NOT NULL DEFAULT 'new',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_inquiries_created_at (created_at),
    INDEX idx_inquiries_status (status)
  )`,
  `CREATE TABLE IF NOT EXISTS inquiry_replies (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    inquiry_id BIGINT UNSIGNED NOT NULL,
    recipient_email VARCHAR(254) NOT NULL,
    admin_email VARCHAR(254) NOT NULL,
    message TEXT NOT NULL,
    status ENUM('sending','sent','failed') NOT NULL DEFAULT 'sending',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    sent_at TIMESTAMP NULL DEFAULT NULL,
    INDEX idx_inquiry_replies_inquiry_created (inquiry_id, created_at),
    CONSTRAINT fk_inquiry_replies_inquiry FOREIGN KEY (inquiry_id) REFERENCES inquiries(id) ON DELETE CASCADE
  )`,
  `CREATE TABLE IF NOT EXISTS subscribers (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(160) NOT NULL DEFAULT '',
    email VARCHAR(254) NOT NULL UNIQUE,
    consent BOOLEAN NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE TABLE IF NOT EXISTS subscriber_replies (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    subscriber_id BIGINT UNSIGNED NOT NULL,
    recipient_email VARCHAR(254) NOT NULL,
    admin_email VARCHAR(254) NOT NULL,
    message TEXT NOT NULL,
    status ENUM('sending','sent','failed') NOT NULL DEFAULT 'sending',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    sent_at TIMESTAMP NULL DEFAULT NULL,
    INDEX idx_subscriber_replies_subscriber_created (subscriber_id, created_at),
    CONSTRAINT fk_subscriber_replies_subscriber FOREIGN KEY (subscriber_id) REFERENCES subscribers(id) ON DELETE CASCADE
  )`
];

export async function initializeDatabase() {
  if (!process.env.DB_NAME || !process.env.DB_USER || !process.env.JWT_SECRET) {
    throw new Error("Configure DB_NAME, DB_USER, and JWT_SECRET before starting the API.");
  }
  const connection = await pool.getConnection();
  try {
    for (const statement of schema) await connection.query(statement);
    for (const page of defaultPages) {
      await connection.execute(
        "INSERT IGNORE INTO site_pages (slug, title, meta_description, content) VALUES (?, ?, ?, ?)",
        [page.slug, page.title, page.metaDescription, JSON.stringify(page.content)]
      );
    }
    const [[count]] = await connection.query("SELECT COUNT(*) AS total FROM events");
    if (count.total === 0) {
      await connection.query(
        `INSERT INTO events (slug, title, start_at, end_at, category, description) VALUES
          ('resident-selector-cephas-4', 'Resident Selector: Cephas', '2026-12-12 03:00:00', '2026-12-12 06:00:00', 'Selector Series', 'An evening of vinyl selections with resident selector Cephas. Reservations for Wine Club members only.'),
          ('resident-selector-cephas-5', 'Resident Selector: Cephas', '2027-01-01 04:00:00', '2027-01-01 07:00:00', 'Selector Series', 'Ring in the new year with resident selector Cephas. Reservations for Wine Club members only.')`
      );
    }
  } finally {
    connection.release();
  }
}
