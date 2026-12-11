import { useEffect, useMemo, useRef, useState } from "react";
import { Link, Route, Routes, useLocation, useParams } from "react-router-dom";
import { apiRequest, fallbackEvents } from "./api.js";
import { pages } from "./content.js";

const image = {
  hero: "https://sipspinsavor.com/wp-content/themes/vinyl-theme/images/hero-cheers.webp",
  logo: "/vinyl-logo-gold.webp",
  system: "https://sipspinsavor.com/wp-content/themes/vinyl-theme/images/kenwood-speaker.webp",
  crowd: "https://sipspinsavor.com/wp-content/themes/vinyl-theme/images/gallery-patron.webp",
  wines: "https://sipspinsavor.com/wp-content/themes/vinyl-theme/images/gallery-wines.webp",
  pour: "https://sipspinsavor.com/wp-content/themes/vinyl-theme/images/gallery-pour.webp",
  bubbles: "https://sipspinsavor.com/wp-content/themes/vinyl-theme/images/wine-tour-pour.webp",
  privateEvent: "https://sipspinsavor.com/wp-content/themes/vinyl-theme/images/food-tostada.webp",
  newsletter: "https://sipspinsavor.com/wp-content/uploads/2025/06/Hero-img-1-scaled.jpg"
};
const defaultGallerySections = [
  {
    title: "Wine Tours",
    images: [
      { id: "wine-tours-wines", src: image.wines, alt: "A selection of wines at Vinyl" },
      { id: "wine-tours-bubbles", src: image.bubbles, alt: "A glass of wine poured for a tasting" },
      { id: "wine-tours-pour", src: image.pour, alt: "Wine being poured at the bar" },
      { id: "wine-tours-bottles", src: "https://sipspinsavor.com/wp-content/uploads/2025/03/bar-bouteilles-min-1-scaled.jpg?gallery=1", alt: "Bottles displayed behind the bar" },
      { id: "wine-tours-music", src: "https://sipspinsavor.com/wp-content/uploads/2025/03/DSC00784-scaled-1.jpg?gallery=1", alt: "Wine and music at Vinyl" }
    ]
  },
  {
    title: "Club Atmosphere",
    images: [
      { id: "club-atmosphere-guests", src: image.crowd, alt: "Guests enjoying an evening at Vinyl Wine Bar" },
      { id: "club-atmosphere-speakers", src: image.system, alt: "The listening room's vintage speaker system" },
      { id: "club-atmosphere-food", src: image.privateEvent, alt: "A dish served at Vinyl Wine Bar" },
      { id: "club-atmosphere-interior", src: `${image.newsletter}?gallery=1`, alt: "Inside Vinyl Wine Bar" },
      { id: "club-atmosphere-rooftop", src: "https://sipspinsavor.com/wp-content/uploads/2025/06/vinyl-wine-bar-rooftop-image-3.png?gallery=1", alt: "The Vinyl Wine Bar rooftop" },
      { id: "club-atmosphere-gathering", src: "https://sipspinsavor.com/wp-content/uploads/2025/06/vinyl-wine-bar-rooftop-image-2.png?gallery=1", alt: "A rooftop gathering at Vinyl" },
      { id: "club-atmosphere-detail", src: "https://sipspinsavor.com/wp-content/uploads/2025/06/Body-3-1-1-scaled.jpg?gallery=1", alt: "A detail from the Vinyl Wine Bar space" }
    ]
  }
];
const inquirySubmitClass = "button [min-height:48px] [display:inline-flex] [align-items:center] [justify-content:center] [gap:24px] [padding:0_21px] [border:1px_solid_transparent] [text-decoration:none] [font:500_10px_var(--mono)] [letter-spacing:.12em] [text-transform:uppercase] [cursor:pointer] [transition:background_.2s,_color_.2s,_border-color_.2s] [&_span]:[font-size:15px] [&:disabled]:[opacity:.6] [&:disabled]:[cursor:wait] button-dark [background:var(--ink)] [color:#f5f2ec8c] [&:hover]:[background:#ba7517] [&:hover]:[color:#171512]";
const hours = [
  ["Monday", "CLOSED"], ["Tuesday", "5pm to 9pm"], ["Wednesday", "5pm to 9pm"],
  ["Thursday", "5pm to 9pm"], ["Friday", "4pm to 11pm"], ["Saturday", "2pm to 11pm"], ["Sunday", "1pm to 9pm"]
];
const navigation = [
  ["WINE CLUB", "/wine-club/"], ["WINE TOURS", "/wine-tours"], ["GALLERY", "/gallery/"], ["HOST YOUR EVENT", "/events-and-reservations/"], ["CONTACT US", "/contact-us"]
];
const choiceGroupClass = "choice-group my-4 min-w-0 rounded-sm border border-[#d6d0c4] bg-[#faf8f3] px-4 pb-3 pt-2 [&_legend]:px-2 [&_legend]:font-mono [&_legend]:text-[10px] [&_legend]:uppercase [&_legend]:tracking-[.1em] [&_legend]:text-[#514a3c] [&_label]:my-0 [&_label]:grid [&_label]:grid-cols-[18px_minmax(0,1fr)] [&_label]:items-start [&_label]:gap-3 [&_label]:rounded-sm [&_label]:px-2 [&_label]:py-3 [&_label]:font-normal [&_label]:leading-[1.55] [&_label]:transition-colors [&_label:hover]:bg-[#f0ece3] [&_label>input]:mt-1 [&_label>input]:h-4 [&_label>input]:w-4 [&_label>input]:min-h-4 [&_label>input]:shrink-0 [&_label>input]:p-0 [&_label>input]:accent-[#786038] [&_label>input]:cursor-pointer [&_label>span]:min-w-0 [&_label>span]:text-[11px] [&_label>span]:leading-[1.6]";

function parseNavigation(value, fallback) {
  if (typeof value !== "string") return fallback;
  const links = value.split("\n").map((line) => {
    const [label, href] = line.split("|").map((part) => part.trim());
    const safeHref = href && (href.startsWith("/") && !href.startsWith("//") || /^https:\/\//i.test(href));
    return label && safeHref ? [label, href] : null;
  }).filter(Boolean);
  return links.length ? links : fallback;
}

function getNavigation(value) {
  const links = parseNavigation(value, navigation);
  if (links.some(([, href]) => href.replace(/\/+$/, "") === "/gallery")) return links;
  return [...links.slice(0, 2), ["GALLERY", "/gallery/"], ...links.slice(2)];
}

const contactSocialNetworks = [
  { key: "instagramUrl", platform: "instagram", label: "Instagram", domains: ["instagram.com"] },
  { key: "facebookUrl", platform: "facebook", label: "Facebook", domains: ["facebook.com"] },
  { key: "youtubeUrl", platform: "youtube", label: "YouTube", domains: ["youtube.com", "youtu.be"] },
  { key: "tiktokUrl", platform: "tiktok", label: "TikTok", domains: ["tiktok.com"] },
  { key: "threadsUrl", platform: "threads", label: "Threads", domains: ["threads.com", "threads.net"] }
];

function getContactSocialLinks(content) {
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

function ContactSocialIcon({ platform }) {
  if (platform === "instagram") {
    return <svg aria-hidden="true" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="18" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>;
  }
  if (platform === "facebook") {
    return <svg aria-hidden="true" className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
      <path d="M13.5 21v-8h2.7l.4-3h-3.1V8.1c0-.9.3-1.5 1.6-1.5h1.7V3.9c-.3 0-1.4-.1-2.7-.1-2.7 0-4.5 1.6-4.5 4.5V10H7v3h2.6v8h3.9Z" />
    </svg>;
  }
  if (platform === "youtube") {
    return <svg aria-hidden="true" className="h-5 w-5" viewBox="0 0 24 24">
      <path fill="currentColor" d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31.4 31.4 0 0 0 0 12s0 3.7.5 5.8a3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31.4 31.4 0 0 0 24 12s0-3.7-.5-5.8Z" />
      <path fill="#f5f2ec" d="M9.8 8.5v7l5.7-3.5-5.7-3.5Z" />
    </svg>;
  }
  if (platform === "tiktok") {
    return <svg aria-hidden="true" className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
      <path d="M19.6 6.2a5.5 5.5 0 0 1-3.3-2.7V3h-3.5v12.7a2.1 2.1 0 1 1-2.1-2.1c.4 0 .7.1 1 .3v-3.6a5.6 5.6 0 1 0 4.6 5.5V9.1a8.6 8.6 0 0 0 5.1 1.7V7.4a5.5 5.5 0 0 1-1.8-.5Z" />
    </svg>;
  }
  if (platform === "threads") {
    return <svg aria-hidden="true" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M19 9c-.6-3.2-2.9-5.2-6.8-5.2-4.7 0-7.2 3.1-7.2 8.2 0 5.1 2.4 8.2 7.1 8.2 3.8 0 6-1.8 6-4.9 0-2.6-1.5-4-4.2-4-2.1 0-3.3.9-3.3 2.3 0 1 .8 1.7 1.9 1.7 1.5 0 2.4-1.1 2.4-2.7 0-2-1.1-3.1-2.9-3.1" />
    </svg>;
  }
  return null;
}

function usePage(slug) {
  const [page, setPage] = useState(pages[slug]);
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true; 
    apiRequest(`/public/pages/${slug}`).then((remote) => {
      if (active) {
        setPage({ title: remote.title, metaDescription: remote.metaDescription, content: remote.content });
        setError("");
      }
    }).catch((cause) => { if (active) setError(cause.message); });
    return () => { active = false; };
  }, [slug]);
  return { page, error };
}

function Seo({ title, description }) {
  useEffect(() => {
    if (title) document.title = title;
    if (description) {
      let tag = document.querySelector('meta[name="description"]');
      if (!tag) {
        tag = document.createElement("meta");
        tag.name = "description";
        document.head.appendChild(tag);
      }
      tag.content = description;
      const ensureMeta = (property, value) => {
        let meta = document.querySelector(`meta[property="${property}"]`);
        if (!meta) {
          meta = document.createElement("meta");
          meta.setAttribute("property", property);
          document.head.appendChild(meta);
        }
        meta.content = value;
      };
      ensureMeta("og:title", title || "");
      ensureMeta("og:description", description);
      let canonical = document.querySelector('link[rel="canonical"]');
      if (!canonical) {
        canonical = document.createElement("link");
        canonical.rel = "canonical";
        document.head.appendChild(canonical);
      }
      canonical.href = `${window.location.origin}${window.location.pathname}`;
    }
  }, [title, description]);
  return null;
}

function LocalBusinessData() {
  const data = {
    "@context": "https://schema.org",
    "@type": "WineBar",
    name: "Vinyl Wine Bar & Shop",
    url: "https://sipspinsavor.com/",
    image: image.hero,
    email: "team@sipspinsavor.com",
    address: {
      "@type": "PostalAddress",
      streetAddress: "2350 Saratoga St #166",
      addressLocality: "Alameda",
      addressRegion: "CA",
      postalCode: "94501",
      addressCountry: "US"
    },
    openingHoursSpecification: [
      { "@type": "OpeningHoursSpecification", dayOfWeek: "Tuesday", opens: "17:00", closes: "21:00" },
      { "@type": "OpeningHoursSpecification", dayOfWeek: "Wednesday", opens: "17:00", closes: "21:00" },
      { "@type": "OpeningHoursSpecification", dayOfWeek: "Thursday", opens: "17:00", closes: "21:00" },
      { "@type": "OpeningHoursSpecification", dayOfWeek: "Friday", opens: "16:00", closes: "23:00" },
      { "@type": "OpeningHoursSpecification", dayOfWeek: "Saturday", opens: "14:00", closes: "23:00" },
      { "@type": "OpeningHoursSpecification", dayOfWeek: "Sunday", opens: "13:00", closes: "21:00" }
    ],
    sameAs: ["https://www.instagram.com/vinylwinebar", "https://www.facebook.com/vinylwinebar", "https://www.threads.com/@vinylwinebar"]
  };
  return <script type="application/ld+json">{JSON.stringify(data)}</script>;
}

function Analytics() {
  useEffect(() => {
    const id = import.meta.env.VITE_GA_ID || (import.meta.env.PROD ? "G-MEP4CVKY7J" : "");
    if (!id || document.querySelector("#vinyl-analytics")) return;
    const script = document.createElement("script");
    script.id = "vinyl-analytics";
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
    document.head.appendChild(script);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag() { window.dataLayer.push(arguments); };
    window.gtag("js", new Date());
    window.gtag("config", id);
    return () => script.remove();
  }, []);
  return null;
}

function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(() => window.scrollY > 24);
  const location = useLocation();
  const isOverlayPage = location.pathname === "/" || /^\/(wine-club|wine-tours|gallery|events-and-reservations|contact-us)\/?$/.test(location.pathname);
  const { page } = usePage("home");
  const links = getNavigation(page.content.navigation);
  useEffect(() => {
    const updateScrollState = () => setScrolled(window.scrollY > 24);
    updateScrollState();
    window.addEventListener("scroll", updateScrollState, { passive: true });
    return () => window.removeEventListener("scroll", updateScrollState);
  }, [location.pathname]);

  const linkClass = "text-inherit no-underline font-mono text-[10px] tracking-[.16em] transition-colors hover:!text-[#ef9f27] focus-visible:!text-[#ef9f27] max-[900px]:border-b max-[900px]:border-[#38342e] max-[900px]:py-[18px]";
  return <header className={`${isOverlayPage ? "fixed" : "sticky"} inset-x-0 top-0 z-50 grid h-[90px] grid-cols-[1fr_auto_1fr] items-center px-[5vw] text-[#f5f2eb] transition-[background-color,box-shadow] duration-300 max-[900px]:h-[76px] max-[900px]:grid-cols-[1fr_auto] max-[900px]:px-[6vw] ${isOverlayPage && !scrolled ? "bg-transparent" : "bg-[#14120f] shadow-[0_8px_24px_rgba(0,0,0,0.12)]"}`}>
    <Link className="justify-self-start" to="/" aria-label="Vinyl Wine Bar & Shop home"><img className="block h-[52px] w-[144px] object-contain max-[900px]:h-[46px] max-[900px]:w-[122px]" src={image.logo} alt="Vinyl" /></Link>
    <button className="hidden cursor-pointer border border-[#827a6e] bg-transparent px-[14px] py-3 font-mono text-[10px] font-medium tracking-[.16em] text-inherit max-[900px]:block" type="button" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} onClick={() => setOpen(!open)}>{open ? "CLOSE" : "MENU"}</button>
    <nav className={`absolute inset-x-0 top-full hidden flex-col gap-0 bg-[#14120f] px-[6vw] pb-5 pt-[9px] min-[901px]:left-1/2 min-[901px]:right-auto min-[901px]:top-1/2 min-[901px]:w-max min-[901px]:-translate-x-1/2 min-[901px]:-translate-y-1/2 min-[901px]:flex-row min-[901px]:items-center min-[901px]:gap-[clamp(18px,3.2vw,52px)] min-[901px]:bg-transparent min-[901px]:p-0 ${open ? "max-[900px]:flex" : "max-[900px]:hidden"} min-[901px]:flex [&_a:hover]:[color:#ef9f27] [&_a:focus-visible]:[color:#ef9f27]`} aria-label="Main navigation">
      {links.map(([label, href]) => href.startsWith("https://") ? <a className={linkClass} key={href} href={href} target="_blank" rel="noreferrer" onClick={() => setOpen(false)}>{label}</a> : <Link className={linkClass} key={href} to={href} onClick={() => setOpen(false)}>{label}</Link>)}
      <Link className="mt-[13px] border border-[#827a6e] px-[15px] py-[15px] text-center font-mono text-[10px] tracking-[.16em] text-inherit no-underline transition-colors hover:border-[#ef9f27] hover:!text-[#ef9f27] focus-visible:border-[#ef9f27] focus-visible:!text-[#ef9f27] max-[900px]:border-b max-[900px]:border-[#38342e] max-[900px]:hover:border-[#ef9f27] max-[900px]:focus-visible:border-[#ef9f27] max-[900px]:py-[18px] min-[901px]:hidden" to="/#events" onClick={() => setOpen(false)}>WHAT'S ON</Link>
    </nav>
    <Link className="col-start-3 justify-self-end border border-[#827a6e] px-[21px] py-[15px] font-mono text-[10px] font-medium tracking-[.16em] text-inherit no-underline transition-colors hover:border-[#ef9f27] hover:!text-[#ef9f27] focus-visible:border-[#ef9f27] focus-visible:!text-[#ef9f27] max-[900px]:hidden" to="/#events">WHAT'S ON</Link>
  </header>;
}

function Footer() {
  const { page } = usePage("home");
  const primaryLinks = getNavigation(page.content.navigation)
    .filter(([, href]) => !["/events-and-reservations", "/contact-us"].includes(href.replace(/\/$/, "")))
    .map(([label, href]) => {
      const path = href.replace(/\/$/, "");
      const title = path === "/wine-club" ? "Wine Club" : path === "/wine-tours" ? "Wine Tours" : path === "/gallery" ? "Gallery" : label;
      return [title, href];
    });
  const footerLinks = parseNavigation(page.content.footerNavigation, [["Selector Registration", "/selector-registration/"]])
    .filter(([, href]) => !primaryLinks.some(([, primaryHref]) => primaryHref === href));
  const links = [...primaryLinks, ...footerLinks];
  const footerLinkClass = "transition-colors hover:!text-[#ef9f27] focus-visible:!text-[#ef9f27]";
  return <footer className={"site-footer [&_a]:[transition:color_.2s] [padding:58px_8vw_39px] [display:grid] [grid-template-columns:1.6fr_1fr_1fr] [gap:50px] [background:#171512] [color:#e6e0d5] [&_p]:[color:#b6afa4] [&_p]:[font-size:12px] [&_p]:[line-height:1.9] [&.tagline]:[color:#d1af6e] [&_h2]:[margin:5px_0_20px] [&_h2]:[color:#a69b88] [&_h2]:[font:9px_var(--mono)] [&_h2]:[letter-spacing:.17em] [&_h2]:[text-transform:uppercase] [&>_div:not(.footer-brand):not(.footer-bottom)_a]:[display:block] [&>_div:not(.footer-brand):not(.footer-bottom)_a]:[width:fit-content] [&>_div:not(.footer-brand):not(.footer-bottom)_a]:[margin:30px_0] [&>_div:not(.footer-brand):not(.footer-bottom)_a]:[color:#e6e0d5] [&>_div:not(.footer-brand):not(.footer-bottom)_a]:[font-size:12px] [&>_div:not(.footer-brand):not(.footer-bottom)_a]:[text-decoration:none] max-[900px]:[padding-right:7vw] max-[900px]:[padding-left:7vw] max-[900px]:[gap:28px] max-[640px]:[grid-template-columns:1fr_1fr] max-[640px]:[gap:30px_18px] max-[640px]:[padding:47px_7vw_18px] max-[640px]:[&>_div:not(.footer-brand):not(.footer-bottom)_a]:[margin:11px_0]"}>
    <div className={"footer-brand [&_img]:[width:130px] [&_img]:[height:48px] [&_img]:[object-fit:contain] max-[640px]:[grid-column:1/-1]"}>
      <Link to="/" aria-label="Vinyl home"><img src={image.logo} alt="Vinyl Wine Bar & Shop" /></Link>
      <p className={"tagline [display:inline-block] [margin-top:8px] [color:#8b6d38] [font:italic_20px_var(--serif)]"}>Sip. Spin. Savor.</p>
      <p>2350 Saratoga St #166<br />Alameda, CA 94501<br />Plenty of FREE Street Parking</p>
    </div>
    <div><h2>Navigate</h2><Link className={footerLinkClass} to="/#events">Upcoming Events</Link><Link className={footerLinkClass} to="/#private">Private Events</Link>{links.map(([label, href]) => href.startsWith("https://") ? <a className={footerLinkClass} key={href} href={href} target="_blank" rel="noreferrer">{label}</a> : <Link className={footerLinkClass} key={href} to={href}>{label}</Link>)}</div>
    <div><h2>Follow</h2><a className={footerLinkClass} href="https://www.instagram.com/vinylwinebar" target="_blank" rel="noreferrer">Instagram</a><a className={footerLinkClass} href="https://www.facebook.com/vinylwinebar" target="_blank" rel="noreferrer">Facebook</a><a className={footerLinkClass} href="https://www.threads.com/@vinylwinebar" target="_blank" rel="noreferrer">Threads</a></div>
    <div className={"footer-bottom [grid-column:1/-1] [display:flex] [justify-content:space-between] [padding-top:21px] [border-top:1px_solid_#38342e] [color:#9c9589] [font:9px_var(--mono)] [&_a]:[color:inherit] [&_a]:[text-decoration:none] max-[640px]:[gap:15px] max-[640px]:[align-items:flex-start] max-[640px]:[flex-direction:column]"}><span>© {new Date().getFullYear()} Vinyl Wine Bar &amp; Shop · Alameda, CA</span><span>Designed by <a className={footerLinkClass} href="http://wellington-studio.com" target="_blank" rel="noreferrer">Wellington Studio</a></span></div>
  </footer>;
}

