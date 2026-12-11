import { navigation } from "../siteData.js";

export function parseNavigation(value, fallback) {
  if (typeof value !== "string") return fallback;
  const links = value.split("\n").map((line) => {
    const [label, href] = line.split("|").map((part) => part.trim());
    const safeHref = href && (href.startsWith("/") && !href.startsWith("//") || /^https:\/\//i.test(href));
    return label && safeHref ? [label, href] : null;
  }).filter(Boolean);
  return links.length ? links : fallback;
}

export function getNavigation(value) {
  const links = parseNavigation(value, navigation);
  if (links.some(([, href]) => href.replace(/\/+$/, "") === "/gallery")) return links;
  return [...links.slice(0, 2), ["GALLERY", "/gallery/"], ...links.slice(2)];
}
