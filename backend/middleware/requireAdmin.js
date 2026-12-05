import jwt from "jsonwebtoken";

export default function requireAdmin(req, res, next) {
  const token = req.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!token || !process.env.JWT_SECRET) return res.status(401).json({ error: "Administrator sign-in required." });
  try {
    req.admin = jwt.verify(token, process.env.JWT_SECRET, { issuer: "vinylwine-admin" });
    next();
  } catch {
    res.status(401).json({ error: "Your session has expired. Please sign in again." });
  }
}