function Layout({ children }) {
  return <><Header />{children}<Footer /></>;
}

function useEvents() {
  const [events, setEvents] = useState(fallbackEvents);
  const [error, setError] = useState("");
  useEffect(() => {
    apiRequest("/public/events").then(setEvents).catch((cause) => setError(cause.message));
  }, []);
  return { events, error };
}

function venueDateKey(value, includeMonth = false) {
  const parts = Object.fromEntries(new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Los_Angeles",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).formatToParts(new Date(value)).map((part) => [part.type, part.value]));
  return includeMonth ? `${parts.year}-${parts.month}` : `${parts.year}-${parts.month}-${parts.day}`;
}

function venueDateTime(value, options) {
  return new Date(value).toLocaleString("en-US", { timeZone: "America/Los_Angeles", ...options });
}

function EventList() {
  const { events, error } = useEvents();
  return <section className={"events-section [&_h2]:[margin:0_0_23px] [&_h2]:[font:400_clamp(37px,_4.7vw,_62px)/1.14_var(--serif)] [padding:100px_8vw_76px] [&_h2]:[margin-bottom:35px] [&_h2_em]:[font-weight:400] max-[640px]:[padding:65px_7vw_54px]"} id="events">
    <div className={"section-kicker [font:400_10px_var(--mono)] [letter-spacing:.19em] [text-transform:uppercase] [margin-bottom:20px] [color:#887b64] [font-size:9px] before:[content:''] before:[display:inline-block] before:[width:36px] before:[height:1px] before:[margin-right:20px] before:[vertical-align:middle] before:[background:#887b64]"}>WHAT'S ON</div>
    <h2>Upcoming <em>Events</em></h2>
    <p className={"member-note [width:fit-content] [margin:0_0_28px] [padding:12px_17px] [border:1px_solid_#cfaa5e] [border-radius:30px] [color:#71592d] [font:9px_var(--mono)] [letter-spacing:.12em] [transition:background-color_.2s,_border-color_.2s] [&:hover]:[border-color:#ff9815] [&:hover]:[background:#fffaf0]"}>RESERVATIONS FOR WINE CLUB MEMBERS ONLY</p>
    {error && <p className={"inline-notice [color:#70685e] [font-size:14px] [padding:12px] [background:#ece5d7]"} role="status">Showing the latest published events. {error}</p>}
    {events.length ? <ul className={"event-list [margin:0] [padding:0] [list-style:none] [border-top:1px_solid_#d8d2c7] [&_li]:[border-bottom:1px_solid_#d8d2c7]"}>{events.map((event) => {
      return <li key={event.slug}>
        <Link className={"event-row [min-height:112px] [display:grid] [grid-template-columns:105px_1fr_auto_30px] [align-items:center] [gap:24px] [text-decoration:none] [&:hover_.event-name_strong]:[color:#8f6e34] max-[640px]:[min-height:112px] max-[640px]:[grid-template-columns:60px_1fr_20px] max-[640px]:[gap:12px]"} to={`/event/${event.slug}/`}>
          <span className={"event-date [&_strong]:[display:block] [&_small]:[display:block] [&_strong]:[font:600_18px_var(--mono)] [&_small]:[margin-top:9px] [&_small]:[color:#766f65] [&_small]:[font:9px_var(--mono)] [&_small]:[letter-spacing:.12em] max-[640px]:[&_strong]:[font-size:15px] max-[640px]:[&_small]:[font-size:8px] max-[640px]:[&_small]:[letter-spacing:.04em]"}><strong>{venueDateTime(event.startAt, { day: "2-digit" })}</strong><small>{venueDateTime(event.startAt, { month: "short", weekday: "short" }).replace(",", " ·").toUpperCase()}</small></span>
          <span className={"event-name [&_strong]:[display:block] [&_small]:[display:block] [&_small]:[margin-top:9px] [&_small]:[color:#766f65] [&_small]:[font:9px_var(--mono)] [&_small]:[letter-spacing:.12em] [&_strong]:[font:400_24px_var(--serif)] [&_strong]:[transition:color_.2s] max-[640px]:[&_strong]:[font-size:18px]"}><strong>{event.title}</strong><small>{venueDateTime(event.startAt, { hour: "numeric", minute: "2-digit" })}{event.endAt ? ` to ${venueDateTime(event.endAt, { hour: "numeric", minute: "2-digit" })}` : ""}</small></span>
          <span className={"event-category [padding:10px_13px] [border-radius:20px] [background:#e7eced] [color:#4a6871] [font:9px_var(--mono)] [letter-spacing:.1em] max-[640px]:[display:none]"}>{event.category}</span><span className={"event-arrow [color:#7d7568] [font-size:19px]"} aria-hidden="true">→</span>
        </Link>
      </li>;
    })}</ul> : <p className={"empty-events [color:#70685e] [font-size:14px]"}>New dates are on the way. Follow us for the next listening session.</p>}
    <div className={"events-foot [display:flex] [justify-content:space-between] [align-items:center] [margin-top:25px] [color:#766f65] [font:10px_var(--mono)] [&_a]:[text-decoration:none] [&_a]:[color:#25211a] max-[640px]:[gap:15px] max-[640px]:[font-size:8px]"}><span>Showing upcoming events</span><Link to="/events/">View full calendar ↗</Link></div>
  </section>;
}

function Newsletter() {
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setBusy(true);
    setStatus("");
    try {
      const result = await apiRequest("/public/subscribe", { method: "POST", body: JSON.stringify({ name: data.get("name"), email: data.get("email"), consent: data.get("consent") === "on" }) });
      setStatus(result.message);
      form.reset();
    } catch (error) {
      setStatus(error.message);
    } finally { setBusy(false); }
  }
  return <section className={"newsletter [position:relative] [isolation:isolate] [overflow:hidden] [padding:86px_22px] [background:#0d0a05] [text-align:center] [color:#f5f2ec] [&_h2]:[margin:0_0_16px] [&_h2]:[font:400_clamp(37px,_3.65vw,_52px)/1.14_var(--serif)] [&_h2_em]:[font-weight:400] [&_h2_em]:[color:#ef9f27] max-[640px]:[padding:64px_7vw]"}>
    <img className="pointer-events-none absolute inset-0 z-0 h-full w-full object-cover" src={image.newsletter} alt="" aria-hidden="true" loading="lazy" />
    <div className="stay-overlay pointer-events-none absolute inset-0 z-0 bg-[rgba(13,10,5,.9)]" aria-hidden="true" />
    <div className="newsletter-inner relative z-[1] mx-auto w-full max-w-[640px]">
      <h2>Stay In <em>Touch</em></h2>
      <p className="mx-auto max-w-[470px] text-[14px] leading-[1.85] text-[rgba(245,242,236,.62)]">First pours, new arrivals, and upcoming listening sessions, straight to your inbox.</p>
      <form onSubmit={submit} className={"newsletter-form [width:min(440px,_100%)] [min-height:420px] [margin:36px_auto_0] [padding:58px_48px_60px] [display:grid] [grid-template-columns:1fr] [gap:16px] [background:#1f1f1f] [text-align:left] max-[640px]:[padding:44px_26px_46px] max-[640px]:[width:100%]"}>
        <div className="mb-2 text-[#dda036] [font:400_14px_var(--mono)] tracking-[.25em]">STAY IN TOUCH</div>
        <label><span className="sr-only">Name</span><input className="h-[47px] w-full border border-[rgba(245,242,236,.75)] bg-transparent px-[18px] text-[12px] tracking-[.08em] text-[#f5f2ec] outline-[#dda036] placeholder:text-[rgba(245,242,236,.9)] [font-family:var(--mono)]" name="name" autoComplete="name" placeholder="Name" maxLength="160" /></label>
        <label><span className="sr-only">Email</span><input className="h-[47px] w-full border border-[rgba(245,242,236,.75)] bg-transparent px-[18px] text-[12px] tracking-[.08em] text-[#f5f2ec] outline-[#dda036] placeholder:text-[rgba(245,242,236,.9)] [font-family:var(--mono)]" name="email" type="email" autoComplete="email" placeholder="Email" required maxLength="254" /></label>
        <label className={"consent [display:flex] [align-items:flex-start] [gap:9px] [color:rgba(245,242,236,.62)] [font-size:11px] [line-height:1.6] [&_input]:[margin-top:2px] [&_input]:[accent-color:#dda036] [&_a]:[color:#f5f2ec]"}><input name="consent" type="checkbox" required /><span>I agree to receive marketing emails. <Link to="/privacy-policy/">Privacy policy</Link></span></label>
        <button className="h-[54px] w-full border border-[#dda036] bg-transparent [font:500_11px_var(--mono)] uppercase tracking-[.13em] text-[#dda036] transition-colors hover:bg-[#dda036] hover:text-[#171512] disabled:cursor-wait disabled:opacity-60" disabled={busy}>{busy ? "Sending…" : "SUBMIT"}</button>
        {status && <p className={"form-status [grid-column:1/-1] [margin:0] [color:#f5f2ec] [font-size:13px] [line-height:1.5]"} role="status">{status}</p>}
      </form>
    </div>
  </section>;
}

