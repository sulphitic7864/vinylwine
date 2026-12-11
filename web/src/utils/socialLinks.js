const contactSocialNetworks = [
  { key: "instagramUrl", platform: "instagram", label: "Instagram", domains: ["instagram.com"] },
  { key: "facebookUrl", platform: "facebook", label: "Facebook", domains: ["facebook.com"] },
  { key: "youtubeUrl", platform: "youtube", label: "YouTube", domains: ["youtube.com", "youtu.be"] },
  { key: "tiktokUrl", platform: "tiktok", label: "TikTok", domains: ["tiktok.com"] },
  { key: "threadsUrl", platform: "threads", label: "Threads", domains: ["threads.com", "threads.net"] }
];

export function getContactSocialLinks(content) {
  return contactSocialNetworks.flatMap((network) => {
    const value = typeof content?.[network.key] === "string" ? content[network.key].trim() : "";
    if (!value) return [];
    let url;
    try {
      url = new URL(/^https?:\/\//i.test(value) ? value : `https://${value}`);
    } catch {
      return [];
    }
    const hostname = url.hostname.toLowerCase();
    const validHost = network.domains.some((domain) => hostname === domain || hostname.endsWith(`.${domain}`));
    if (url.protocol !== "https:" || url.username || url.password || url.port || !validHost) return [];
    return [{ ...network, href: url.href }];
  });
}
