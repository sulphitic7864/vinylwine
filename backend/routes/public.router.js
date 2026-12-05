import { Router } from "express";
import rateLimit from "express-rate-limit";
import * as publicController from "../controllers/public.controller.js";
import asyncHandler from "../utils/asyncHandler.js";
import { uploadSelectorPhoto } from "../services/upload.service.js";

const router = Router();
const formLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 30, standardHeaders: "draft-7", legacyHeaders: false });

router.get("/pages/:slug", asyncHandler(publicController.getPage));
router.get("/events", asyncHandler(publicController.getUpcomingEvents));
router.get("/events.ics", asyncHandler(publicController.getCalendarFeed));
router.get("/events/:slug", asyncHandler(publicController.getEvent));
router.post("/inquiries", formLimiter, uploadSelectorPhoto.single("headshot"), asyncHandler(publicController.submitInquiry));
router.post("/subscribe", formLimiter, asyncHandler(publicController.subscribe));

export default router;