function InquiryForm({ type = "contact" }) {
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const [messageLength, setMessageLength] = useState(0);
  const isContact = type === "contact";
  const isEvent = type === "private-event";
  const isReservation = type === "reservation";
  const isClub = type === "wine-club";
  const isTour = type === "wine-tour";
  const isSelector = type === "selector";
  const hasNames = isEvent || isReservation || isClub || isTour || isSelector;
  const heading = isEvent || isClub || isTour ? "Your Details" : isReservation ? "Request a Table" : isSelector ? "Your Selector Application" : "Send a Message";
  async function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    if (isTour && String(data.get("phone") || "").trim()) {
      setStatus("Please leave the Phone validation field blank.");
      return;
    }
    const email = String(data.get("email") || "").trim();
    if (!isContact && !isEvent && !isReservation && !isClub && !isTour && !isSelector && email.toLowerCase() !== String(data.get("confirmEmail")).trim().toLowerCase()) {
      setStatus("The email addresses do not match.");
      return;
    }
    const name = isSelector
      ? `${data.get("artistName")} (${data.get("legalFirstName")} ${data.get("legalLastName")})`
      : hasNames || isContact
      ? `${data.get("firstName")} ${data.get("lastName")}`.trim()
      : String(data.get("name") || "").trim();
    let message = String(data.get("message") || "").trim();
    let details = {};
    if (isEvent) details = { eventDate: data.get("eventDate"), guestCount: data.get("guestCount"), eventType: data.get("eventType") };
    if (isReservation) {
      message ||= "Wine Club table reservation request";
      details = { requestedDate: data.get("eventDate"), guestCount: data.get("guestCount"), wineClubMember: data.get("wineClubMember") };
    }
    if (isClub) {
      message ||= `Wine Club membership request: ${data.get("membershipTier")}`;
      details = { membershipTier: data.get("membershipTier"), bubblesDrop: data.get("bubblesDrop"), tourInterest: data.getAll("tourInterest") };
    }
    if (isTour) {
      const tourInterests = data.getAll("tourInterest").map((value) => String(value));
      message ||= `Wine tour information request${tourInterests.length ? `: ${tourInterests.join(", ")}` : ""}`;
      details = { wineClubMember: data.get("wineClubMember"), tourInterest: tourInterests };
    }
    if (isSelector) {
      message = String(data.get("setDescription") || "").trim();
      details = {
        selectorName: data.get("artistName"),
        legalName: `${data.get("legalFirstName")} ${data.get("legalLastName")}`.trim(),
        style: data.get("style"),
        equipment: data.getAll("equipment"),
        equipmentNotes: data.get("equipmentNotes"),
        nights: data.getAll("nights"),
        residency: data.get("residency"),
        instagram: data.get("instagram"),
        tiktok: data.get("tiktok"),
        website: data.get("website"),
        affiliations: data.get("affiliations"),
        otherNotes: data.get("otherNotes"),
        recordingConsent: data.get("recordingConsent") === "on",
        hourlyRate: data.get("hourlyRate"),
        paymentPreference: data.get("paymentPreference"),
        zelleId: data.get("zelleId")
      };
    }
    const payload = { type, name, email, phone: data.get("phone"), message, details };
    setBusy(true);
    setStatus("");
    try {
      let body = JSON.stringify(payload);
      if (isSelector) {
        const multipart = new FormData();
        multipart.append("payload", JSON.stringify(payload));
        const photo = data.get("headshot");
        if (photo instanceof File && photo.size > 0) multipart.append("headshot", photo);
        body = multipart;
      }
      const result = await apiRequest("/public/inquiries", {
        method: "POST",
        body
      });
      setStatus(result.message);
      form.reset();
      if (isContact) setMessageLength(0);
    } catch (error) {
      setStatus(error.message);
    } finally { setBusy(false); }
  }
  return <form className={"inquiry-form [&_label]:[display:grid] [&_label]:[gap:8px] [&_label]:[color:#48443c] [&_label]:[font-size:11px] [&_input]:[width:100%] [&_input]:[min-height:47px] [&_input]:[padding:12px] [&_input]:[border:1px_solid_#d4cdc0] [&_input]:[border-radius:0] [&_input]:[background:#faf8f3] [&_input]:[color:#211f1a] [&_select]:[width:100%] [&_select]:[min-height:47px] [&_select]:[padding:12px] [&_select]:[border:1px_solid_#d4cdc0] [&_select]:[border-radius:0] [&_select]:[background:#faf8f3] [&_select]:[color:#211f1a] [&_textarea]:[width:100%] [&_textarea]:[min-height:47px] [&_textarea]:[padding:12px] [&_textarea]:[border:1px_solid_#d4cdc0] [&_textarea]:[border-radius:0] [&_textarea]:[background:#faf8f3] [&_textarea]:[color:#211f1a] [&_textarea]:[resize:vertical] [display:grid] [gap:18px] [&_h3]:[margin:0_0_3px] [&_h3]:[font:400_25px_var(--serif)] [&_label_b]:[color:#92866f] [&_label_b]:[font-size:9px] [&_label_b]:[font-weight:400] [&_button]:[justify-self:start]"} onSubmit={submit}>
    <>
      <h3>{heading}</h3>
      {isContact ? <fieldset className="min-w-0 border border-[#a3a3a3] px-[2px] pb-[2px]">
        <legend id="contact-name-label" className="px-[2px] [font-family:var(--club-mono)] text-[9px] font-light uppercase tracking-[.07em] text-[#48443c]">Name <b className="text-[#92866f] font-normal">(Required)</b></legend>
        <div className="grid gap-2 pt-4">
          <label className="contact-subfield">First<input name="firstName" required autoComplete="given-name" maxLength="80" aria-label="First Name" /></label>
          <label className="contact-subfield">Last<input name="lastName" required autoComplete="family-name" maxLength="80" aria-label="Last Name" /></label>
        </div>
      </fieldset> : hasNames ? <>
      <div className={"field-pair [display:grid] [grid-template-columns:1fr_1fr] [gap:16px] max-[640px]:[grid-template-columns:1fr] max-[640px]:[gap:18px]"}>
        <label><span>First Name <b>(Required)</b></span><input name="firstName" required autoComplete="given-name" maxLength="80" placeholder="First" /></label>
        <label><span>Last Name <b>(Required)</b></span><input name="lastName" required autoComplete="family-name" maxLength="80" placeholder="Last" /></label>
      </div>
      </> : <label>Name <b>(Required)</b><input name="name" required autoComplete="name" maxLength="160" /></label>}
    </>
    {isContact ? <fieldset className="min-w-0 border border-[#a3a3a3] px-[2px] pb-[2px]">
      <legend className="px-[2px] [font-family:var(--club-mono)] text-[9px] font-light uppercase tracking-[.07em] text-[#48443c]">Contact</legend>
      <div className="grid gap-[18px] pt-4">
        <div role="group" aria-labelledby="contact-email-label" className="grid gap-2">
          <span id="contact-email-label" className="[font-family:var(--club-mono)] text-[9px] font-light uppercase tracking-[.07em] text-[#48443c]">Email <b className="text-[#92866f] font-normal">(Required)</b></span>
          <input className="[font-family:var(--club-mono)] text-[9px] font-light" name="email" type="email" required autoComplete="email" maxLength="254" placeholder="Enter Email" aria-label="Email" />
        </div>
        <label>Phone<input name="phone" type="tel" autoComplete="tel" maxLength="50" placeholder="(999) 999-9999" /></label>
      </div>
    </fieldset> : <label><span>Email <b>(Required)</b></span><input name="email" type="email" required autoComplete="email" maxLength="254" /></label>}
    {isTour && <label><span>Phone</span><input name="phone" type="text" autoComplete="new-password" maxLength="50" /><small id="wine-tour-phone-note" className="[font-family:var(--club-sans)] text-[11px] italic normal-case tracking-normal text-[#92866f]">This field is for validation purposes and should be left unchanged.</small></label>}
    {!hasNames && !isContact && <label>Confirm Email<input name="confirmEmail" type="email" required /></label>}
    {!isTour && !isContact && <label>Phone<input name="phone" type="tel" autoComplete="tel" maxLength="50" placeholder="(510) 000-0000" /></label>}
    {isEvent && <>
      <div className={"field-pair [display:grid] [grid-template-columns:1fr_1fr] [gap:16px] items-start max-[640px]:[grid-template-columns:1fr] max-[640px]:[gap:18px]"}>
        <label>Event Date<input name="eventDate" type="text" inputMode="numeric" placeholder="mm/dd/yyyy" /><small aria-hidden="true" className="text-[9px] leading-[14px] text-[#aaa69d]">*</small></label>
        <label>Estimated Guest Count<input name="guestCount" type="number" min="1" max="500" /></label>
      </div>
      <label>Type of Event<select name="eventType" defaultValue=""><option value="">Select event type</option><option>Winemaker Dinner</option><option>Corporate Event</option><option>Birthday / Celebration</option><option>Wedding / Rehearsal</option><option>Brand Activation</option><option>Other</option></select></label>
    </>}
    {isReservation && <>
      <div className={"field-pair [display:grid] [grid-template-columns:1fr_1fr] [gap:16px] max-[640px]:[grid-template-columns:1fr] max-[640px]:[gap:18px]"}><label>Requested Date<input name="eventDate" type="date" required /></label><label>Party Size<input name="guestCount" type="number" min="1" max="20" required /></label></div>
      <label>Are you a Wine Club member?<select name="wineClubMember" required defaultValue=""><option value="">Choose one</option><option value="yes">Yes</option><option value="no">No</option></select></label>
      <label>Anything we should know?<textarea name="message" rows="3" maxLength="1000" /></label>
    </>}
    {isClub && <>
      <label>Membership Tier <b>(Required)</b><select name="membershipTier" required defaultValue=""><option value="">Select a tier</option><option value="The Novice — $69/month">The Novice — $69/month</option><option value="The Nostalgist — $149/month">The Nostalgist — $149/month</option></select></label>
      <label>Bubbles Drop Add-On <select name="bubblesDrop" defaultValue=""><option value="">Add Bubbles Drop?</option><option value="Yes — Add Bubbles Drop ($63/month)">Yes — Add Bubbles Drop ($63/month)</option><option value="No thanks">No thanks</option></select></label>
      <fieldset className={choiceGroupClass}><legend>Wine Tour Interest</legend>{["France — September 1–8, 2026 (Spots Available)", "Lombardy & Piedmont, Italy — 2027", "Spain & Portugal — 2027", "Burgundy & Rhône — 2027"].map((tour) => <label key={tour}><input type="checkbox" name="tourInterest" value={tour} /><span>{tour}</span></label>)}</fieldset>
      <label>Anything you'd like us to know?<textarea name="message" rows="3" maxLength="1000" /></label>
    </>}
    {isTour && <>
      <fieldset className={choiceGroupClass}>
        <legend>Are you a wine club member?</legend>
        <label><input type="radio" name="wineClubMember" value="Yes" /><span>Yes</span></label>
        <label><input type="radio" name="wineClubMember" value="No" /><span>No</span></label>
      </fieldset>
      <fieldset className={choiceGroupClass}>
        <legend>Wine Tour Interest</legend>
        {["France — September 1–8, 2026 (Spots Available)", "Burgundy & Rhône — April 12-19, 2027", "Loire, Cognac & Bordeaux — September 1 - 7, 2027", "Lombardy & Piedmont, Italy — 2027"].map((tour) => <label key={tour}><input type="checkbox" name="tourInterest" value={tour} /><span>{tour}</span></label>)}
        <p className="m-0 px-2 pt-2 text-[10px] italic leading-[1.6] text-[#70695e]">Let us know which trips you're interested in — we'll reach out with details.</p>
      </fieldset>
    </>}
    {isSelector && <>
      <section className={"form-section [padding:20px_0] [border-top:1px_solid_#d5cec0] [&_h4]:[margin:0_0_14px] [&_h4]:[color:#62553b] [&_h4]:[font:10px_var(--mono)] [&_h4]:[letter-spacing:.12em] [&_small]:[color:#70695e] [&_small]:[font-size:10px] [&_small]:[line-height:1.6] [&.fine-print]:[color:#70695e] [&.fine-print]:[font-size:10px] [&.fine-print]:[line-height:1.6] [&_a]:[color:#69542f] [&_a]:[font-size:11px]"}><h4>01 — Your Identity</h4>
        <label>Selector / DJ Name <b>(Required)</b><input name="artistName" required maxLength="120" /></label>
        <div className={"field-pair [display:grid] [grid-template-columns:1fr_1fr] [gap:16px] max-[640px]:[grid-template-columns:1fr] max-[640px]:[gap:18px]"}><label>Legal First Name <b>(Required)</b><input name="legalFirstName" required autoComplete="given-name" maxLength="80" /></label><label>Legal Last Name <b>(Required)</b><input name="legalLastName" required autoComplete="family-name" maxLength="80" /></label></div>
      </section>
      <section className={"form-section [padding:20px_0] [border-top:1px_solid_#d5cec0] [&_h4]:[margin:0_0_14px] [&_h4]:[color:#62553b] [&_h4]:[font:10px_var(--mono)] [&_h4]:[letter-spacing:.12em] [&_small]:[color:#70695e] [&_small]:[font-size:10px] [&_small]:[line-height:1.6] [&.fine-print]:[color:#70695e] [&.fine-print]:[font-size:10px] [&.fine-print]:[line-height:1.6] [&_a]:[color:#69542f] [&_a]:[font-size:11px]"}><h4>02 — Your Sound</h4>
        <label>Describe your selector style <b>(Required)</b><textarea name="style" required rows="3" maxLength="1000" /></label>
        <label>Describe the set or evening you'd bring to Vinyl <b>(Required)</b><textarea name="setDescription" required rows="4" maxLength="2000" /></label>
      </section>
      <section className={"form-section [padding:20px_0] [border-top:1px_solid_#d5cec0] [&_h4]:[margin:0_0_14px] [&_h4]:[color:#62553b] [&_h4]:[font:10px_var(--mono)] [&_h4]:[letter-spacing:.12em] [&_small]:[color:#70695e] [&_small]:[font-size:10px] [&_small]:[line-height:1.6] [&.fine-print]:[color:#70695e] [&.fine-print]:[font-size:10px] [&.fine-print]:[line-height:1.6] [&_a]:[color:#69542f] [&_a]:[font-size:11px]"}><h4>03 — Photo / Headshot</h4>
        <label>Headshot or press photo<input name="headshot" type="file" accept="image/jpeg,image/png" /><small>JPG or PNG · 2 MB max · Used for event promotion only.</small></label>
      </section>
      <section className={"form-section [padding:20px_0] [border-top:1px_solid_#d5cec0] [&_h4]:[margin:0_0_14px] [&_h4]:[color:#62553b] [&_h4]:[font:10px_var(--mono)] [&_h4]:[letter-spacing:.12em] [&_small]:[color:#70695e] [&_small]:[font-size:10px] [&_small]:[line-height:1.6] [&.fine-print]:[color:#70695e] [&.fine-print]:[font-size:10px] [&.fine-print]:[line-height:1.6] [&_a]:[color:#69542f] [&_a]:[font-size:11px]"}><h4>04 — Equipment Needs</h4>
        <fieldset className={choiceGroupClass}>
          <label><input type="checkbox" name="equipment" value="House Technics SL-1200 turntables" /><span>I'll use the house Technics SL-1200 turntables — vinyl only, 45s and 33s welcome.</span></label>
          <label><input type="checkbox" name="equipment" value="House mixer" /><span>I'll use the house mixer.</span></label>
          <label><input type="checkbox" name="equipment" value="Bringing own mixer" /><span>I'm bringing my own mixer — include make and model in notes.</span></label>
        </fieldset>
        <p className={"fine-print [font-size:10px]"}>If you use the house mixer, reconnect it exactly as found. Bring your own needles; replace the house needles before leaving. The setup you arrived to is the setup you leave behind.</p>
        <label>Other Equipment Notes<textarea name="equipmentNotes" rows="2" maxLength="500" /></label>
      </section>
      <section className={"form-section [padding:20px_0] [border-top:1px_solid_#d5cec0] [&_h4]:[margin:0_0_14px] [&_h4]:[color:#62553b] [&_h4]:[font:10px_var(--mono)] [&_h4]:[letter-spacing:.12em] [&_small]:[color:#70695e] [&_small]:[font-size:10px] [&_small]:[line-height:1.6] [&.fine-print]:[color:#70695e] [&.fine-print]:[font-size:10px] [&.fine-print]:[line-height:1.6] [&_a]:[color:#69542f] [&_a]:[font-size:11px]"}><h4>05 — Nights You're Interested In</h4>
        <p className={"fine-print [font-size:10px]"}>These are uptempo nights. We do not program hard rock, house, techno, country, or Christian and religious music.</p>
        <fieldset className={choiceGroupClass}>
          <label><input type="checkbox" name="nights" value="Fridays — uptempo soul, hip-hop, R&B, funk, reggae, disco" /><span>Fridays — Uptempo · Soul, Hip-Hop, R&amp;B, Funk, Reggae, Disco.</span></label>
          <label><input type="checkbox" name="nights" value="Saturdays — uptempo soul, hip-hop, R&B, funk, reggae, disco" /><span>Saturdays — Uptempo · Same vibe as Friday.</span></label>
          <label><input type="checkbox" name="nights" value="Sunday afternoons — jazz, soul, neo-soul, Brazilian" /><span>Sunday Afternoons — Uptempo with ease · Jazz, Soul, Neo-Soul, Brazilian.</span></label>
        </fieldset>
      </section>
      <section className={"form-section [padding:20px_0] [border-top:1px_solid_#d5cec0] [&_h4]:[margin:0_0_14px] [&_h4]:[color:#62553b] [&_h4]:[font:10px_var(--mono)] [&_h4]:[letter-spacing:.12em] [&_small]:[color:#70695e] [&_small]:[font-size:10px] [&_small]:[line-height:1.6] [&.fine-print]:[color:#70695e] [&.fine-print]:[font-size:10px] [&.fine-print]:[line-height:1.6] [&_a]:[color:#69542f] [&_a]:[font-size:11px]"}><h4>06 — Residency Interest</h4><label>Would you be interested in a residency?<select name="residency" required defaultValue=""><option value="">Choose one</option><option>Yes — I'm interested in a residency</option><option>No — one-time or occasional booking</option></select></label></section>
      <section className={"form-section [padding:20px_0] [border-top:1px_solid_#d5cec0] [&_h4]:[margin:0_0_14px] [&_h4]:[color:#62553b] [&_h4]:[font:10px_var(--mono)] [&_h4]:[letter-spacing:.12em] [&_small]:[color:#70695e] [&_small]:[font-size:10px] [&_small]:[line-height:1.6] [&.fine-print]:[color:#70695e] [&.fine-print]:[font-size:10px] [&.fine-print]:[line-height:1.6] [&_a]:[color:#69542f] [&_a]:[font-size:11px]"}><h4>07 — Links &amp; Affiliations</h4>
        <div className={"field-pair [display:grid] [grid-template-columns:1fr_1fr] [gap:16px] max-[640px]:[grid-template-columns:1fr] max-[640px]:[gap:18px]"}><label>Instagram<input name="instagram" type="url" placeholder="https://" /></label><label>TikTok<input name="tiktok" type="url" placeholder="https://" /></label></div>
        <label>Website / SoundCloud / Mixcloud<input name="website" type="url" placeholder="https://" /></label>
        <label>Crews, Collectives, Labels<input name="affiliations" maxLength="300" /></label>
        <label>Anything Else<textarea name="otherNotes" rows="3" maxLength="1000" /></label>
      </section>
      <section className={"form-section [padding:20px_0] [border-top:1px_solid_#d5cec0] [&_h4]:[margin:0_0_14px] [&_h4]:[color:#62553b] [&_h4]:[font:10px_var(--mono)] [&_h4]:[letter-spacing:.12em] [&_small]:[color:#70695e] [&_small]:[font-size:10px] [&_small]:[line-height:1.6] [&.fine-print]:[color:#70695e] [&.fine-print]:[font-size:10px] [&.fine-print]:[line-height:1.6] [&_a]:[color:#69542f] [&_a]:[font-size:11px]"}><h4>08 — Recording Consent</h4>
        <p className={"fine-print [font-size:10px]"}>Your set may be recorded for audio and video and used for promotion. Request removal any time at <a href="mailto:hello@vinylwinebar.com">hello@vinylwinebar.com</a>.</p>
        <label className={"check-label [&_input]:[width:auto] [&_input]:[min-height:0] [&_input]:[margin:3px_0_0] [&_input]:[accent-color:#786038] [display:flex] [align-items:flex-start] [gap:9px]"}><input name="recordingConsent" type="checkbox" required /> I understand and consent to the recording policy.</label>
      </section>
      <section className={"form-section [padding:20px_0] [border-top:1px_solid_#d5cec0] [&_h4]:[margin:0_0_14px] [&_h4]:[color:#62553b] [&_h4]:[font:10px_var(--mono)] [&_h4]:[letter-spacing:.12em] [&_small]:[color:#70695e] [&_small]:[font-size:10px] [&_small]:[line-height:1.6] [&.fine-print]:[color:#70695e] [&.fine-print]:[font-size:10px] [&.fine-print]:[line-height:1.6] [&_a]:[color:#69542f] [&_a]:[font-size:11px]"}><h4>09 — Payment Preference</h4>
        <label>Preferred hourly rate (typically a 3-hour set) <b>(Required)</b><input name="hourlyRate" type="number" min="1" step="1" required /></label>
        <p className={"fine-print [font-size:10px]"}>A W9 is required before your first payout. Payment may occasionally arrive the following day.</p>
        <label>Payment Preference <b>(Required)</b><select name="paymentPreference" required defaultValue=""><option value="">Choose one</option><option>Zelle</option><option>Paper Check — allow up to 3 business days</option></select></label>
        <label>Zelle ID<input name="zelleId" maxLength="160" /></label>
        <a href="https://sipspinsavor.com/wp-content/uploads/2026/05/W9-VINYL-WINE-BAR.pdf" target="_blank" rel="noreferrer">Download W9 ↗</a>
      </section>
    </>}
    {isContact ? <label><span>Comments <b>(Required)</b></span><small className="contact-comments-help text-[11px] italic leading-[1.5] text-[#81796e]">Please let us know what's on your mind. Have a question for us? Ask away.</small>
      <textarea name="message" rows="5" maxLength="600" required onChange={(event) => setMessageLength(event.target.value.length)} />
      <small className="contact-comments-count text-[10px] italic leading-[1.5] text-[#81796e]">{messageLength} of 600 max characters</small>
    </label> : !isReservation && !isClub && !isTour && !isSelector &&     <label>{isEvent ? "Tell us about your event" : <>Comments <b>(Required)</b></>}
      <textarea className={isEvent ? "!min-h-[220px]" : undefined} name="message" rows={isEvent ? 10 : 5} maxLength={isEvent ? 2000 : 600} required placeholder={isEvent ? "A little about what you're envisioning — vibe, format, any special requests." : "Please let us know what's on your mind."} />
    </label>}
    <button className={inquirySubmitClass} disabled={busy}>{busy ? "Sending…" : isClub ? "Submit & Join the Club" : isEvent || isReservation ? "Send Inquiry" : isTour ? "Submit & Join Waitlist" : isSelector ? "Submit Application" : "Submit"} {!isEvent && !isContact && <span aria-hidden="true">→</span>}</button>
    {status && <p className={"form-status [grid-column:1/-1] [margin:0] [color:#51462f] [font-size:13px] [line-height:1.5]"} role="status">{status}</p>}
  </form>;
}

