import multer from "multer";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { fileURLToPath } from "node:url";

const directory = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "uploads");
const extensionByMime = { "image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp" };
const storage = multer.diskStorage({
  destination: (_req, _file, callback) => callback(null, directory),
  filename: (_req, file, callback) => callback(null, `${randomUUID()}${extensionByMime[file.mimetype]}`)
});

export const uploadImage = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, callback) => {
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.mimetype)) {
      return callback(new Error("Only JPG, PNG, and WebP images are supported."));
    }
    callback(null, true);
  }
});

export const uploadSelectorPhoto = multer({
  storage,
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (_req, file, callback) => {
    if (!["image/jpeg", "image/png"].includes(file.mimetype)) {
      return callback(new Error("Selector photos must be JPG or PNG."));
    }
    callback(null, true);
  }
});
