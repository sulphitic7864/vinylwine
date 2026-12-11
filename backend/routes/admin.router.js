import { Router } from "express";
import rateLimit from "express-rate-limit";
import * as adminController from "../controllers/admin.controller.js";
import requireAdmin from "../middleware/requireAdmin.js";
import { uploadImage } from "../services/upload.service.js";
import asyncHandler from "../utils/asyncHandler.js";

const router = Router();
const loginLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: "draft-7", legacyHeaders: false });

router.post("/login", loginLimiter, asyncHandler(adminController.login));
router.use(requireAdmin);
router.get("/pages", asyncHandler(adminController.getPages));
router.put("/pages/:slug", asyncHandler(adminController.savePage));
router.delete("/pages/:slug", asyncHandler(adminController.deletePage));
router.get("/gallery", asyncHandler(adminController.getGallery));
router.put("/gallery", asyncHandler(adminController.saveGallery));
router.get("/events", asyncHandler(adminController.getEvents));
router.put("/events/:id?", asyncHandler(adminController.saveEvent));
router.delete("/events/:id", asyncHandler(adminController.deleteEvent));
router.get("/inquiries", asyncHandler(adminController.getInquiries));
router.patch("/inquiries/:id", asyncHandler(adminController.updateInquiry));
router.get("/subscribers", asyncHandler(adminController.getSubscribers));
router.post("/upload", uploadImage.single("image"), adminController.getUploadedImage);

export default router;