function HomePage() {
  const { page, error } = usePage("home");
  const content = page.content;
  return <Layout>
    <Seo title={page.title} description={page.metaDescription} />
    <LocalBusinessData />
    <main>
      {error && <p className={"inline-notice [color:#70685e] [font-size:14px] [padding:12px] [background:#ece5d7]"} role="status">Displaying saved site content. The live content service is unavailable: {error}</p>}
      <section className={"home-hero [position:relative] [min-height:min(720px,_calc(100svh_-_88px))] [display:flex] [align-items:center] [color:#f5f2ec8c] [background-color:#211b15] [background-size:cover] [background-position:center] [&_h1]:[margin:27px_0_25px] [&_h1]:[font:400_clamp(58px,_8.2vw,_112px)/.93_var(--serif)] [&_h1_em]:[display:block] [&_h1_em]:[font-weight:400] [&_h1_span]:[display:block] [&_h1_span]:[margin-top:12px] [&_h1_span]:[font:400_clamp(14px,_1.65vw,_20px)_var(--mono)] [&_h1_span]:[letter-spacing:.2em] [&_h1_span]:[text-transform:uppercase] max-[900px]:[min-height:640px] max-[640px]:[min-height:620px] max-[640px]:[background-position:58%_center] max-[640px]:[&_h1]:[font-size:clamp(58px,_15vw,_84px)]"} style={{ minHeight: "min(720px, 100svh)", backgroundImage: `linear-gradient(90deg, rgba(15,13,11,.84), rgba(15,13,11,.42)), url("${content.heroImage || image.hero}")` }}>
        <div className="pointer-events-none absolute right-[8vw] top-[39%] z-[1] aspect-square w-[clamp(100px,18vw,220px)] -translate-y-1/2 max-[900px]:right-[6vw] max-[640px]:hidden" aria-hidden="true">
          <svg className="absolute inset-0 h-full w-full animate-[spin_8s_linear_infinite] motion-reduce:animate-none" viewBox="0 0 280 280">
            <defs>
              <radialGradient id="vinyl-record-fill" cx="42%" cy="35%" r="70%">
                <stop offset="0" stopColor="#17130c" />
                <stop offset="1" stopColor="#050505" />
              </radialGradient>
            </defs>
            <circle cx="140" cy="140" r="126" fill="url(#vinyl-record-fill)" stroke="#bd963f" strokeOpacity=".8" strokeWidth="1.5" />
            <g fill="none" stroke="#c6a04b">
              <circle cx="140" cy="140" r="121" strokeOpacity=".75" />
              <circle cx="140" cy="140" r="117" strokeOpacity=".38" />
              <circle cx="140" cy="140" r="113" strokeOpacity=".72" />
              <circle cx="140" cy="140" r="109" strokeOpacity=".36" />
              <circle cx="140" cy="140" r="105" strokeOpacity=".68" />
              <circle cx="140" cy="140" r="101" strokeOpacity=".34" />
              <circle cx="140" cy="140" r="97" strokeOpacity=".65" />
              <circle cx="140" cy="140" r="93" strokeOpacity=".32" />
              <circle cx="140" cy="140" r="89" strokeOpacity=".62" />
              <circle cx="140" cy="140" r="85" strokeOpacity=".3" />
              <circle cx="140" cy="140" r="81" strokeOpacity=".6" />
              <circle cx="140" cy="140" r="77" strokeOpacity=".28" />
              <circle cx="140" cy="140" r="73" strokeOpacity=".58" />
              <circle cx="140" cy="140" r="69" strokeOpacity=".27" />
              <circle cx="140" cy="140" r="65" strokeOpacity=".55" />
              <circle cx="140" cy="140" r="61" strokeOpacity=".26" />
              <circle cx="140" cy="140" r="57" strokeOpacity=".52" />
              <circle cx="140" cy="140" r="53" strokeOpacity=".25" />
              <circle cx="140" cy="140" r="49" strokeOpacity=".5" />
            </g>
            <path d="M57 91a106 106 0 0 1 64-54" fill="none" stroke="#e1be61" strokeLinecap="round" strokeOpacity=".38" strokeWidth="2" />
            <circle cx="140" cy="140" r="43" fill="#090807" stroke="#c5a04d" strokeWidth="1.5" />
            <circle cx="140" cy="140" r="35" fill="none" stroke="#7d622a" strokeOpacity=".8" />
            <circle cx="140" cy="140" r="7" fill="#c49a43" />
            <circle cx="140" cy="140" r="2.5" fill="#090807" />
          </svg>
          <svg className="absolute inset-0 h-full w-full" viewBox="0 0 280 280">
            <circle cx="178" cy="29" r="8" fill="#17130c" stroke="#d1ad5d" strokeWidth="2" />
            <circle cx="178" cy="29" r="2.5" fill="#d1ad5d" />
            <path d="M176 36 145 116" fill="none" stroke="#d1ad5d" strokeLinecap="round" strokeWidth="2.5" />
            <path d="m145 116-5 12 7-1 5-10" fill="#b08b3d" stroke="#d1ad5d" strokeLinejoin="round" strokeWidth="1" />
          </svg>
        </div>
        <div className={"hero-content [width:min(680px,_87vw)] [padding:74px_0_90px] [margin-left:9vw] [&>_p]:[max-width:560px] [&>_p]:[margin:0_0_23px] [&>_p]:[color:#e6e1d8] [&>_p]:[font-size:15px] [&>_p]:[line-height:1.8] max-[900px]:[margin-left:7vw] max-[640px]:[padding:68px_0_80px] max-[640px]:[&>_p]:[font-size:13px]"}>
          <span className={"hero-location [font:400_10px_var(--mono)] [letter-spacing:.19em] [text-transform:uppercase] [color:#e6d5b6]"}>{content.eyebrow}</span>
          <h1><em className="[color:#ef9f27]">{content.headline}</em><span>{content.subheadline}</span></h1>
          <p>{content.intro}</p>
          <span className={"hero-note [font:400_10px_var(--mono)] [letter-spacing:.19em] [text-transform:uppercase] [display:block] [margin-top:16px] [color:#ddd1bc] [font-size:9px]"}>LO-FI LISTENING WINE BAR · ALAMEDA, CALIFORNIA</span>
          <span className={"parking-note [font:400_10px_var(--mono)] [letter-spacing:.12em] [text-transform:uppercase] [display:inline-flex] [margin-top:10px] [padding:8px_12px] [border:1px_solid_rgba(239,159,39,.2)] [border-radius:2px] [background:rgba(186,117,23,.1)] [color:#ef9f27] [font-size:9px]"}>PLENTY OF FREE STREET PARKING</span>
          <div className={"hero-actions [display:flex] [gap:12px] [flex-wrap:wrap] [margin-top:32px]"}><a className={"button [min-height:48px] [display:inline-flex] [align-items:center] [justify-content:center] [gap:24px] [padding:0_21px] [border:1px_solid_transparent] [text-decoration:none] [font:500_10px_var(--mono)] [letter-spacing:.12em] [text-transform:uppercase] [cursor:pointer] [transition:background_.2s,_color_.2s,_border-color_.2s] [&_span]:[font-size:15px] [&:disabled]:[opacity:.6] [&:disabled]:[cursor:wait] [background:#8f5810] [color:#faeeda] [&:hover]:[background:#a66a1e]"} href="#events">Upcoming Events <span>↓</span></a><a className={"button [min-height:48px] [display:inline-flex] [align-items:center] [justify-content:center] [gap:24px] [padding:0_21px] [border:1px_solid_rgba(245,242,236,.5)] [text-decoration:none] [font:500_10px_var(--mono)] [letter-spacing:.12em] [text-transform:uppercase] [cursor:pointer] [transition:background_.2s,_color_.2s,_border-color_.2s] [&_span]:[font-size:15px] [&:disabled]:[opacity:.6] [&:disabled]:[cursor:wait] [color:#f5f2ec] [&:hover]:[background:rgba(245,242,236,.1)]"} href="#private">Host an Event <span>↗</span></a></div>
        </div>
        <span className={"scroll-cue [font:400_10px_var(--mono)] [letter-spacing:.19em] [text-transform:uppercase] [position:absolute] [right:5vw] [bottom:30px] [color:#ded4c4] [font-size:9px] max-[640px]:[right:auto] max-[640px]:[left:7vw] max-[640px]:[bottom:20px]"}>SCROLL TO SETTLE IN ↓</span>
      </section>
      <section className={"quick-facts [padding:0] [display:grid] [grid-template-columns:repeat(4,_1fr)] [gap:0] [background:#1a1208] [border-top:.5px_solid_rgba(245,242,236,.1)] [border-bottom:.5px_solid_rgba(245,242,236,.1)] [color:#f5f2ec] [&_div]:[min-height:88px] [&_div]:[padding:34px_2.5vw] [&_div]:[border-left:.5px_solid_rgba(245,242,236,.1)] [&>_div:last-child]:[border-right:.5px_solid_rgba(245,242,236,.1)] [&_span]:[display:block] [&_strong]:[display:block] [&_em]:[display:block] [&_span]:[margin-bottom:12px] [&_span]:[color:#fac77599] [&_span]:[font:10px_var(--mono)] [&_span]:[letter-spacing:.13em] [&_span]:[text-transform:uppercase] [&_strong]:[font-size:12px] [&_strong]:[font-weight:500] [&_strong]:[line-height:1.8] [&_em]:[margin-top:5px] [&_em]:[color:#ef9f27] [&_em]:[font:italic_14px_var(--serif-display)] max-[900px]:[grid-template-columns:1fr_1fr] max-[900px]:[&_div]:[padding:30px_3vw] max-[900px]:[&_div:nth-child(even)]:[border-right:.5px_solid_rgba(245,242,236,.1)] max-[900px]:[&_div:nth-child(n+3)]:[border-top:.5px_solid_rgba(245,242,236,.1)] max-[640px]:[&_div]:[padding:24px_14px] max-[640px]:[&_strong]:[font-size:10px]"} aria-label="At a glance">
        <div><span>Find Us</span><strong>2350 Saratoga St #166<br />Alameda, CA 94501</strong><em>Alameda Point</em></div>
        <div><span>Parking</span><strong>Plenty of FREE<br />Street Parking</strong></div>
        <div><span>The System</span><strong>Kenwood KL-10000Z<br />Technics SL-1200</strong></div>
        <div><span>Reservations</span><strong>Wine Club<br />Members Only</strong></div>
      </section>
      <section className={"story-section [position:relative] [isolation:isolate] [overflow:hidden] [padding:82px_3.8vw] [display:grid] [grid-template-columns:1fr_1fr] [align-items:stretch] [gap:0] [background:#0d0a05] [color:#f5f2ec] max-[900px]:[grid-template-columns:1fr] max-[900px]:[padding:72px_7vw] max-[640px]:[padding:58px_7vw]"}>
        <img className="pointer-events-none absolute left-0 top-0 z-0 h-full w-1/2 object-cover opacity-[.1] grayscale max-[900px]:w-full max-[900px]:opacity-[.055]" src={image.system} alt="" aria-hidden="true" loading="lazy" />
        <div className={"story-copy [position:relative] [z-index:1] [padding:16px_5.3vw_16px_0] [&_h2]:[margin:0_0_26px] [&_h2]:[font:400_clamp(42px,_4.7vw,_68px)/1.14_var(--serif)] [&_p]:[color:rgba(245,242,236,.65)] [&_p]:[font-size:18px] [&_p]:[line-height:2.1] [&_p+p]:[margin-top:30px] [&_.tagline]:[display:inline-block] [&_.tagline]:[margin-top:24px] [&_.tagline]:[color:#ef9f27] [&_.tagline]:[font:italic_24px_var(--serif)] max-[900px]:[padding:16px_0_48px]"}>
          <div className="section-kicker mb-5 text-[9px] uppercase tracking-[.19em] text-[#c28a37] before:mr-5 before:inline-block before:h-px before:w-[42px] before:align-middle before:bg-[#a9874c] before:content-['']">OUR PHILOSOPHY</div>
          <h2>{content.aboutHeading}</h2>
          <p>{content.aboutText}</p>
          <p>We are a vinyl listening wine bar. We have original Kenwood “Kabuki” style speakers imported directly from Japan. This is where wine and music collide.</p>
          <span className="tagline">Sip. Spin. Savor.</span>
        </div>
        <div className={"hours-card [position:relative] [z-index:1] [border-left:1px_solid_rgba(245,242,236,.12)] [padding:78px_0_16px_4.4vw] [&_table]:[width:100%] [&_table]:[border-collapse:collapse] [&_table]:[margin-top:28px] [&_tr]:[border-bottom:1px_solid_rgba(245,242,236,.12)] [&_tr:last-child]:[border-bottom:0] [&_th]:[padding:14px_0] [&_th]:[text-align:left] [&_th]:[font-weight:400] [&_th]:[font-size:12px] [&_th]:[letter-spacing:.08em] [&_td]:[padding:14px_0] [&_td]:[font-size:15px] [&_td]:[font-weight:400] [&_td]:[text-align:right] [&>_a]:[display:inline-block] [&>_a]:[margin-top:24px] [&>_a]:[font:10px_var(--mono)] [&>_a]:[letter-spacing:.08em] [&>_a]:[text-decoration:none] [&>_a]:[color:#ef9f27] [&>_a:hover]:[color:#f5f2ec] max-[900px]:[border-left:0] max-[900px]:[border-top:1px_solid_rgba(245,242,236,.12)] max-[900px]:[padding:42px_0_16px] max-[640px]:[padding-top:32px]"}>
          <div className={"section-kicker [font:400_10px_var(--mono)] [letter-spacing:.19em] [text-transform:uppercase] [margin-bottom:20px] [color:#c28a37] [font-size:9px]"}>HOURS</div>
          <table>
            <thead><tr><th scope="col">DAY</th><th scope="col" className="!text-right">HOURS</th></tr></thead>
            <tbody className="[color:rgba(245,242,236,.65)]">{hours.map(([day, time]) => <tr key={day}><th scope="row" className="uppercase">{day}</th><td>{time}</td></tr>)}</tbody>
          </table>
          <div className="mt-6 flex items-center justify-center gap-4 font-mono text-[10px] tracking-[.08em]">
            <a className="!text-[#ef9f27] no-underline transition-colors hover:!text-[#f5f2ec] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ef9f27]" href="https://maps.google.com/?q=2350+Saratoga+St+Alameda+CA+94501" target="_blank" rel="noreferrer">Get directions ↗</a>
            <span className="text-[rgba(239,159,39,.55)]" aria-hidden="true">|</span>
            <a className="!text-[#ef9f27] no-underline transition-colors hover:!text-[#f5f2ec] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ef9f27]" href="https://wine.sipspinsavor.com/" target="_blank" rel="noreferrer">SHOP WINE ↗</a>
          </div>
        </div>
      </section>
      <section className={"image-triptych [display:grid] [grid-template-columns:repeat(3,_1fr)] [&>_div]:[position:relative] [&>_div]:[height:clamp(220px,_32vw,_420px)] [&>_div]:[overflow:hidden] [&>_div]:[background:#2b261f] [&_img]:[width:100%] [&_img]:[height:100%] [&_img]:[object-fit:cover] [&_img]:[opacity:.76] [&_img]:[transition:transform_.6s] [&>_div:hover_img]:[transform:scale(1.035)] [&>_div::after]:[position:absolute] [&>_div::after]:[inset:45%_0_0] [&>_div::after]:[content:\"\"] [&>_div::after]:[background:linear-gradient(transparent,_rgba(0,0,0,.52))] [&_span]:[position:absolute] [&_span]:[z-index:1] [&_span]:[bottom:25px] [&_span]:[left:28px] [&_span]:[color:#f5f2ec8c] [&_span]:[font:10px_var(--mono)] [&_span]:[letter-spacing:.17em] [&_span]:[text-transform:uppercase] max-[640px]:[grid-template-columns:1fr] max-[640px]:[&>_div]:[height:275px]"}>
        {[[image.crowd, "The Crowd", "Guests at Vinyl Wine Bar"], [image.wines, "The Selection", "Small producer wines at Vinyl"], [image.pour, "The Pour", "Wine service at Vinyl"]].map(([src, label, alt]) => <div key={label}><img src={src} alt={alt} loading="lazy" /><span>{label}</span></div>)}
      </section>
      <EventList />
      <Newsletter />
      <section className={"private-inquiry-section [background:#f5f2ec] [padding:100px_48px] max-[900px]:[padding:72px_7vw] max-[640px]:[padding:55px_7vw]"} id="private">
        <div className={"private-inquiry-grid [width:min(1300px,_100%)] [margin:0_auto] [display:grid] [grid-template-columns:1fr_1fr] [gap:60px] max-[900px]:[grid-template-columns:1fr] max-[900px]:[gap:44px]"}>
          <div className="private-inquiry-left">
            <div className="private-img-wrapper relative h-[560px] overflow-hidden rounded-2xl max-[900px]:h-[430px] max-[640px]:h-[310px]">
              <img className="h-full w-full object-cover" src={image.privateEvent} alt="Vinyl Wine Bar private events" loading="lazy" />
              <div className={"private-img-overlay absolute inset-0 [background:linear-gradient(to_top,_rgba(13,10,5,.7)_0%,_rgba(13,10,5,.1)_50%,_transparent_100%)]"} aria-hidden="true" />
              <div className="private-img-caption absolute bottom-7 left-7 right-7 text-[#f5f2ec]">
                <p className="mb-2 [font:300_10px_var(--mono)] uppercase tracking-[.2em] text-[rgba(245,242,236,.55)]">Private Events</p>
                <p className="[font:300_20px/1.25_var(--serif)]">“An intimate room built for the moments that matter.”</p>
              </div>
            </div>
            <div className="private-details-wrap mt-8">
              <div className="private-details-overline mb-[10px] flex items-center gap-3 [font:300_10px_var(--mono)] uppercase tracking-[.14em] text-[#5f5d57]">
                <span className="overline-line h-px w-5 bg-[#5f5d57]" aria-hidden="true" />
                Host Your Next Event
              </div>
              <h2 className="[margin:0_0_14px] [font:300_clamp(37px,_3.65vw,_52px)/1.14_var(--serif)] text-[#1c1b18]">The Room is <em className="font-normal">Yours</em></h2>
              <p className="max-w-[620px] text-[14px] leading-[1.8] text-[#6b6860]">Winemaker dinners, corporate gatherings, milestone celebrations. The Kabuki system, the wine program, and the room, all yours.</p>
            </div>
          </div>
          <div className={"private-inquiry-right [padding-top:8px] [&_form]:[gap:20px] [&_h3]:[margin:0_0_24px] [&_h3]:[font:300_20px_var(--serif)] [&_label]:[font:300_10px_var(--mono)] [&_label]:[letter-spacing:.1em] [&_label]:[color:#5f5d57] [&_label_b]:[color:#a8a59f] [&_label_b]:[font-size:9px] [&_input]:[background:#fffdfa] [&_select]:[background:#fffdfa] [&_textarea]:[background:#fffdfa] [&_button]:[width:100%] [&_button]:[border-radius:4px] [&_button]:[min-height:50px] [&_button]:[background:#1c1b18] [&_button]:[color:#f5f2ec] [&_button:hover]:[background:#ba7517] [&_button:hover]:[color:#171512] max-[900px]:[padding-top:0]"}>
            <InquiryForm type="private-event" />
          </div>
        </div>
      </section>
    </main>
  </Layout>;
}

function StoryPage({ slug, children }) {
  const { page, error } = usePage(slug);
  const content = page.content;
  const isReservationsPage = slug === "events-and-reservations";
  const isContactPage = slug === "contact-us";
  const isReferenceHero = isReservationsPage || isContactPage;
  return <Layout>
    <Seo title={page.title} description={page.metaDescription} />
    <main className={`interior-page [min-height:55vh] ${isReservationsPage ? "[padding-bottom:161px]" : "[padding-bottom:90px]"} ${isReferenceHero ? "bg-[#f5f2ec]" : ""}`}>
      {error && <p className={"inline-notice [color:#70685e] [font-size:14px] [padding:12px] [background:#ece5d7]"} role="status">Displaying saved site content. The live content service is unavailable: {error}</p>}
      <section className={isReferenceHero
        ? "page-intro bg-[#0d0a05] text-[#f5f2ec] [max-width:none] [margin:0] [padding:120px_0_82px] [&_h1]:[margin:0_0_12px] [&_h1]:[font:400_clamp(37px,_4.7vw,_62px)/1.14_var(--serif)] [&_h1_em]:[font-weight:400] [&>div>p]:[max-width:700px] [&>div>p]:[margin:0] [&>div>p]:[color:#b6afa4] [&>div>p]:[font-size:13px] [&>div>p]:[line-height:1.75] [&_.section-kicker]:[margin-bottom:20px] max-[640px]:[padding:118px_0_55px]"
        : "page-intro [&_h1]:[margin:0_0_23px] [&_h1]:[font:400_clamp(37px,_4.7vw,_62px)/1.14_var(--serif)] [&_h1_em]:[font-weight:400] [max-width:900px] [margin:0_auto] [padding:96px_7vw_45px] [text-align:center] [&.section-kicker]:[margin-bottom:20px] [&_h1]:[margin-bottom:20px] [&>div>p]:[max-width:620px] [&>div>p]:[margin:0_auto] [&>div>p]:[color:#69635a] [&>div>p]:[font-size:15px] [&>div>p]:[line-height:1.85] max-[640px]:[padding-top:70px]"}>
        <div className={isReferenceHero ? "mx-auto w-[min(800px,86vw)]" : ""}>
          <div className={`section-kicker [font:400_10px_var(--mono)] [letter-spacing:.19em] [text-transform:uppercase] [margin-bottom:20px] [font-size:9px] ${isReferenceHero ? "text-[#a9874c]" : "text-[#887b64]"}`}>
            {isReferenceHero && <span className="mr-3 inline-block h-px w-6 align-middle bg-[#a9874c]" aria-hidden="true" />}
            {content.eyebrow}
          </div>
          <h1>{isReservationsPage ? <>Events &amp; <em>Reservations</em></> : isContactPage ? <>Get in <em>Touch</em></> : content.headline}</h1>
          <p>{content.intro}</p>
        </div>
      </section>
      {!isReservationsPage && content.image && <img className={"page-image [display:block] [width:min(1100px,_86vw)] [max-height:510px] [margin:15px_auto_55px] [object-fit:cover]"} src={content.image} alt="" />}
      {typeof children === "function" ? children(content) : children}
    </main>
  </Layout>;
}

function ContactPage() {
  return <StoryPage slug="contact-us">{(content) => {
    const socialLinks = getContactSocialLinks(content);
    return <section className="contact-layout mx-auto mt-[80px] grid w-[min(960px,86vw)] grid-cols-[280px_minmax(0,1fr)] items-start gap-[80px] max-[1000px]:grid-cols-[250px_minmax(0,1fr)] max-[1000px]:gap-[50px] max-[760px]:grid-cols-1 max-[760px]:gap-10">
    <div className="contact-details flex flex-col gap-[30px] [&_article]:grid [&_article]:gap-0 [&_article]:bg-transparent [&_article]:p-0 [&_article>span]:mb-[13px] [&_article>span]:[color:#84785f] [&_article>span]:[font:10px_var(--mono)] [&_article>span]:[letter-spacing:.13em] [&_article>span]:[text-transform:uppercase] [&_article_p]:m-0 [&_article_p]:[font-family:var(--serif-display)] [&_article_p]:[color:#514c43] [&_article_p]:text-[14px] [&_article_p]:leading-[1.8] [&_article_a]:[font-family:var(--serif-display)] [&_article_a]:[color:#514c43] [&_article_a]:text-[14px] [&_article_a]:leading-[1.8] [&_article_a]:no-underline max-[760px]:gap-6">
      <article><span>Location</span><p>2350 Saratoga St #166<br />Alameda, CA 94501</p></article>
      <article><span>Hours</span><p>Mon: CLOSED<br />Tue - Thu: 5pm - 9pm<br />Fri: 4pm - 11pm<br />Sat: 2pm - 11pm<br />Sun: 1pm - 9pm</p></article>
      <article><span>Email</span><a className="transition-colors hover:!text-[#ba7517] focus-visible:!text-[#ba7517]" href="mailto:team@sipspinsavor.com">team@sipspinsavor.com</a></article>
      {socialLinks.length > 0 && <article><span>Follow</span><div className="flex items-center gap-2.5">
        {socialLinks.map(({ platform, label, href }) => <a key={platform} className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#d8d0c4] bg-[#faf8f3] text-[#514c43] shadow-[0_2px_8px_rgba(28,24,17,0.08)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#ba7517] hover:bg-[#ba7517] hover:!text-[#171512] hover:shadow-[0_6px_14px_rgba(186,117,23,0.24)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ba7517]" href={href} target="_blank" rel="noopener noreferrer" aria-label={label} title={label}>
          <ContactSocialIcon platform={platform} />
        </a>)}
      </div></article>}
    </div>
    <div className="contact-inquiry [&_form]:gap-[18px] [&_form_h3]:mb-0 [&_form_h3]:mt-0 [&_form_h3]:border-b [&_form_h3]:border-[#e1ddd5] [&_form_h3]:pb-[13px] [&_form_h3]:[font-family:var(--club-mono)] [&_form_h3]:text-[9px] [&_form_h3]:font-normal [&_form_h3]:uppercase [&_form_h3]:tracking-[.2em] [&_form_h3]:text-[#887b64] [&_form_label]:gap-[6px] [&_form_label]:[font-family:var(--club-mono)] [&_form_label]:text-[9px] [&_form_label]:font-light [&_form_label]:uppercase [&_form_label]:tracking-[.07em] [&_form_label.contact-subfield]:gap-2 [&_form_label.contact-subfield]:[font-family:var(--club-sans)] [&_form_label.contact-subfield]:text-[9px] [&_form_label.contact-subfield]:font-normal [&_form_label.contact-subfield]:normal-case [&_form_label.contact-subfield]:tracking-normal [&_form_input]:h-[46px] [&_form_textarea]:min-h-[211px] [&_form_button]:min-h-[45px] [&_form_button]:w-full [&_form_button]:justify-self-stretch [&_form_.contact-comments-help]:normal-case [&_form_.contact-comments-count]:normal-case">
      <InquiryForm />
    </div>
    </section>;
  }}</StoryPage>;
}

function GalleryPage() {
  const [sections, setSections] = useState(defaultGallerySections);
  const [galleryError, setGalleryError] = useState("");
  const [activeSectionIndex, setActiveSectionIndex] = useState(0);
  const [activeIndex, setActiveIndex] = useState(null);
  const galleryTabs = useMemo(() => [
    { title: "All", images: sections.flatMap((section) => section.images) },
    ...sections
  ], [sections]);
  const activeImages = galleryTabs[activeSectionIndex]?.images || [];
  const lightboxOpen = activeIndex !== null;
  const lightboxRef = useRef(null);
  const closeButtonRef = useRef(null);
  const triggerRef = useRef(null);
  const tabRefs = useRef([]);
  const activeImage = lightboxOpen ? activeImages[activeIndex] : null;

  useEffect(() => {
    let mounted = true;
    apiRequest("/public/pages/gallery").then((page) => {
      const savedSections = page?.content?.gallerySections;
      if (!Array.isArray(savedSections) || savedSections.length !== defaultGallerySections.length ||
          savedSections.some((section) => !Array.isArray(section.images))) {
        throw new Error("Gallery content is not configured correctly.");
      }
      if (mounted) {
        setSections(savedSections);
        setActiveIndex(null);
      }
    }).catch(() => {
      if (mounted) setGalleryError("The latest gallery could not be loaded. Showing the saved site gallery instead.");
    });
    return () => { mounted = false; };
  }, []);

  const selectSection = (index) => {
    setActiveSectionIndex(index);
    setActiveIndex(null);
  };

  const handleTabKeyDown = (event, index) => {
    let nextIndex = null;
    if (event.key === "ArrowRight") nextIndex = (index + 1) % galleryTabs.length;
    if (event.key === "ArrowLeft") nextIndex = (index - 1 + galleryTabs.length) % galleryTabs.length;
    if (event.key === "Home") nextIndex = 0;
    if (event.key === "End") nextIndex = galleryTabs.length - 1;
    if (nextIndex === null) return;
    event.preventDefault();
    selectSection(nextIndex);
    tabRefs.current[nextIndex]?.focus();
  };

  useEffect(() => {
    if (!lightboxOpen) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setActiveIndex(null);
      } else if (event.key === "ArrowLeft") {
        setActiveIndex((current) => current === null ? current : (current - 1 + activeImages.length) % activeImages.length);
      } else if (event.key === "ArrowRight") {
        setActiveIndex((current) => current === null ? current : (current + 1) % activeImages.length);
      } else if (event.key === "Tab") {
        const buttons = lightboxRef.current?.querySelectorAll("button:not(:disabled)");
        if (!buttons?.length) return;
        const firstButton = buttons[0];
        const lastButton = buttons[buttons.length - 1];
        if (event.shiftKey && document.activeElement === firstButton) {
          event.preventDefault();
          lastButton.focus();
        } else if (!event.shiftKey && document.activeElement === lastButton) {
          event.preventDefault();
          firstButton.focus();
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
      triggerRef.current?.focus();
    };
  }, [lightboxOpen, activeImages]);

  return <Layout>
    <Seo title="Gallery · Vinyl Wine Bar & Shop" description="A look inside Vinyl Wine Bar & Shop in Alameda: good wine, vinyl records, and time well spent." />
    <main className="bg-[#f5f2ec]">
      <section className="relative isolate flex h-[min(43vw,520px)] min-h-[320px] items-center justify-center overflow-hidden bg-[#171512] px-[7vw] pt-[90px] text-center text-[#f5f2ec] max-[640px]:h-[70vw]">
        <img className="absolute inset-0 -z-10 h-full w-full object-cover object-center opacity-60" src={image.hero} alt="" />
        <div className="absolute inset-0 -z-10 bg-black/45" />
        <h1 className="[font:400_clamp(48px,_7vw,_86px)/1.1_var(--serif)] uppercase tracking-[.08em]">Gallery</h1>
      </section>
      <section className="mx-auto max-w-[1440px] px-[5vw] py-[68px] max-[640px]:px-[7vw] max-[640px]:py-[48px]">
        <div className="mb-8 text-center">
          <p className="mb-3 font-mono text-[9px] tracking-[.2em] text-[#887b64]">VINYL WINE BAR &amp; SHOP</p>
          <h2 className="[font:400_clamp(32px,_4vw,_48px)/1.15_var(--serif)] text-[#25211a]">Good wine. Good music. Good company.</h2>
        </div>
        {galleryError && <p className="mb-6 text-center text-xs text-[#8a4c38]" role="alert">{galleryError}</p>}
        <div className="mx-auto mb-10 grid w-[min(100%,_520px)] grid-cols-3 gap-1 rounded-[7px] border border-[#d8d0c4] bg-[#eae5da] p-1.5 shadow-[0_5px_18px_rgba(37,33,26,0.07)] max-[500px]:w-full" role="tablist" aria-label="Gallery collections">
          {galleryTabs.map((section, index) => {
            const selected = activeSectionIndex === index;
            return <button
              className={`inline-flex min-h-[52px] items-center justify-center gap-2.5 whitespace-nowrap rounded-[4px] px-3 font-mono text-[10px] tracking-[.13em] transition-all duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ba7517] max-[500px]:min-h-[46px] max-[500px]:gap-0.5 max-[500px]:px-1 max-[500px]:text-[8px] max-[500px]:tracking-[.04em] ${selected ? "bg-[#171512] text-[#f5f2ec] shadow-[0_3px_9px_rgba(23,21,18,0.18)]" : "text-[#756d61] hover:bg-[#f5f2ec] hover:text-[#25211a]"}`}
              id={`gallery-tab-${index}`}
              type="button"
              role="tab"
              key={section.title}
              ref={(element) => { tabRefs.current[index] = element; }}
              aria-selected={selected}
              aria-controls={`gallery-panel-${index}`}
              aria-label={`${section.title}, ${section.images.length} photos`}
              tabIndex={selected ? 0 : -1}
              onClick={() => selectSection(index)}
              onKeyDown={(event) => handleTabKeyDown(event, index)}
            >
              {section.title}<span className={`inline-grid h-[23px] min-w-[23px] place-items-center rounded-full px-1 text-[9px] tracking-normal max-[500px]:h-5 max-[500px]:min-w-5 max-[500px]:px-0.5 max-[500px]:text-[8px] ${selected ? "bg-[#ef9f27]/15 text-[#ef9f27]" : "bg-[#ddd6c9] text-[#776c5d]"}`}>{String(section.images.length).padStart(2, "0")}</span>
            </button>;
          })}
        </div>
        {galleryTabs.map((section, sectionIndex) => {
          const selected = activeSectionIndex === sectionIndex;
          return <section
            id={`gallery-panel-${sectionIndex}`}
            key={section.title}
            role="tabpanel"
            aria-labelledby={`gallery-tab-${sectionIndex}`}
            tabIndex={selected ? 0 : -1}
            hidden={!selected}
            className="focus-visible:outline-none"
          >
            <div className="columns-1 gap-3 sm:columns-2 lg:columns-3 lg:gap-4">
              {section.images.map(({ id, src, alt }, index) => <button
                className="group relative mb-3 block w-full cursor-zoom-in break-inside-avoid overflow-hidden border-0 bg-[#e6e1d7] p-0 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ba7517] lg:mb-4"
                type="button"
                key={id}
                onClick={(event) => {
                  triggerRef.current = event.currentTarget;
                  setActiveIndex(index);
                }}
                aria-label={`Open image ${index + 1} of ${section.images.length}: ${alt}`}
              >
                <img className="block h-auto w-full object-cover motion-safe:transition-transform motion-safe:duration-1000 motion-safe:ease-out motion-safe:group-hover:translate-x-1 motion-safe:group-hover:-translate-y-1 motion-safe:group-hover:scale-[1.08]" src={src} alt={alt} loading="lazy" referrerPolicy="no-referrer" />
                <span className="pointer-events-none absolute inset-0 bg-black/0 transition-colors duration-300 group-hover:bg-black/15 group-focus-visible:bg-black/15" />
                <span className="pointer-events-none absolute left-1/2 top-1/2 grid h-11 w-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-white/75 text-white opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100 motion-reduce:transition-none" aria-hidden="true">
                  <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path d="M12 5v14M5 12h14" />
                  </svg>
                </span>
              </button>)}
            </div>
          </section>;
        })}
      </section>
      <section className="bg-[#eae5da] px-[7vw] py-[68px] text-center max-[640px]:py-[52px]">
        <p className="mb-3 font-mono text-[9px] tracking-[.2em] text-[#887b64]">BRING VINYL HOME</p>
        <h2 className="mb-6 [font:400_clamp(32px,_4vw,_48px)/1.15_var(--serif)] text-[#25211a]">Explore the wine shop</h2>
        <a className="inline-flex min-h-[50px] items-center justify-center gap-5 border border-[#25211a] bg-[#25211a] px-6 font-mono text-[12px] font-medium tracking-[.14em] !text-white no-underline transition-colors hover:border-[#ba7517] hover:bg-[#ba7517] hover:!text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ba7517]" href="https://wine.sipspinsavor.com/" target="_blank" rel="noreferrer">
          SHOP WINE <span aria-hidden="true">↗</span>
        </a>
      </section>
    </main>
    {activeImage && <div
      ref={lightboxRef}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 p-[6vw]"
      role="dialog"
      aria-modal="true"
      aria-label="Gallery image viewer"
      onClick={(event) => {
        if (event.target === event.currentTarget) setActiveIndex(null);
      }}
    >
      <button
        ref={closeButtonRef}
        className="absolute right-4 top-4 z-10 grid h-11 w-11 place-items-center border border-white/40 bg-black/30 text-white transition-colors hover:bg-white/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        type="button"
        onClick={() => setActiveIndex(null)}
        aria-label="Close image viewer"
      >
        <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
          <path d="m6 6 12 12M18 6 6 18" />
        </svg>
      </button>
      <button
        className="absolute left-2 top-1/2 z-10 grid h-16 w-12 -translate-y-1/2 place-items-center border-0 bg-transparent text-white/70 transition-colors hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-white max-[640px]:left-0 max-[640px]:w-10"
        type="button"
        onClick={() => setActiveIndex((current) => current === null ? 0 : (current - 1 + activeImages.length) % activeImages.length)}
        aria-label="Previous image"
        aria-keyshortcuts="ArrowLeft"
      >
        <svg className="h-12 w-12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <path d="m15 18-6-6 6-6" />
        </svg>
      </button>
      <figure className="relative m-0 flex max-h-[84vh] max-w-[min(78vw,1100px)] items-center justify-center" onClick={(event) => event.stopPropagation()}>
        <img className="max-h-[84vh] max-w-full object-contain" src={activeImage.src} alt={activeImage.alt} referrerPolicy="no-referrer" />
        <figcaption className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-5 bg-[#14120f]/80 px-5 py-4 font-mono text-[10px] tracking-[.08em] text-[#f5f2ec] max-[640px]:px-3 max-[640px]:py-3">
          <span>{activeImage.alt}</span>
          <span className="shrink-0">{activeIndex + 1} / {activeImages.length}</span>
        </figcaption>
      </figure>
      <button
        className="absolute right-2 top-1/2 z-10 grid h-16 w-12 -translate-y-1/2 place-items-center border-0 bg-transparent text-white/70 transition-colors hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-white max-[640px]:right-0 max-[640px]:w-10"
        type="button"
        onClick={() => setActiveIndex((current) => current === null ? 0 : (current + 1) % activeImages.length)}
        aria-label="Next image"
        aria-keyshortcuts="ArrowRight"
      >
        <svg className="h-12 w-12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <path d="m9 18 6-6-6-6" />
        </svg>
      </button>
    </div>}
  </Layout>;
}

function WineClubPage() {
  const { page, error } = usePage("wine-club");
  const { content } = page;
  const headlineWords = content.headline.split(/\s+/);
  const firstHeadlineWord = headlineWords.shift();
  const lastHeadlineWord = headlineWords.pop();
  const remainingHeadline = headlineWords.join(" ");
  const kicker = "mb-5 [font-family:var(--club-mono)] text-[10px] font-normal uppercase tracking-[.17em] text-[#c28a37]";
  const button = "inline-flex min-h-[44px] items-center justify-center gap-6 rounded-[4px] border px-5 [font-family:var(--club-mono)] text-[10px] font-medium uppercase tracking-[.13em] no-underline transition-colors";
  const tierData = [
    {
      label: "The Novice",
      headline: "Every great collection starts somewhere.",
      price: "$69",
      intro: "Welcome to yours. Two handpicked bottles a month, a complimentary tasting, and a seat at a bar that feels like it was made for you.",
      features: [
        ["2 Bottles Every Month", "A handpicked duo, chosen to introduce and inspire."],
        ["1 Complimentary Tasting Every Month"],
        ["5% Off Glasses & Bottle Purchases", "$15 Corkage Fee Waived"],
        ["Detailed Wine Notes & Music Pairing"],
        ["Monthly Pickup Party Access"]
      ]
    },
    {
      label: "Most Popular — The Nostalgist",
      headline: "You're not just a member. You're part of Vinyl.",
      price: "$149",
      intro: "Three bottles, two tastings, and insider access that makes Vinyl your kind of place. For those who believe every bottle tells a story — and every month adds a chapter.",
      features: [
        ["3 Bottles Every Month", "Premium wines selected for depth and character."],
        ["2 Complimentary Tastings Every Month"],
        ["10% Off Glasses & Bottle Purchases", "$15 Corkage Fee Waived"],
        ["Detailed Wine Notes & Music Pairing"],
        ["Priority Invitations to Private Events", "Early access to limited-capacity, members-only gatherings."],
        ["Priority Invitations to Winemaker Dinners"],
        ["Monthly Pickup Party Access"]
      ]
    }
  ];

  return <Layout>
    <Seo title={page.title} description={page.metaDescription} />
    <main className="bg-[#0d0a05] [font-family:var(--club-sans)] text-[#f5f2ec]">
      {error && <p className="m-0 bg-[#ece5d7] p-3 text-sm text-[#70685e]" role="status">Displaying saved site content. The live content service is unavailable: {error}</p>}
      <section className="relative flex min-h-[min(700px,50vw)] items-start overflow-hidden bg-[#0d0a05] max-[640px]:min-h-[580px]" aria-labelledby="wine-club-title">
        <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 1440 700" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <circle cx="1100" cy="350" r="380" fill="none" stroke="#98713a" strokeOpacity=".27" />
          <circle cx="1100" cy="350" r="290" fill="none" stroke="#98713a" strokeOpacity=".38" />
          <circle cx="1100" cy="350" r="200" fill="none" stroke="#98713a" strokeOpacity=".48" />
          <circle cx="1100" cy="350" r="110" fill="none" stroke="#98713a" strokeOpacity=".58" />
          <circle cx="1100" cy="350" r="38" fill="none" stroke="#98713a" strokeOpacity=".68" />
          <circle cx="1100" cy="350" r="3" fill="#c28a37" />
        </svg>
        <div className="relative z-10 ml-[4.8vw] w-[min(520px,90vw)] pb-[72px] pt-[140px] max-[640px]:ml-0 max-[640px]:w-full max-[640px]:px-[7vw] max-[640px]:pb-16 max-[640px]:pt-[118px]">
          <div className="mb-5 flex w-full items-center gap-[14px] [font-family:var(--club-mono)] text-[10px] font-light uppercase leading-[normal] tracking-[.22em] text-[#fac775a6] [&::before]:[content:''] [&::before]:[width:28px] [&::before]:[height:.5px] [&::before]:[flex:none] [&::before]:[background:#fac77580]">{content.eyebrow.replace(/^vinyl\s+/i, "")}</div>
          <h1 id="wine-club-title" className="m-0 [font-family:var(--serif-display)] text-[clamp(44px,5.6vw,56px)] font-light leading-[.98] tracking-[-.035em]">
            {firstHeadlineWord}<br />{remainingHeadline}{remainingHeadline ? " " : ""}<em className="font-light">{lastHeadlineWord}</em>
          </h1>
          <p className="mt-5 max-w-[480px] text-[15px] font-light leading-[1.8] text-[#f5f2ecb8]">{content.intro}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <a className={`${button} border-[#a9762f] bg-[#8d5818] text-[#fbf2df] hover:bg-[#a56a1c]`} href="#join">Join the Club <span aria-hidden="true">→</span></a>
            <a className={`${button} border-[#f5f2ec55] bg-transparent text-[#f5f2ec] hover:border-[#c28a37] hover:text-[#e6bd77]`} href="#tiers">Compare Tiers</a>
          </div>
        </div>
      </section>
      <section className="grid grid-cols-4 border-y border-[#d9d2c5] bg-[#ede9e0] text-[#1d1b17] max-[900px]:grid-cols-2" aria-label="Wine Club benefits">
        {[
          ["Ships Monthly", <>Small &amp; micro <em>producers</em></>],
          ["No Corkage", <>$15 fee <em>waived</em> at the bar</>],
          ["Access", <>Private events &amp; <em>winemaker nights</em></>],
          ["Pause Anytime", <>No lock-in. <em>Always flexible</em>.</>]
        ].map(([label, detail], index) => <article key={label} className={`flex min-h-[112px] flex-col justify-center border-r border-[#d8d2c8] px-8 py-6 last:border-r-0 max-[900px]:min-h-[105px] max-[900px]:px-6 max-[900px]:py-5 max-[640px]:px-4 ${index < 2 ? "max-[900px]:border-b" : ""} ${index % 2 === 1 ? "max-[900px]:border-r-0" : ""}`}>
          <span className="mb-3 [font-family:var(--club-mono)] text-[9px] uppercase tracking-[.13em] text-[#84602f]">{label}</span>
          <strong className="text-[12px] font-medium leading-[1.8] [&_em]:[font-family:var(--serif-display)] [&_em]:font-normal">{detail}</strong>
        </article>)}
      </section>
      <section id="tiers" className="px-[4.8vw] pb-[88px] pt-[94px] max-[640px]:px-[6vw] max-[640px]:pb-16 max-[640px]:pt-[65px]">
        <div className="mx-auto w-[min(1100px,90.4vw)] max-[640px]:w-full">
          <div className={kicker}>Membership Tiers</div>
          <h2 className="mb-4 mt-0 [font-family:var(--serif-display)] text-[clamp(34px,4vw,48px)] font-normal leading-tight">Find Your Pour</h2>
          <p className="mb-8 mt-0 max-w-[700px] text-[13px] font-light leading-[1.85] text-[#f5f2ec99]">Both tiers offer curated bottles from small and micro producers with a deep emphasis on Old World wines. Choose the depth that's right for you.</p>
          <div className="grid grid-cols-2 gap-[2px] overflow-hidden rounded-[12px] border border-[#d9d4ca] bg-[#d9d4ca] max-[760px]:grid-cols-1">
            {tierData.map((tier, index) => <article key={tier.label} className={`flex flex-col p-[clamp(28px,4.7vw,48px)] ${index === 0 ? "bg-[#f5f2ec] text-[#211f1a]" : "bg-[#0d0a05] text-[#f5f2ec]"}`}>
              <div className={index === 1 ? "mb-4 inline-block w-fit rounded-full bg-[#ba751733] px-3 py-1 [font-family:var(--club-mono)] text-[10px] font-light uppercase leading-[normal] tracking-[.14em] text-[#ef9f27]" : "mb-4 [font-family:var(--club-mono)] text-[9px] uppercase tracking-[.14em] text-[#84602f]"}>{tier.label}</div>
              <h3 className="mb-4 mt-0 min-h-[66px] max-w-[360px] [font-family:var(--serif-display)] text-[25px] font-normal leading-[1.28]">{tier.headline}</h3>
              <div className="[font-family:var(--serif-display)] text-[36px] leading-none">{tier.price} <small className={`[font-family:var(--club-mono)] text-[10px] ${index === 0 ? "text-[#766f65]" : "text-[#f5f2ec80]"}`}>/ month</small></div>
              <p className={`mb-5 mt-4 border-b pb-5 text-[12px] font-light leading-[1.8] ${index === 0 ? "border-[#ded9cf] text-[#6a645a]" : "border-[#f5f2ec24] text-[#f5f2ec99]"}`}>{tier.intro}</p>
              <ul className={`mb-7 mt-0 flex-1 list-none p-0 [&_li]:relative [&_li]:border-b [&_li]:py-[11px] [&_li]:pl-5 [&_li]:text-[11px] [&_li]:leading-[1.5] [&_li]:before:absolute [&_li]:before:left-0 [&_li]:before:content-['—'] ${index === 0 ? "[&_li]:border-[#ebe7de] [&_li]:text-[#504b42] [&_li]:before:text-[#b28b49]" : "[&_li]:border-[#f5f2ec1f] [&_li]:text-[#f5f2ecb8] [&_li]:before:text-[#c28a37]"}`}>
                {tier.features.map(([title, detail]) => <li key={title}>
                  <span>{title}</span>
                  {detail && <span className={detail === "$15 Corkage Fee Waived"
                    ? `mt-[5px] inline-flex items-center rounded-full px-[10px] py-1 [font-family:var(--club-mono)] text-[10px] font-light uppercase leading-[1.55] tracking-[.12em] ${index === 0 ? "bg-[#faeeda] text-[#633806]" : "bg-[#ba751726] text-[#ef9f27]"}`
                    : `mt-1 block text-[10px] leading-[1.6] ${index === 0 ? "text-[#766f65]" : "text-[#f5f2ec80]"}`}>{detail}</span>}
                </li>)}
              </ul>
              <a className={`${button} w-full border-[#8c642b] bg-[#8d5818] text-[#fbf2df]! hover:bg-[#a56a1c]`} href="#join">Join {index === 0 ? "The Novice" : "The Nostalgist"} <span aria-hidden="true">→</span></a>
            </article>)}
          </div>
        </div>
      </section>
      <section className="mx-auto grid min-h-[528px] w-[min(1100px,90.4vw)] grid-cols-2 overflow-hidden rounded-[12px] bg-[#171512] max-[760px]:grid-cols-1 max-[760px]:rounded-none max-[760px]:w-full">
        <div className="relative min-h-[528px] overflow-hidden max-[760px]:min-h-[300px]">
          <img className="absolute inset-0 h-full w-full object-cover object-center" src={image.bubbles} alt="A sparkling wine being poured" loading="lazy" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0d0a05dd] via-[#0d0a0540] to-transparent" />
          <div className="absolute bottom-8 left-9 z-10">
            <h2 className="m-0 [font-family:var(--serif-display)] text-[28px] font-light leading-[normal]">Bubbles <em className="text-[#ef9f27]">Drop</em></h2>
            <p className="mb-0 mt-2 [font-family:var(--club-mono)] text-[9px] uppercase tracking-[.14em] text-[#f5f2ecb0]">Champagne &amp; Sparkling Wine</p>
          </div>
        </div>
        <div className="flex flex-col justify-center px-[clamp(30px,5vw,58px)] py-12">
          <div className="mb-5 flex items-center gap-[14px] [font-family:var(--club-mono)] text-[10px] font-light uppercase leading-[normal] tracking-[.2em] text-[#fac775a6] [&::before]:[content:''] [&::before]:h-[.5px] [&::before]:w-5 [&::before]:shrink-0 [&::before]:bg-[#fac77580]">Add-On · Any Tier</div>
          <h3 className="mb-4 mt-0 [font-family:var(--serif-display)] text-[clamp(27px,3vw,36px)] font-normal leading-[1.15]">Not an afterthought. A <em>considered pour</em>.</h3>
          <p className="mb-3 mt-0 text-[12px] font-light leading-[1.8] text-[#f5f2ecb0]">Each month our sommelier selects a single Champagne or sparkling wine from a grower, cooperative, or small house we believe in. These are bottles with a point of view.</p>
          <p className="mb-7 mt-0 text-[12px] font-light leading-[1.8] text-[#f5f2ec80]">Grower Champagnes. Pét-nats from unexpected places. Blanc de blancs that belong on a turntable. We curate with the same rigor as the main club — we're just adding more carbonation.</p>
          <div className="mb-6 flex items-end gap-3">
            <span className="[font-family:var(--serif-display)] text-[42px] leading-none">$73</span>
            <span className="pb-1 [font-family:var(--club-mono)] text-[9px] text-[#f5f2ec80]">/ month · add to any membership</span>
          </div>
          <a className={`${button} w-fit border-[#a9762f] bg-transparent text-[#e7c68e] hover:bg-[#8d5818]`} href="#join">Add Bubbles Drop <span aria-hidden="true">→</span></a>
        </div>
      </section>
      <section className="relative flex min-h-[430px] items-center justify-center overflow-hidden px-[6vw] py-24 text-center">
        <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 1440 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <circle cx="720" cy="300" r="280" fill="none" stroke="#98713a" strokeOpacity=".23" />
          <circle cx="720" cy="300" r="200" fill="none" stroke="#98713a" strokeOpacity=".32" />
          <circle cx="720" cy="300" r="120" fill="none" stroke="#98713a" strokeOpacity=".43" />
        </svg>
        <div className="relative z-10 max-w-[650px]">
          <div className="mb-5 flex items-center justify-center gap-[14px] [font-family:var(--club-mono)] text-[10px] font-light uppercase leading-[normal] tracking-[.22em] text-[#fac77599] [&::before]:[content:''] [&::before]:h-[.5px] [&::before]:w-6 [&::before]:shrink-0 [&::before]:bg-[#fac77580] [&::after]:[content:''] [&::after]:h-[.5px] [&::after]:w-6 [&::after]:shrink-0 [&::after]:bg-[#fac77580]">Vinyl Community</div>
          <h2 className="mb-6 mt-0 [font-family:var(--serif-display)] text-[clamp(36px,4vw,48px)] font-light leading-[1.1]">Vinyl <em className="text-[#ef9f27]">Wine Tours</em></h2>
          <p className="mx-auto mb-7 mt-0 max-w-[590px] text-[14px] font-light leading-[1.8] text-[#f5f2ecbf]">Immersive, curated, 5-star travel through the world's greatest wine regions. Private tastings, exceptional meals, and insider access led by our Sommelier and Founder Chamaine.</p>
          <Link className={`${button} border-[#a9762f] bg-[#8d5818] text-[#fbf2df] hover:bg-[#a56a1c]`} to="/wine-tours/">Explore Wine Tours <span aria-hidden="true">→</span></Link>
        </div>
      </section>
      <section id="join" className="relative isolate overflow-hidden bg-[#f5f2ec] px-[4.8vw] py-[95px] text-[#211f1a] max-[760px]:px-[6vw] max-[760px]:py-[65px]">
        <svg className="pointer-events-none absolute -right-24 -top-32 h-[520px] w-[520px] opacity-[0.08]" viewBox="0 0 520 520" aria-hidden="true">
          <circle cx="260" cy="260" r="248" fill="none" stroke="#c49b58" />
          <circle cx="260" cy="260" r="208" fill="none" stroke="#c49b58" />
          <circle cx="260" cy="260" r="168" fill="none" stroke="#c49b58" />
        </svg>
        <div className="relative mx-auto grid w-[min(1100px,90.4vw)] grid-cols-[.85fr_1.15fr] items-start gap-[clamp(40px,7vw,80px)] max-[760px]:w-full max-[760px]:grid-cols-1 max-[760px]:gap-8">
          <div className="pt-8 max-[760px]:pt-0">
            <div className="mb-6 inline-flex w-fit items-center rounded-md border border-[#ecddc6] bg-[#faeed9] px-4 py-2 [font-family:var(--club-mono)] text-[10px] uppercase tracking-[.2em] text-[#8d5818]">A seat at our table</div>
            <h2 className="mb-6 mt-0 max-w-[480px] [font-family:var(--serif-display)] text-[clamp(40px,5vw,58px)] font-normal leading-[1.04]">Make room for <em className="text-[#8d5818]">great wine.</em></h2>
            <p className="mb-0 mt-0 max-w-[420px] text-[14px] leading-[1.9] text-[#686258]">Join the Vinyl Wine Club for thoughtful bottles, member-only moments, and a little more to look forward to each month. Choose your tier, add the Bubbles Drop, and tell us about the wine trips that interest you.</p>
            <div className="mt-9 grid gap-3 max-[760px]:grid-cols-2 max-[520px]:grid-cols-1">
              <div className="flex items-center gap-3 border-l border-[#a9874c] bg-white/70 px-4 py-3"><span className="font-mono text-[10px] text-[#8d5818]">01</span><span className="text-[11px] text-[#514a3c]">Curated monthly selections</span></div>
              <div className="flex items-center gap-3 border-l border-[#a9874c] bg-white/70 px-4 py-3"><span className="font-mono text-[10px] text-[#8d5818]">02</span><span className="text-[11px] text-[#514a3c]">Member-only tastings &amp; events</span></div>
              <div className="flex items-center gap-3 border-l border-[#a9874c] bg-white/70 px-4 py-3"><span className="font-mono text-[10px] text-[#8d5818]">03</span><span className="text-[11px] text-[#514a3c]">Pause or cancel anytime</span></div>
            </div>
          </div>
          <div className="border border-[#ded8cc] bg-[#fffdf8] p-[clamp(24px,4vw,44px)] text-[#211f1a] shadow-[0_20px_55px_rgba(33,31,26,0.08)]">
            <div className="mb-6 flex items-center justify-between gap-4 border-b border-[#d8d4ca] pb-4 [font-family:var(--club-mono)] text-[9px] uppercase tracking-[.16em] text-[#84602f]"><span>Membership request</span><span className="text-[#9b9488]">Let’s get started</span></div>
            <div className="[&_form]:border-0 [&_form]:pt-0 [&_form_h3]:mb-5 [&_form_h3]:mt-0 [&_form_h3]:[font-family:var(--serif-display)] [&_form_h3]:text-[21px] [&_form_h3]:font-normal [&_form_label]:[font-family:var(--club-mono)] [&_form_label]:text-[9px] [&_form_label]:font-light [&_form_label]:uppercase [&_form_label]:tracking-[.07em] [&_form_input]:min-h-[38px] [&_form_select]:min-h-[38px] [&_form_textarea]:min-h-[115px] [&_form_button]:w-full [&_form_button]:justify-self-stretch [&_form_button]:bg-[#171512]">
              <InquiryForm type="wine-club" />
            </div>
          </div>
        </div>
      </section>
    </main>
  </Layout>;
}
function WineToursPage() {
  const { page, error } = usePage("wine-tours");
  const content = page.content;
  const headline = (content.headline || "Vinyl Wine Tours").trim().split(/\s+/);
  const itinerary = [
    ["Paris", "1 night", "A gentle start: arrive, settle in, and share a beautiful welcome dinner in the city that makes every glass feel right."],
    ["Champagne", "2 nights · Reims & Épernay", "Intimate visits to legendary Champagne houses and smaller, exceptional producers — far beyond the usual cellar tours."],
    ["Cognac", "1 night", "A special detour most wine trips overlook: personal time with producers and a closer look at the art of distillation and aging."],
    ["Bordeaux", "3 nights", "Plenty of unhurried time in one of the world's finest wine regions, with carefully chosen château visits, outstanding tastings, and memorable meals."]
  ];
  const included = [
    "5-star boutique accommodations", "All meals, daily breakfast to dinner",
    "Wine & Champagne with meals", "Private tastings at world-class producers",
    "Exclusive access not open to the public", "Private driver pickup at airport",
    "Dedicated French-speaking driver throughout", "All tasting fees & reservations",
    "Seamless luggage handling", "Surprise touches along the way"
  ];
  const upcoming = [
    ["France — Paris, Loire, Cognac & Bordeaux", "September 1–8, 2026", "Reserve now"],
    ["Lombardy & Piedmont, Italy", "2027 · Details coming soon", "Join the waitlist"],
    ["Loire, Cognac & Bordeaux", "September 1–7, 2027 · 7 days", "Join the waitlist"],
    ["Côtes du Rhône, Avignon & Provence", "April 12–19, 2027 · 8 days", "Join the waitlist"]
  ];
  const buttonClass = "inline-flex min-h-10 items-center justify-center gap-3 border border-[#a9762f] px-4 [font-family:var(--club-mono)] text-[9px] uppercase tracking-[.13em] text-[#f5f2ec] no-underline transition-colors hover:bg-[#ba7517] hover:text-[#171512]";
  const tourCtaClass = "mb-10 inline-flex min-h-[46px] items-center justify-center gap-3 border border-[#8f5810] bg-[#8f5810] px-[30px] py-[15px] [font-family:var(--club-mono)] text-[12px] leading-[16px] uppercase tracking-[.13em] text-[#faeeda] no-underline transition-colors hover:bg-[#ba7517] hover:text-[#171512] max-[520px]:gap-2 max-[520px]:px-5 max-[520px]:text-[10px]";

  return <Layout>
    <Seo title={page.title} description={page.metaDescription} />
    <main className="bg-[#0d0a05] [font-family:var(--club-sans)] text-[#f5f2ec]">
      {error && <p className="m-0 bg-[#211a0d] px-[7vw] py-3 text-xs text-[#d3b36c]" role="status">Displaying saved tour content. The live content service is unavailable: {error}</p>}
      <section className="relative isolate flex min-h-[510px] items-center overflow-hidden bg-[#0d0a05] px-[7vw] pb-16 pt-[100px] max-[640px]:min-h-[490px] max-[640px]:px-[7vw] max-[640px]:pt-[90px]">
        <svg className="pointer-events-none absolute -right-2 -top-[150px] h-[720px] w-[720px] opacity-20 max-[640px]:-right-[390px] max-[640px]:h-[650px] max-[640px]:w-[650px]" viewBox="0 0 720 720" aria-hidden="true">
          <circle cx="360" cy="360" r="340" fill="none" stroke="#98713a" strokeOpacity=".36" />
          <circle cx="360" cy="360" r="260" fill="none" stroke="#98713a" strokeOpacity=".42" />
          <circle cx="360" cy="360" r="180" fill="none" stroke="#98713a" strokeOpacity=".5" />
          <circle cx="360" cy="360" r="100" fill="none" stroke="#98713a" strokeOpacity=".6" />
          <circle cx="360" cy="360" r="4" fill="#ba7517" />
        </svg>
        <div className="relative z-10 max-w-[560px]">
          <div className="mb-5 flex items-center gap-3 [font-family:var(--club-mono)] text-[9px] uppercase tracking-[.2em] text-[#c28a37]"><span className="h-px w-8 bg-[#a9762f]" />WINE TOURS</div>
          <h1 className="mb-5 mt-0 [font-family:var(--serif-display)] text-[clamp(48px,6vw,76px)] font-normal leading-[1.02]">{headline[0]} <em className="font-normal">{headline.slice(1).join(" ") || "Wine Tours"}</em></h1>
          <p className="mb-7 mt-0 max-w-[500px] text-[13px] font-light leading-[1.85] text-[#d4cfc5b8]">{content.intro}</p>
          <div className="flex flex-wrap gap-3">
            <a className={`${buttonClass} bg-[#8d5818]`} href="#tour-details">Explore France 2026 <span aria-hidden="true">→</span></a>
            <a className="inline-flex min-h-10 items-center justify-center border border-[#5a4a31] px-4 [font-family:var(--club-mono)] text-[9px] uppercase tracking-[.13em] text-[#e2ddd3] no-underline transition-colors hover:border-[#ba7517] hover:text-[#e3b65d]" href="#inquire">Request info</a>
          </div>
        </div>
      </section>

      <section id="tour-details" className="relative bg-[#0d0a05] px-[7vw] pb-[100px] pt-5 max-[640px]:px-[6vw] max-[640px]:pb-[70px]">
        <div className="mx-auto grid max-w-[1180px] grid-cols-[.95fr_1.05fr] gap-[clamp(40px,6vw,86px)] max-[760px]:grid-cols-1 max-[760px]:gap-12">
          <div>
            <div className="mb-4 flex items-center gap-3 [font-family:var(--club-mono)] text-[9px] uppercase tracking-[.2em] text-[#c28a37]"><span className="h-px w-8 bg-[#a9762f]" />Vinyl Community</div>
            <h2 className="mb-3 mt-0 [font-family:var(--serif-display)] text-[clamp(38px,4vw,54px)] font-normal leading-[1.05]">Inaugural <em className="font-normal text-[#ef9f27]">France</em> Wine Tour</h2>
            <p className="mb-7 mt-0 [font-family:var(--club-mono)] text-[9px] uppercase tracking-[.16em] text-[#a99d87]">September 1 – 8, 2026&nbsp; · &nbsp;8 Days&nbsp; · &nbsp;4 Regions</p>
            <p className="mb-4 mt-0 text-[12px] leading-[1.85] text-[#c5beb1]">This isn't a typical group tour. It's Vinyl in France. The ease, the quality, the people who make it feel right, now set against some of the world's greatest wine regions. Private tastings, exceptional meals, 5-star boutique stays, and seamless logistics so you can simply show up and enjoy.</p>
            <p className="mb-0 mt-0 text-[12px] leading-[1.85] text-[#c5beb1]">You'll be guided the whole way by our in-house Sommelier and Founder Chamaine. Along the way we'll be joined by a few special industry friends who open doors most people never get to walk through.</p>
            <div className="my-6 flex flex-wrap gap-2">
              {["Immersive", "Curated", "Intentional", "5-Star", "All-Inclusive"].map((value) => <span key={value} className="rounded-full border border-[#ba751755] bg-[#ba75171f] px-4 py-[7px] [font-family:var(--club-mono)] text-[10px] uppercase leading-none tracking-[.12em] text-[#ef9f27]">{value}</span>)}
            </div>
            <a className={tourCtaClass} href="#inquire">Request trip information <span aria-hidden="true">→</span></a>
            <div className="relative mt-8 min-h-[360px] overflow-hidden rounded-[18px] border border-[#4c3b25] bg-cover bg-center p-9 max-[640px]:min-h-0 max-[640px]:p-5" style={{ backgroundImage: `linear-gradient(110deg, rgba(13,10,5,.88), rgba(13,10,5,.66)), url("${image.bubbles}")` }}>
              <div className="relative">
                <h3 className="mb-5 mt-0 [font-family:var(--club-mono)] text-[11px] uppercase tracking-[.2em] text-[#ef9f27]">What's Included</h3>
                <ul className="m-0 grid list-none grid-cols-2 gap-x-6 gap-y-4 p-0 max-[520px]:grid-cols-1">
                  {included.map((item) => <li key={item} className="flex gap-2 text-[13px] leading-[1.6] text-[#f0e9db]"><span className="shrink-0 text-[#ef9f27]" aria-hidden="true">—</span>{item}</li>)}
                </ul>
              </div>
            </div>
          </div>

          <div className="pt-[62px] max-[760px]:pt-0">
            <div className="mb-4 [font-family:var(--club-mono)] text-[9px] uppercase tracking-[.18em] text-[#a9874c]">September 2026 · Itinerary</div>
            <div className="border-t border-[#383126]">
              {itinerary.map(([place, nights, detail]) => <article key={place} className="grid grid-cols-[118px_minmax(0,1fr)] gap-5 border-b border-[#383126] py-5 max-[520px]:grid-cols-1 max-[520px]:gap-2">
                <div><h3 className="mb-2 mt-0 [font-family:var(--serif-display)] text-[20px] font-normal text-[#ef9f27]">{place}</h3><span className="[font-family:var(--club-mono)] text-[8px] uppercase tracking-[.12em] text-[#8e8067]">{nights}</span></div>
                <p className="m-0 text-[10px] leading-[1.7] text-[#b8b1a4]">{detail}</p>
              </article>)}
            </div>

            <div className="mt-9">
              <div className="mb-5 [font-family:var(--club-mono)] text-[11px] uppercase tracking-[.2em] text-[#a9874c]">Upcoming Trips</div>
              <div className="grid gap-3">
                {upcoming.map(([title, date, action]) => <article key={title} className="flex min-h-[108px] items-center justify-between gap-5 rounded-xl border border-[#302b22] bg-[#171410] px-7 py-6 max-[520px]:min-h-0 max-[520px]:items-start max-[520px]:gap-4 max-[520px]:px-5 max-[520px]:py-5 max-[520px]:flex-col">
                  <div className="min-w-0"><h3 className="mb-2 mt-0 [font-family:var(--serif-display)] text-[16px] font-normal italic leading-[1.25] text-[#f5f2ec]">{title}</h3><p className="m-0 [font-family:var(--club-mono)] text-[10px] uppercase tracking-[.16em] text-[#81796e]">{date}</p></div>
                  <a className="shrink-0 rounded-full border border-[#5b411b] bg-[#2b2110] px-5 py-2.5 [font-family:var(--club-mono)] text-[10px] uppercase tracking-[.1em] text-[#ef9f27] no-underline transition-colors hover:border-[#ba7517] hover:bg-[#ba7517] hover:text-[#171512]" href="#inquire">{action}</a>
                </article>)}
              </div>
              <p className="mb-0 mt-5 text-[12px] italic leading-[1.7] text-[#81796e]">We travel in small groups, on purpose. Members get first access — always.</p>
            </div>
          </div>
        </div>
      </section>

      <section id="inquire" className="bg-[#f5f2ec] px-[7vw] py-[90px] text-[#211f1a] max-[760px]:px-[6vw] max-[760px]:py-[65px]">
        <div className="mx-auto grid max-w-[1300px] grid-cols-[.95fr_1.05fr] items-start gap-[clamp(40px,7vw,80px)] max-[850px]:grid-cols-1 max-[850px]:gap-8">
          <div className="pt-2">
            <div className="mb-5 [font-family:var(--club-mono)] text-[11px] uppercase tracking-[.19em] text-[#887b64]">Tours Inquiry</div>
            <h2 className="mb-5 mt-0 [font-family:var(--serif-display)] text-[clamp(38px,4vw,52px)] font-normal leading-[1.08]">Request <em className="font-normal">Information</em></h2>
            <p className="mb-6 mt-0 max-w-[600px] text-[15px] leading-[1.9] text-[#686258]">Fill out the form below and we'll have you set up in no time. Let us know which trip or region you are interested in, and our team will get in touch with you shortly.</p>
            <p className="m-0 [font-family:var(--club-mono)] text-[10px] uppercase leading-[1.9] tracking-[.15em] text-[#898173]">Limited capacity on all tours<br />Priority access for Wine Club members</p>
          </div>
          <div className="[&_form]:border-0 [&_form]:pt-6 [&_form_h3]:mb-5 [&_form_h3]:mt-0 [&_form_h3]:[font-family:var(--serif-display)] [&_form_h3]:text-[19px] [&_form_h3]:font-normal [&_form_label]:[font-family:var(--club-mono)] [&_form_label]:text-[9px] [&_form_label]:font-light [&_form_label]:uppercase [&_form_label]:tracking-[.07em] [&_form_fieldset_label]:[font-family:var(--club-sans)] [&_form_fieldset_label]:normal-case [&_form_fieldset_label]:tracking-normal [&_form_fieldset_label>span]:text-[12px] [&_form_input]:min-h-[38px] [&_form_select]:min-h-[38px] [&_form_textarea]:min-h-[115px] [&_form_button]:w-full [&_form_button]:justify-self-stretch [&_form_button]:bg-[#171512]">
            <InquiryForm type="wine-tour" />
          </div>
        </div>
      </section>
    </main>
  </Layout>;
}

function EventsAndReservationsPage() {
  return <StoryPage slug="events-and-reservations">
    <section className="mx-auto mb-[60px] mt-[80px] w-[min(800px,86vw)] border-b border-[#e1ddd5] pb-10 [&_h2]:mb-[18px] [&_h2]:mt-0 [&_h2]:[font-family:var(--serif-display)] [&_h2]:text-[clamp(34px,4vw,48px)] [&_h2]:font-normal [&_h2]:leading-[1.12] [&_p]:m-0 [&_p]:max-w-[700px] [&_p]:text-[13px] [&_p]:leading-[1.85] [&_p]:text-[#686258] max-[640px]:mt-[60px] max-[640px]:pb-8">
      <div className="mb-5 [font-family:var(--club-mono)] text-[9px] uppercase tracking-[.19em] text-[#887b64]"><span className="mr-3 inline-block h-px w-6 align-middle bg-[#c8c0b2]" aria-hidden="true" />Reservations</div>
      <h2>Book Your <em>Table</em></h2>
      <p>Given our limited seating, Reservations are reserved for Wine Club Members Only. We kindly request that parties of 4 or more reserve their tables in advance. Whether you're celebrating a special occasion or planning a night out with friends, we'd love to have you.</p>
    </section>
    <section id="private" className="mx-auto w-[min(800px,86vw)] [&_h2]:mb-[18px] [&_h2]:mt-0 [&_h2]:[font-family:var(--serif-display)] [&_h2]:text-[clamp(34px,4vw,48px)] [&_h2]:font-normal [&_h2]:leading-[1.12] [&>p]:mb-0 [&>p]:mt-0 [&>p]:max-w-[700px] [&>p]:text-[13px] [&>p]:leading-[1.85] [&>p]:text-[#686258]">
      <div className="mb-5 [font-family:var(--club-mono)] text-[9px] uppercase tracking-[.19em] text-[#887b64]"><span className="mr-3 inline-block h-px w-6 align-middle bg-[#c8c0b2]" aria-hidden="true" />Private Events</div>
      <h2>Host Your <em>Gathering</em></h2>
      <p>Whether you're planning a corporate gathering, birthday celebration, or an intimate night with friends. Vinyl offers a music-filled setting with curated wine selections, small bites, and an extensive vinyl collection.</p>
      <div className="mt-[27px] border-t border-[#d8d4ca] pt-8 [&_form]:gap-5 [&_form]:pt-[29px] [&_form_h3]:mb-[38px] [&_form_h3]:leading-none [&_form_label]:[font-family:var(--club-mono)] [&_form_label]:text-[9px] [&_form_label]:font-light [&_form_label]:uppercase [&_form_label]:tracking-[.07em] [&_form_label]:gap-[2px] [&_form_input]:min-h-[46px] [&_form_input]:h-[46px] [&_form_select]:min-h-[46px] [&_form_textarea]:min-h-[211px] [&_form_button]:mt-[14px] [&_form_button]:min-h-[45px] [&_form_button]:w-full [&_form_button]:justify-self-stretch">
        <InquiryForm type="private-event" />
      </div>
    </section>
    <div className="mx-auto mt-10 w-[min(800px,86vw)] border-t border-[#d8d4ca] pt-6">
      <Link className="[font-family:var(--club-mono)] text-[9px] uppercase tracking-[.15em] text-[#887b64] no-underline transition-colors hover:text-[#8d5818]" to="/">← Back to Home</Link>
    </div>
  </StoryPage>;
}

function SelectorPage() {
  return <StoryPage slug="selector-registration">
    <section className={"selector-intro [&>_p]:[max-width:700px] [&>_p]:[color:#686258] [&>_p]:[font-size:13px] [&>_p]:[line-height:1.85] [width:min(850px,_86vw)] [margin:0_auto_25px] [padding:24px] [background:#eae5da]"}><p>Complete this form to be considered for a booking at Vinyl. We review every submission and will be in touch when the right night comes up. You only need to fill this out once. We need your full legal name to issue payment, and a W9 is required before your first payout.</p></section>
    <section className={"single-form [width:min(760px,_88vw)] [margin:0_auto] [&.inquiry-form]:[padding:34px] [&.inquiry-form]:[background:#ebe6dc] max-[640px]:[&.inquiry-form]:[padding:22px]"}><InquiryForm type="selector" /></section>
    <section className={"selector-system [&_h2]:[margin:0_0_18px] [&_h2]:[font:400_clamp(34px,_4vw,_48px)_var(--serif)] [width:min(900px,_86vw)] [margin:0_auto_60px] [padding:36px] [background:#eae5da] [background:#171512] [color:#f5f2eb] [&_h2]:[color:#f5f2eb] max-[640px]:[padding:23px]"}><div className={"section-kicker [font:400_10px_var(--mono)] [letter-spacing:.19em] [text-transform:uppercase] [margin-bottom:20px] [color:#887b64] [font-size:9px]"}>THE SYSTEM</div><h2>What you're playing on</h2><div className={"system-grid [display:grid] [grid-template-columns:1fr_1fr] [gap:12px_25px] [&_article]:[padding-top:14px] [&_article]:[border-top:1px_solid_#3c3932] [&_h3]:[color:#d3b36c] [&_h3]:[font:400_20px_var(--serif)] [&_p]:[color:#c6c0b5] [&_p]:[font-size:11px] [&_p]:[line-height:1.7] max-[640px]:[grid-template-columns:1fr]"}><article><h3>Speakers</h3><p>Kenwood KL-10000Z “Kabuki” — vintage Japanese hi-fi. Warm, wide, and unforgiving of lazy selections.</p></article><article><h3>Turntables</h3><p>Technics SL-1200. House decks are vinyl-only. No CDJs. No CDs.</p></article><article><h3>Format</h3><p>Vinyl only. 33s and 45s. Bring your crates or confirm use of the house collection in advance.</p></article><article><h3>The Room</h3><p>Intimate. The crowd listens. Selection is everything here.</p></article></div></section>
  </StoryPage>;
}

function MonthGrid({ month, events }) {
  const [year, monthNumber] = month.split("-").map(Number);
  const firstDay = new Date(Date.UTC(year, monthNumber - 1, 1)).getUTCDay();
  const daysInMonth = new Date(Date.UTC(year, monthNumber, 0)).getUTCDate();
  const cells = [...Array(firstDay).fill(null), ...Array.from({ length: daysInMonth }, (_, index) => index + 1)];
  const eventsByDay = new Map();
  events.forEach((event) => {
    const date = Number(venueDateKey(event.startAt).slice(-2));
    eventsByDay.set(date, [...(eventsByDay.get(date) || []), event]);
  });
  return <div className={"month-grid [display:grid] [grid-template-columns:repeat(7,_minmax(0,_1fr))] [border-top:1px_solid_#d7d1c5] [border-left:1px_solid_#d7d1c5]"} aria-label="Monthly event calendar">
    {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((weekday) => <strong className={"month-weekday [padding:11px_6px] [border-right:1px_solid_#d7d1c5] [border-bottom:1px_solid_#d7d1c5] [color:#756d60] [font:9px_var(--mono)] [text-align:center] max-[640px]:[font-size:8px]"} key={weekday}>{weekday}</strong>)}
    {cells.map((date, index) => <div className={date ? "month-day [min-height:88px] [padding:7px] [border-right:1px_solid_#d7d1c5] [border-bottom:1px_solid_#d7d1c5] [font:10px_var(--mono)] [&.empty]:[background:#efede7] [&>_span]:[display:block] [&>_span]:[margin-bottom:7px] [&>_span]:[color:#807969] [&_a]:[display:block] [&_a]:[overflow:hidden] [&_a]:[margin:3px_0] [&_a]:[padding:4px] [&_a]:[background:#e8dfcb] [&_a]:[color:#4a3c22] [&_a]:[font:9px_Arial,_sans-serif] [&_a]:[text-decoration:none] [&_a]:[text-overflow:ellipsis] [&_a]:[white-space:nowrap] [&_a:hover]:[background:#d6c393] max-[640px]:[min-height:65px] max-[640px]:[padding:4px] max-[640px]:[font-size:8px] max-[640px]:[&_a]:[font-size:7px]" : "month-day [min-height:88px] [padding:7px] [border-right:1px_solid_#d7d1c5] [border-bottom:1px_solid_#d7d1c5] [font:10px_var(--mono)] [&.empty]:[background:#efede7] [&>_span]:[display:block] [&>_span]:[margin-bottom:7px] [&>_span]:[color:#807969] [&_a]:[display:block] [&_a]:[overflow:hidden] [&_a]:[margin:3px_0] [&_a]:[padding:4px] [&_a]:[background:#e8dfcb] [&_a]:[color:#4a3c22] [&_a]:[font:9px_Arial,_sans-serif] [&_a]:[text-decoration:none] [&_a]:[text-overflow:ellipsis] [&_a]:[white-space:nowrap] [&_a:hover]:[background:#d6c393] max-[640px]:[min-height:65px] max-[640px]:[padding:4px] max-[640px]:[font-size:8px] max-[640px]:[&_a]:[font-size:7px] empty"} key={`${date || "blank"}-${index}`}>
      {date && <><span>{date}</span>{(eventsByDay.get(date) || []).map((event) => <Link key={event.slug} to={`/event/${event.slug}/`} title={event.title}>{event.title}</Link>)}</>}
    </div>)}
  </div>;
}

function CalendarPage() {
  const { events, error } = useEvents();
  const location = useLocation();
  const view = location.pathname.includes("/month") ? "month" : location.pathname.includes("/today") ? "day" : "list";
  const [day, setDay] = useState(() => venueDateKey(new Date()));
  const [month, setMonth] = useState(() => venueDateKey(new Date(), true));
  const visibleEvents = events.filter((event) => view === "month" ? venueDateKey(event.startAt, true) === month : view === "day" ? venueDateKey(event.startAt) === day : true);
  const feedUrl = `${(import.meta.env.VITE_API_URL || "http://localhost:8080/api").replace(/\/$/, "")}/public/events.ics`;
  const webcalUrl = feedUrl.replace(/^https?:/, "webcal:");
  const googleCalendarUrl = `https://calendar.google.com/calendar/r?cid=${encodeURIComponent(webcalUrl)}`;
  const outlookUrl = `https://outlook.live.com/calendar/0/addfromweb?url=${encodeURIComponent(feedUrl)}`;
  return <Layout><Seo title="Events · Vinyl Wine Bar & Shop" description="Upcoming listening sessions and events at Vinyl Wine Bar in Alameda." />
    <main className={"interior-page [min-height:55vh] [padding-bottom:90px]"}><section className={"page-intro [&_h1]:[margin:0_0_23px] [&_h1]:[font:400_clamp(37px,_4.7vw,_62px)/1.14_var(--serif)] [&_h1_em]:[font-weight:400] [max-width:900px] [margin:0_auto] [padding:96px_7vw_45px] [text-align:center] [&.section-kicker]:[margin-bottom:20px] [&_h1]:[margin-bottom:20px] [&>_p]:[max-width:620px] [&>_p]:[margin:0_auto] [&>_p]:[color:#69635a] [&>_p]:[font-size:15px] [&>_p]:[line-height:1.85] max-[640px]:[padding-top:70px]"}><div className={"section-kicker [font:400_10px_var(--mono)] [letter-spacing:.19em] [text-transform:uppercase] [margin-bottom:20px] [color:#887b64] [font-size:9px]"}>WHAT'S ON</div><h1>Upcoming <em>Events</em></h1><p>Vinyl selections, good bottles, and evenings worth staying out for.</p></section>
      <section className={"calendar-list [width:min(900px,_86vw)] [margin:0_auto]"}>
        <nav className={"calendar-tabs [display:flex] [gap:4px] [padding:5px] [border-bottom:1px_solid_#d8d2c7] [&_a]:[padding:10px_15px] [&_a]:[color:#625b50] [&_a]:[font:10px_var(--mono)] [&_a]:[text-decoration:none] [&_a.selected]:[background:#eae5da] [&_a.selected]:[color:#211f1a]"} aria-label="Event calendar views"><Link className={view === "list" ? "selected" : ""} to="/events/list/">List</Link><Link className={view === "month" ? "selected" : ""} to="/events/month/">Month</Link><Link className={view === "day" ? "selected" : ""} to="/events/today/">Day</Link></nav>
        <div className={"calendar-actions [display:flex] [flex-wrap:wrap] [gap:17px] [margin:18px_0] [&_a]:[color:#665431] [&_a]:[font-size:10px] [&_a]:[text-decoration:none] max-[640px]:[gap:12px] max-[640px]:[&_a]:[font-size:9px]"}><a href={googleCalendarUrl} target="_blank" rel="noreferrer">Google Calendar ↗</a><a href={webcalUrl}>Subscribe to calendar</a><a href={feedUrl}>Export .ics</a><a href={outlookUrl} target="_blank" rel="noreferrer">Outlook ↗</a></div>
        {view === "month" && <label className={"date-filter [display:flex] [align-items:center] [gap:14px] [margin:15px_0] [color:#6d665c] [font-size:11px] [&_input]:[min-height:38px] [&_input]:[padding:7px] [&_input]:[border:1px_solid_#d4cdc0] [&_input]:[background:#fbf9f4] max-[640px]:[align-items:flex-start] max-[640px]:[flex-direction:column]"}>Select month<input type="month" value={month} onChange={(event) => setMonth(event.target.value)} /></label>}
        {view === "day" && <label className={"date-filter [display:flex] [align-items:center] [gap:14px] [margin:15px_0] [color:#6d665c] [font-size:11px] [&_input]:[min-height:38px] [&_input]:[padding:7px] [&_input]:[border:1px_solid_#d4cdc0] [&_input]:[background:#fbf9f4] max-[640px]:[align-items:flex-start] max-[640px]:[flex-direction:column]"}>Select date<input type="date" value={day} onChange={(event) => setDay(event.target.value)} /></label>}
        {error && <p className={"inline-notice [color:#70685e] [font-size:14px] [padding:12px] [background:#ece5d7]"} role="status">Displaying saved events. {error}</p>}
        {view === "month" ? <MonthGrid month={month} events={visibleEvents} /> : visibleEvents.length ? visibleEvents.map((event) => <Link key={event.slug} to={`/event/${event.slug}/`} className={"calendar-card [display:block] [padding:27px_0] [border-top:1px_solid_#d6d0c5] [text-decoration:none] [&:last-child]:[border-bottom:1px_solid_#d6d0c5] [&>_span]:[color:#86754f] [&>_span]:[font:10px_var(--mono)] [&>_span]:[letter-spacing:.1em] [&>_span]:[text-transform:uppercase] [&_small]:[color:#86754f] [&_small]:[font:10px_var(--mono)] [&_small]:[letter-spacing:.1em] [&_small]:[text-transform:uppercase] [&_h2]:[margin:10px_0] [&_h2]:[font:400_27px_var(--serif)] [&_p]:[color:#6f685f] [&_p]:[font-size:13px] [&_p]:[line-height:1.7]"}><span>{venueDateTime(event.startAt, { month: "long", day: "numeric", weekday: "long" })}</span><h2>{event.title}</h2><p>{event.description}</p><small>{event.category} · {venueDateTime(event.startAt, { hour: "numeric", minute: "2-digit" })}{event.endAt ? ` to ${venueDateTime(event.endAt, { hour: "numeric", minute: "2-digit" })}` : ""}</small></Link>) : <p className={"empty-events [color:#70685e] [font-size:14px]"}>No events match this view. Try another date or check back for new dates.</p>}
      </section>
    </main>
  </Layout>;
}

function EventPage() {
  const { slug } = useParams();
  const [event, setEvent] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let active = true;
    setEvent(null);
    setError("");
    setLoading(true);
    apiRequest(`/public/events/${encodeURIComponent(slug)}`).then((result) => {
      if (active) setEvent(result);
    }).catch((cause) => {
      if (active) {
        setEvent(fallbackEvents.find((item) => item.slug === slug) || null);
        setError(cause.message);
      }
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, [slug]);
  if (!event && loading) return <Layout><main className={"interior-page [min-height:55vh] [padding-bottom:90px]"}><section className={"page-intro [&_h1]:[margin:0_0_23px] [&_h1]:[font:400_clamp(37px,_4.7vw,_62px)/1.14_var(--serif)] [&_h1_em]:[font-weight:400] [max-width:900px] [margin:0_auto] [padding:96px_7vw_45px] [text-align:center] [&.section-kicker]:[margin-bottom:20px] [&_h1]:[margin-bottom:20px] [&>_p]:[max-width:620px] [&>_p]:[margin:0_auto] [&>_p]:[color:#69635a] [&>_p]:[font-size:15px] [&>_p]:[line-height:1.85] max-[640px]:[padding-top:70px]"}><p>Loading event…</p></section></main></Layout>;
  if (!event) return <Layout><main className={"interior-page [min-height:55vh] [padding-bottom:90px]"}><section className={"page-intro [&_h1]:[margin:0_0_23px] [&_h1]:[font:400_clamp(37px,_4.7vw,_62px)/1.14_var(--serif)] [&_h1_em]:[font-weight:400] [max-width:900px] [margin:0_auto] [padding:96px_7vw_45px] [text-align:center] [&.section-kicker]:[margin-bottom:20px] [&_h1]:[margin-bottom:20px] [&>_p]:[max-width:620px] [&>_p]:[margin:0_auto] [&>_p]:[color:#69635a] [&>_p]:[font-size:15px] [&>_p]:[line-height:1.85] max-[640px]:[padding-top:70px]"}><h1>Event not found</h1><p>{error || "This event may have passed or the address may be incorrect."}</p><Link className={"button [min-height:48px] [display:inline-flex] [align-items:center] [justify-content:center] [gap:24px] [padding:0_21px] [border:1px_solid_transparent] [text-decoration:none] [font:500_10px_var(--mono)] [letter-spacing:.12em] [text-transform:uppercase] [cursor:pointer] [transition:background_.2s,_color_.2s,_border-color_.2s] [&_span]:[font-size:15px] [&:disabled]:[opacity:.6] [&:disabled]:[cursor:wait] button-dark [background:var(--ink)] [color:#f5f2ec8c] [&:hover]:[background:#4a3e2c]"} to="/events/">View upcoming events</Link></section></main></Layout>;
  return <Layout><Seo title={`${event.title} · Vinyl Wine Bar & Shop`} description={event.description} /><main className={"interior-page [min-height:55vh] [padding-bottom:90px]"}><section className={"page-intro [&_h1]:[margin:0_0_23px] [&_h1]:[font:400_clamp(37px,_4.7vw,_62px)/1.14_var(--serif)] [&_h1_em]:[font-weight:400] [max-width:900px] [margin:0_auto] [padding:96px_7vw_45px] [text-align:center] [&.section-kicker]:[margin-bottom:20px] [&_h1]:[margin-bottom:20px] [&>_p]:[max-width:620px] [&>_p]:[margin:0_auto] [&>_p]:[color:#69635a] [&>_p]:[font-size:15px] [&>_p]:[line-height:1.85] max-[640px]:[padding-top:70px]"}><div className={"section-kicker [font:400_10px_var(--mono)] [letter-spacing:.19em] [text-transform:uppercase] [margin-bottom:20px] [color:#887b64] [font-size:9px]"}>{event.category}</div><h1>{event.title}</h1><p>{venueDateTime(event.startAt, { weekday: "long", month: "long", day: "numeric" })} · {venueDateTime(event.startAt, { hour: "numeric", minute: "2-digit" })}</p></section><section className={"event-detail [&_p]:[color:#625c52] [&_p]:[line-height:1.85] [width:min(700px,_86vw)] [margin:0_auto] [padding:40px] [background:#ebe6dc]"}><p>{event.description}</p><p>Reservations for Wine Club members only.</p><Link className={"button [min-height:48px] [display:inline-flex] [align-items:center] [justify-content:center] [gap:24px] [padding:0_21px] [border:1px_solid_transparent] [text-decoration:none] [font:500_10px_var(--mono)] [letter-spacing:.12em] [text-transform:uppercase] [cursor:pointer] [transition:background_.2s,_color_.2s,_border-color_.2s] [&_span]:[font-size:15px] [&:disabled]:[opacity:.6] [&:disabled]:[cursor:wait] button-dark [background:var(--ink)] [color:#f5f2ec8c] [&:hover]:[background:#4a3e2c]"} to="/wine-club/">Explore the Wine Club <span>→</span></Link></section></main></Layout>;
}

function PrivacyPage() {
  return <Layout><Seo title="Privacy Policy · Vinyl Wine Bar & Shop" description="How Vinyl Wine Bar & Shop collects, uses, and protects information submitted through this website." /><main className={"interior-page [min-height:55vh] [padding-bottom:90px]"}>
    <section className={"page-intro [&_h1]:[margin:0_0_23px] [&_h1]:[font:400_clamp(37px,_4.7vw,_62px)/1.14_var(--serif)] [&_h1_em]:[font-weight:400] [max-width:900px] [margin:0_auto] [padding:96px_7vw_45px] [text-align:center] [&.section-kicker]:[margin-bottom:20px] [&_h1]:[margin-bottom:20px] [&>_p]:[max-width:620px] [&>_p]:[margin:0_auto] [&>_p]:[color:#69635a] [&>_p]:[font-size:15px] [&>_p]:[line-height:1.85] max-[640px]:[padding-top:70px]"}><div className={"section-kicker [font:400_10px_var(--mono)] [letter-spacing:.19em] [text-transform:uppercase] [margin-bottom:20px] [color:#887b64] [font-size:9px]"}>YOUR PRIVACY</div><h1>Privacy Policy</h1><p>Vinyl Wine Bar &amp; Shop respects your privacy. This policy explains how information submitted through this website is used.</p></section>
    <section className={"story-callout [width:min(760px,_86vw)] [margin:55px_auto] [padding:40px] [background:#ebe6dc] [text-align:center] [&_p]:[color:#625c52] [&_p]:[line-height:1.85] [&.button]:[margin-top:16px] max-[640px]:[padding:28px_20px]"}>
      <h2>Information you provide</h2><p>We may collect your name, email address, phone number, and the details you choose to include when you contact us, ask about Wine Club membership or tours, request a reservation or private event, submit a selector application, or sign up for updates. Selector applications may also include an uploaded photo.</p>
      <h2>How we use it</h2><p>We use submitted information to respond to requests, review applications, manage reservations and event inquiries, administer membership interest, and record consent for requested updates. This website does not take membership payments or confirm bookings; our team follows up directly.</p>
      <h2>Storage and service providers</h2><p>Form submissions are stored for access by authorized Vinyl administrators. Website hosting, database, file storage, and analytics providers may process information as needed to operate the site. We do not sell personal information or provide it to other businesses for their own marketing.</p>
      <h2>Analytics and external links</h2><p>This website uses Google Analytics to measure site visits. External websites and services linked from this site have their own privacy practices, which we do not control.</p>
      <h2>Retention and your choices</h2><p>We keep information for as long as it is needed to respond to or manage your request and for applicable business or legal needs. You may ask to access, correct, or delete information you submitted, or withdraw consent for updates, by emailing <a href="mailto:team@sipspinsavor.com">team@sipspinsavor.com</a>.</p>
      <h2>California residents</h2><p>California residents may have additional privacy rights under applicable law, including rights to request access to, correction of, or deletion of personal information. Contact us using the email above to make a request.</p>
      <p className={"fine-print [font-size:10px]"}>This policy describes the current website and is not legal advice. It should be reviewed and updated to reflect final hosting, newsletter, and other service-provider arrangements before launch.</p>
    </section>
  </main></Layout>;
}

function CmsPage() {
  const { slug } = useParams();
  const [page, setPage] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => {
    apiRequest(`/public/pages/${encodeURIComponent(slug)}`).then(setPage).catch((cause) => setError(cause.message));
  }, [slug]);
  if (!page) return error ? <NotFound /> : <Layout><main className={"interior-page [min-height:55vh] [padding-bottom:90px]"}><section className={"page-intro [&_h1]:[margin:0_0_23px] [&_h1]:[font:400_clamp(37px,_4.7vw,_62px)/1.14_var(--serif)] [&_h1_em]:[font-weight:400] [max-width:900px] [margin:0_auto] [padding:96px_7vw_45px] [text-align:center] [&.section-kicker]:[margin-bottom:20px] [&_h1]:[margin-bottom:20px] [&>_p]:[max-width:620px] [&>_p]:[margin:0_auto] [&>_p]:[color:#69635a] [&>_p]:[font-size:15px] [&>_p]:[line-height:1.85] max-[640px]:[padding-top:70px]"}><p>Loading page…</p></section></main></Layout>;
  const content = typeof page.content === "string" ? JSON.parse(page.content) : page.content;
  const imageUrl = content.heroImage || content.image;
  return <Layout><Seo title={page.title} description={page.metaDescription} /><main className={"interior-page [min-height:55vh] [padding-bottom:90px]"}>
    <section className={"page-intro [&_h1]:[margin:0_0_23px] [&_h1]:[font:400_clamp(37px,_4.7vw,_62px)/1.14_var(--serif)] [&_h1_em]:[font-weight:400] [max-width:900px] [margin:0_auto] [padding:96px_7vw_45px] [text-align:center] [&.section-kicker]:[margin-bottom:20px] [&_h1]:[margin-bottom:20px] [&>_p]:[max-width:620px] [&>_p]:[margin:0_auto] [&>_p]:[color:#69635a] [&>_p]:[font-size:15px] [&>_p]:[line-height:1.85] max-[640px]:[padding-top:70px]"}><div className={"section-kicker [font:400_10px_var(--mono)] [letter-spacing:.19em] [text-transform:uppercase] [margin-bottom:20px] [color:#887b64] [font-size:9px]"}>{content.eyebrow || "VINYL WINE BAR & SHOP"}</div><h1>{content.headline || page.title}</h1>{content.intro && <p>{content.intro}</p>}</section>
    {imageUrl && <img className={"page-image [display:block] [width:min(1100px,_86vw)] [max-height:510px] [margin:15px_auto_55px] [object-fit:cover]"} src={imageUrl} alt="" />}
    {content.body && <section className={"story-callout [width:min(760px,_86vw)] [margin:55px_auto] [padding:40px] [background:#ebe6dc] [text-align:center] [&_p]:[color:#625c52] [&_p]:[line-height:1.85] [&.button]:[margin-top:16px] max-[640px]:[padding:28px_20px]"}><p>{content.body}</p></section>}
    <section className={"story-callout [width:min(760px,_86vw)] [margin:55px_auto] [padding:40px] [background:#ebe6dc] [text-align:center] [&_p]:[color:#625c52] [&_p]:[line-height:1.85] [&.button]:[margin-top:16px] max-[640px]:[padding:28px_20px]"}><p>Have a question? We’d love to hear from you.</p><Link className={"button [min-height:48px] [display:inline-flex] [align-items:center] [justify-content:center] [gap:24px] [padding:0_21px] [border:1px_solid_transparent] [text-decoration:none] [font:500_10px_var(--mono)] [letter-spacing:.12em] [text-transform:uppercase] [cursor:pointer] [transition:background_.2s,_color_.2s,_border-color_.2s] [&_span]:[font-size:15px] [&:disabled]:[opacity:.6] [&:disabled]:[cursor:wait] button-dark [background:var(--ink)] [color:#f5f2ec8c] [&:hover]:[background:#4a3e2c]"} to="/contact-us/">Get in touch <span>→</span></Link></section>
  </main></Layout>;
}

function NotFound() {
  return <Layout><main className={"interior-page [min-height:55vh] [padding-bottom:90px]"}><section className={"page-intro [&_h1]:[margin:0_0_23px] [&_h1]:[font:400_clamp(37px,_4.7vw,_62px)/1.14_var(--serif)] [&_h1_em]:[font-weight:400] [max-width:900px] [margin:0_auto] [padding:96px_7vw_45px] [text-align:center] [&.section-kicker]:[margin-bottom:20px] [&_h1]:[margin-bottom:20px] [&>_p]:[max-width:620px] [&>_p]:[margin:0_auto] [&>_p]:[color:#69635a] [&>_p]:[font-size:15px] [&>_p]:[line-height:1.85] max-[640px]:[padding-top:70px]"}><div className={"section-kicker [font:400_10px_var(--mono)] [letter-spacing:.19em] [text-transform:uppercase] [margin-bottom:20px] [color:#887b64] [font-size:9px]"}>404</div><h1>That record isn't in the stack.</h1><p>Sorry, we couldn't find that page.</p><Link className={"button [min-height:48px] [display:inline-flex] [align-items:center] [justify-content:center] [gap:24px] [padding:0_21px] [border:1px_solid_transparent] [text-decoration:none] [font:500_10px_var(--mono)] [letter-spacing:.12em] [text-transform:uppercase] [cursor:pointer] [transition:background_.2s,_color_.2s,_border-color_.2s] [&_span]:[font-size:15px] [&:disabled]:[opacity:.6] [&:disabled]:[cursor:wait] button-dark [background:var(--ink)] [color:#f5f2ec8c] [&:hover]:[background:#4a3e2c]"} to="/">Back to Vinyl</Link></section></main></Layout>;
}

export default function App() {
  return <>
    <Analytics />
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/wine-club" element={<WineClubPage />} />
      <Route path="/wine-tours" element={<WineToursPage />} />
      <Route path="/gallery" element={<GalleryPage />} />
      <Route path="/events-and-reservations" element={<EventsAndReservationsPage />} />
      <Route path="/contact-us" element={<ContactPage />} />
      <Route path="/events/*" element={<CalendarPage />} />
      <Route path="/event/:slug" element={<EventPage />} />
      <Route path="/selector-registration" element={<SelectorPage />} />
      <Route path="/privacy-policy" element={<PrivacyPage />} />
      <Route path="/:slug" element={<CmsPage />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  </>;
}
