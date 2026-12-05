import { useEffect, useState } from "react";
import { Link, Route, Routes, useLocation, useParams } from "react-router-dom";
import { apiRequest, fallbackEvents } from "./api.js";
import { pages } from "./content.js";
import { tw } from "./tw.js";

const image = {
  hero: "https://sipspinsavor.com/wp-content/themes/vinyl-theme/images/hero-cheers.webp",
  logo: "https://sipspinsavor.com/wp-content/uploads/2026/06/vinyl-secondary-logo-gold.webp",
  system: "https://sipspinsavor.com/wp-content/themes/vinyl-theme/images/kenwood-speaker.webp",
  crowd: "https://sipspinsavor.com/wp-content/themes/vinyl-theme/images/gallery-patron.webp",
  wines: "https://sipspinsavor.com/wp-content/themes/vinyl-theme/images/gallery-wines.webp",
  pour: "https://sipspinsavor.com/wp-content/themes/vinyl-theme/images/gallery-pour.webp",
  privateEvent: "https://sipspinsavor.com/wp-content/themes/vinyl-theme/images/food-tostada.webp"
};
const hours = [
  ["Monday", "CLOSED"], ["Tuesday", "5pm to 9pm"], ["Wednesday", "5pm to 9pm"],
  ["Thursday", "5pm to 9pm"], ["Friday", "4pm to 11pm"], ["Saturday", "2pm to 11pm"], ["Sunday", "1pm to 9pm"]
];
const navigation = [
  ["WINE CLUB", "/wine-club/"], ["WINE TOURS", "/wine-tours"], ["HOST YOUR EVENT", "/events-and-reservations/"], ["CONTACT US", "/contact-us"]
];

function parseNavigation(value, fallback) {
  if (typeof value !== "string") return fallback;
  const links = value.split("\n").map((line) => {
    const [label, href] = line.split("|").map((part) => part.trim());
    const safeHref = href && (href.startsWith("/") && !href.startsWith("//") || /^https:\/\//i.test(href));
    return label && safeHref ? [label, href] : null;
  }).filter(Boolean);
  return links.length ? links : fallback;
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
  const { page } = usePage("home");
  const links = parseNavigation(page.content.navigation, navigation);
  return <header className={tw("site-header")}>
    <Link className={tw("brand")} to="/" aria-label="Vinyl Wine Bar & Shop home"><img src={image.logo} alt="Vinyl" /></Link>
    <button className={tw("menu-toggle")} type="button" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} onClick={() => setOpen(!open)}>{open ? "CLOSE" : "MENU"}</button>
    <nav className={tw(open ? "main-nav is-open" : "main-nav")} aria-label="Main navigation">
      {links.map(([label, href]) => href.startsWith("https://") ? <a key={href} href={href} target="_blank" rel="noreferrer" onClick={() => setOpen(false)}>{label}</a> : <Link key={href} to={href} onClick={() => setOpen(false)}>{label}</Link>)}
      <Link className={tw("nav-cta")} to="/#events" onClick={() => setOpen(false)}>WHAT'S ON</Link>
    </nav>
  </header>;
}

function Footer() {
  const { page } = usePage("home");
  const links = parseNavigation(page.content.footerNavigation, [["Selector Registration", "/selector-registration/"]]);
  return <footer className={tw("site-footer")}>
    <div className={tw("footer-brand")}>
      <Link to="/" aria-label="Vinyl home"><img src={image.logo} alt="Vinyl Wine Bar & Shop" /></Link>
      <p className={tw("tagline")}>Sip. Spin. Savor.</p>
      <p>2350 Saratoga St #166<br />Alameda, CA 94501<br />Plenty of FREE Street Parking</p>
    </div>
    <div><h2>Navigate</h2><Link to="/#events">Upcoming Events</Link><Link to="/#private">Private Events</Link>{parseNavigation(page.content.navigation, navigation).map(([label, href]) => href.startsWith("https://") ? <a key={href} href={href} target="_blank" rel="noreferrer">{label}</a> : <Link key={href} to={href}>{label}</Link>)}{links.map(([label, href]) => href.startsWith("https://") ? <a key={href} href={href} target="_blank" rel="noreferrer">{label}</a> : <Link key={href} to={href}>{label}</Link>)}</div>
    <div><h2>Follow</h2><a href="https://www.instagram.com/vinylwinebar" target="_blank" rel="noreferrer">Instagram</a><a href="https://www.facebook.com/vinylwinebar" target="_blank" rel="noreferrer">Facebook</a><a href="https://www.threads.com/@vinylwinebar" target="_blank" rel="noreferrer">Threads</a><a href="mailto:team@sipspinsavor.com">Email us</a></div>
    <div className={tw("footer-bottom")}><span>© {new Date().getFullYear()} Vinyl Wine Bar &amp; Shop · Alameda, CA</span><Link to="/privacy-policy/">Privacy policy</Link></div>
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
  return <section className={tw("events-section")} id="events">
    <div className={tw("section-kicker")}>WHAT'S ON</div>
    <h2>Upcoming <em>Events</em></h2>
    <p className={tw("member-note")}>RESERVATIONS FOR WINE CLUB MEMBERS ONLY</p>
    {error && <p className={tw("inline-notice")} role="status">Showing the latest published events. {error}</p>}
    {events.length ? <ul className={tw("event-list")}>{events.map((event) => {
      return <li key={event.slug}>
        <Link className={tw("event-row")} to={`/event/${event.slug}/`}>
          <span className={tw("event-date")}><strong>{venueDateTime(event.startAt, { day: "2-digit" })}</strong><small>{venueDateTime(event.startAt, { month: "short", weekday: "short" }).replace(",", " ·").toUpperCase()}</small></span>
          <span className={tw("event-name")}><strong>{event.title}</strong><small>{venueDateTime(event.startAt, { hour: "numeric", minute: "2-digit" })}{event.endAt ? ` to ${venueDateTime(event.endAt, { hour: "numeric", minute: "2-digit" })}` : ""}</small></span>
          <span className={tw("event-category")}>{event.category}</span><span className={tw("event-arrow")} aria-hidden="true">→</span>
        </Link>
      </li>;
    })}</ul> : <p className={tw("empty-events")}>New dates are on the way. Follow us for the next listening session.</p>}
    <div className={tw("events-foot")}><span>Showing upcoming events</span><Link to="/events/">View full calendar ↗</Link></div>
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
  return <section className={tw("newsletter")}>
    <div className={tw("section-kicker")}>A NOTE FROM THE BAR</div>
    <h2>Stay In <em>Touch</em></h2>
    <p>First pours, new arrivals, and upcoming listening sessions, straight to your inbox.</p>
    <form onSubmit={submit} className={tw("newsletter-form")}>
      <label>Name<input name="name" autoComplete="name" placeholder="Your name" maxLength="160" /></label>
      <label>Email<input name="email" type="email" autoComplete="email" placeholder="you@email.com" required maxLength="254" /></label>
      <label className={tw("consent")}><input name="consent" type="checkbox" required /><span>I agree to receive marketing emails. <Link to="/privacy-policy/">Privacy policy</Link></span></label>
      <button className={tw("button button-dark")} disabled={busy}>{busy ? "Sending…" : "Join the list"} <span aria-hidden="true">→</span></button>
      {status && <p className={tw("form-status")} role="status">{status}</p>}
    </form>
  </section>;
}

function InquiryForm({ type = "contact" }) {
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const isEvent = type === "private-event";
  const isReservation = type === "reservation";
  const isClub = type === "wine-club";
  const isTour = type === "wine-tour";
  const isSelector = type === "selector";
  const hasNames = isEvent || isReservation || isClub || isTour || isSelector;
  const heading = isEvent ? "Your Details" : isReservation ? "Request a Table" : isClub ? "Join the Wine Club" : isTour ? "Request Tour Information" : isSelector ? "Your Selector Application" : "Send a Message";
  async function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const email = String(data.get("email") || "").trim();
    if (!isEvent && !isReservation && !isClub && !isTour && !isSelector && email.toLowerCase() !== String(data.get("confirmEmail")).trim().toLowerCase()) {
      setStatus("The email addresses do not match.");
      return;
    }
    const name = isSelector
      ? `${data.get("artistName")} (${data.get("legalFirstName")} ${data.get("legalLastName")})`
      : hasNames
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
      message ||= `Wine tour information request: ${data.get("tourInterest")}`;
      details = { wineClubMember: data.get("wineClubMember"), tourInterest: data.get("tourInterest") };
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
    } catch (error) {
      setStatus(error.message);
    } finally { setBusy(false); }
  }
  return <form className={tw("inquiry-form")} onSubmit={submit}>
    <>
      <h3>{heading}</h3>
      {hasNames ? <>
      <div className={tw("field-pair")}>
        <label>First Name <b>(Required)</b><input name="firstName" required autoComplete="given-name" maxLength="80" placeholder="First" /></label>
        <label>Last Name <b>(Required)</b><input name="lastName" required autoComplete="family-name" maxLength="80" placeholder="Last" /></label>
      </div>
      </> : <label>Name <b>(Required)</b><input name="name" required autoComplete="name" maxLength="160" /></label>}
    </>
    <label>Email <b>(Required)</b><input name="email" type="email" required autoComplete="email" maxLength="254" /></label>
    {!hasNames && <label>Confirm Email<input name="confirmEmail" type="email" required /></label>}
    <label>Phone<input name="phone" type="tel" autoComplete="tel" maxLength="50" placeholder="(510) 000-0000" /></label>
    {isEvent && <>
      <div className={tw("field-pair")}>
        <label>Event Date<input name="eventDate" type="date" /></label>
        <label>Estimated Guest Count<input name="guestCount" type="number" min="1" max="500" /></label>
      </div>
      <label>Type of Event<select name="eventType" defaultValue=""><option value="">Select event type</option><option>Winemaker Dinner</option><option>Corporate Event</option><option>Birthday / Celebration</option><option>Wedding / Rehearsal</option><option>Brand Activation</option><option>Other</option></select></label>
    </>}
    {isReservation && <>
      <div className={tw("field-pair")}><label>Requested Date<input name="eventDate" type="date" required /></label><label>Party Size<input name="guestCount" type="number" min="1" max="20" required /></label></div>
      <label>Are you a Wine Club member?<select name="wineClubMember" required defaultValue=""><option value="">Choose one</option><option value="yes">Yes</option><option value="no">No</option></select></label>
      <label>Anything we should know?<textarea name="message" rows="3" maxLength="1000" /></label>
    </>}
    {isClub && <>
      <fieldset className={tw("choice-group")}><legend>Membership Tier <b>(Required)</b></legend>
        <label><input type="radio" name="membershipTier" value="The Novice — $69/month" required /><span><strong>The Novice · $69 / month</strong><small>Two bottles, one complimentary tasting, 5% off purchases, wine notes and music pairing, and monthly pickup party access.</small></span></label>
        <label><input type="radio" name="membershipTier" value="The Nostalgist — $149/month" /><span><strong>The Nostalgist · $149 / month</strong><small>Three bottles, two complimentary tastings, 10% off purchases, priority invitations, and monthly pickup party access.</small></span></label>
      </fieldset>
      <label>Bubbles Drop <select name="bubblesDrop" defaultValue="No"><option>No add-on</option><option>Yes — $63 / month</option></select></label>
      <fieldset className={tw("choice-group")}><legend>Wine Tour Interest</legend>{["France — September 1–8, 2026", "Lombardy & Piedmont, Italy — 2027", "Spain & Portugal — 2027", "Burgundy & Rhône — 2027"].map((tour) => <label key={tour}><input type="checkbox" name="tourInterest" value={tour} /><span>{tour}</span></label>)}</fieldset>
      <label>Anything you'd like us to know?<textarea name="message" rows="3" maxLength="1000" /></label>
    </>}
    {isTour && <>
      <label>Are you a Wine Club member?<select name="wineClubMember" required defaultValue=""><option value="">Choose one</option><option value="yes">Yes</option><option value="no">No</option></select></label>
      <label>Wine Tour Interest <select name="tourInterest" required defaultValue=""><option value="">Choose a tour</option><option>France — September 1–8, 2026</option><option>Burgundy &amp; Rhône — April 12–19, 2027</option><option>Loire, Cognac &amp; Bordeaux — September 1–7, 2027</option><option>Lombardy &amp; Piedmont, Italy — 2027</option></select></label>
      <label>Anything you'd like us to know?<textarea name="message" rows="3" maxLength="1200" /></label>
    </>}
    {isSelector && <>
      <section className={tw("form-section")}><h4>01 — Your Identity</h4>
        <label>Selector / DJ Name <b>(Required)</b><input name="artistName" required maxLength="120" /></label>
        <div className={tw("field-pair")}><label>Legal First Name <b>(Required)</b><input name="legalFirstName" required autoComplete="given-name" maxLength="80" /></label><label>Legal Last Name <b>(Required)</b><input name="legalLastName" required autoComplete="family-name" maxLength="80" /></label></div>
      </section>
      <section className={tw("form-section")}><h4>02 — Your Sound</h4>
        <label>Describe your selector style <b>(Required)</b><textarea name="style" required rows="3" maxLength="1000" /></label>
        <label>Describe the set or evening you'd bring to Vinyl <b>(Required)</b><textarea name="setDescription" required rows="4" maxLength="2000" /></label>
      </section>
      <section className={tw("form-section")}><h4>03 — Photo / Headshot</h4>
        <label>Headshot or press photo<input name="headshot" type="file" accept="image/jpeg,image/png" /><small>JPG or PNG · 2 MB max · Used for event promotion only.</small></label>
      </section>
      <section className={tw("form-section")}><h4>04 — Equipment Needs</h4>
        <fieldset className={tw("choice-group")}>
          <label><input type="checkbox" name="equipment" value="House Technics SL-1200 turntables" /><span>I'll use the house Technics SL-1200 turntables — vinyl only, 45s and 33s welcome.</span></label>
          <label><input type="checkbox" name="equipment" value="House mixer" /><span>I'll use the house mixer.</span></label>
          <label><input type="checkbox" name="equipment" value="Bringing own mixer" /><span>I'm bringing my own mixer — include make and model in notes.</span></label>
        </fieldset>
        <p className={tw("fine-print")}>If you use the house mixer, reconnect it exactly as found. Bring your own needles; replace the house needles before leaving. The setup you arrived to is the setup you leave behind.</p>
        <label>Other Equipment Notes<textarea name="equipmentNotes" rows="2" maxLength="500" /></label>
      </section>
      <section className={tw("form-section")}><h4>05 — Nights You're Interested In</h4>
        <p className={tw("fine-print")}>These are uptempo nights. We do not program hard rock, house, techno, country, or Christian and religious music.</p>
        <fieldset className={tw("choice-group")}>
          <label><input type="checkbox" name="nights" value="Fridays — uptempo soul, hip-hop, R&B, funk, reggae, disco" /><span>Fridays — Uptempo · Soul, Hip-Hop, R&amp;B, Funk, Reggae, Disco.</span></label>
          <label><input type="checkbox" name="nights" value="Saturdays — uptempo soul, hip-hop, R&B, funk, reggae, disco" /><span>Saturdays — Uptempo · Same vibe as Friday.</span></label>
          <label><input type="checkbox" name="nights" value="Sunday afternoons — jazz, soul, neo-soul, Brazilian" /><span>Sunday Afternoons — Uptempo with ease · Jazz, Soul, Neo-Soul, Brazilian.</span></label>
        </fieldset>
      </section>
      <section className={tw("form-section")}><h4>06 — Residency Interest</h4><label>Would you be interested in a residency?<select name="residency" required defaultValue=""><option value="">Choose one</option><option>Yes — I'm interested in a residency</option><option>No — one-time or occasional booking</option></select></label></section>
      <section className={tw("form-section")}><h4>07 — Links &amp; Affiliations</h4>
        <div className={tw("field-pair")}><label>Instagram<input name="instagram" type="url" placeholder="https://" /></label><label>TikTok<input name="tiktok" type="url" placeholder="https://" /></label></div>
        <label>Website / SoundCloud / Mixcloud<input name="website" type="url" placeholder="https://" /></label>
        <label>Crews, Collectives, Labels<input name="affiliations" maxLength="300" /></label>
        <label>Anything Else<textarea name="otherNotes" rows="3" maxLength="1000" /></label>
      </section>
      <section className={tw("form-section")}><h4>08 — Recording Consent</h4>
        <p className={tw("fine-print")}>Your set may be recorded for audio and video and used for promotion. Request removal any time at <a href="mailto:hello@vinylwinebar.com">hello@vinylwinebar.com</a>.</p>
        <label className={tw("check-label")}><input name="recordingConsent" type="checkbox" required /> I understand and consent to the recording policy.</label>
      </section>
      <section className={tw("form-section")}><h4>09 — Payment Preference</h4>
        <label>Preferred hourly rate (typically a 3-hour set) <b>(Required)</b><input name="hourlyRate" type="number" min="1" step="1" required /></label>
        <p className={tw("fine-print")}>A W9 is required before your first payout. Payment may occasionally arrive the following day.</p>
        <label>Payment Preference <b>(Required)</b><select name="paymentPreference" required defaultValue=""><option value="">Choose one</option><option>Zelle</option><option>Paper Check — allow up to 3 business days</option></select></label>
        <label>Zelle ID<input name="zelleId" maxLength="160" /></label>
        <a href="https://sipspinsavor.com/wp-content/uploads/2026/05/W9-VINYL-WINE-BAR.pdf" target="_blank" rel="noreferrer">Download W9 ↗</a>
      </section>
    </>}
    {!isReservation && !isClub && !isTour && !isSelector && <label>{isEvent ? "Tell us about your event" : "Comments"} <b>(Required)</b>
      <textarea name="message" rows="5" maxLength={isEvent ? 2000 : 600} required placeholder={isEvent ? "A little about what you're envisioning — vibe, format, any special requests." : "Please let us know what's on your mind."} />
    </label>}
    <button className={tw("button button-dark")} disabled={busy}>{busy ? "Sending…" : isEvent || isReservation ? "Send Inquiry" : isClub ? "Request Membership" : isTour ? "Request Information" : isSelector ? "Submit Application" : "Submit"} <span aria-hidden="true">→</span></button>
    {status && <p className={tw("form-status")} role="status">{status}</p>}
  </form>;
}

function HomePage() {
  const { page, error } = usePage("home");
  const content = page.content;
  return <Layout>
    <Seo title={page.title} description={page.metaDescription} />
    <LocalBusinessData />
    <main>
      {error && <p className={tw("inline-notice")} role="status">Displaying saved site content. The live content service is unavailable: {error}</p>}
      <section className={tw("home-hero")} style={{ backgroundImage: `linear-gradient(90deg, rgba(15,13,11,.72), rgba(15,13,11,.18)), url("${content.heroImage || image.hero}")` }}>
        <div className={tw("hero-content")}>
          <span className={tw("hero-location")}>{content.eyebrow}</span>
          <h1><em>{content.headline}</em><span>{content.subheadline}</span></h1>
          <p>{content.intro}</p>
          <span className={tw("hero-note")}>LO-FI LISTENING WINE BAR · ALAMEDA, CALIFORNIA</span>
          <span className={tw("parking-note")}>PLENTY OF FREE STREET PARKING</span>
          <div className={tw("hero-actions")}><a className={tw("button button-outline")} href="#events">Upcoming Events <span>↓</span></a><a className={tw("button button-gold")} href="#private">Host an Event <span>↗</span></a></div>
        </div>
        <span className={tw("scroll-cue")}>SCROLL TO SETTLE IN ↓</span>
      </section>
      <section className={tw("quick-facts")} aria-label="At a glance">
        <div><span>Find Us</span><strong>2350 Saratoga St #166<br />Alameda, CA 94501</strong><em>Alameda Point</em></div>
        <div><span>Parking</span><strong>Plenty of FREE<br />Street Parking</strong></div>
        <div><span>The System</span><strong>Kenwood KL-10000Z<br />Technics SL-1200</strong></div>
        <div><span>Reservations</span><strong>Wine Club<br />Members Only</strong></div>
      </section>
      <section className={tw("story-section")}>
        <img src={image.system} alt="Kenwood KL-10000Z speakers" loading="lazy" />
        <div className={tw("story-copy")}><div className={tw("section-kicker")}>OUR PHILOSOPHY</div><h2>{content.aboutHeading}</h2><p>{content.aboutText}</p><p>We are a vinyl listening wine bar. We have original Kenwood “Kabuki” style speakers imported directly from Japan. This is where wine and music collide.</p><span className={tw("tagline")}>Sip. Spin. Savor.</span></div>
        <div className={tw("hours-card")}><div className={tw("section-kicker")}>COME BY</div><h2>Hours</h2><table><tbody>{hours.map(([day, time]) => <tr key={day}><th scope="row">{day}</th><td>{time}</td></tr>)}</tbody></table><a href="https://maps.google.com/?q=2350+Saratoga+St+Alameda+CA+94501" target="_blank" rel="noreferrer">Get directions ↗</a></div>
      </section>
      <section className={tw("image-triptych")}>
        {[[image.crowd, "The Crowd", "Guests at Vinyl Wine Bar"], [image.wines, "The Selection", "Small producer wines at Vinyl"], [image.pour, "The Pour", "Wine service at Vinyl"]].map(([src, label, alt]) => <div key={label}><img src={src} alt={alt} loading="lazy" /><span>{label}</span></div>)}
      </section>
      <EventList />
      <Newsletter />
      <section className={tw("private-section")} id="private">
        <div className={tw("private-photo")} style={{ backgroundImage: `url("${image.privateEvent}")` }}><span>PRIVATE EVENTS<br /><em>“An intimate room built for the moments that matter.”</em></span></div>
        <div className={tw("private-copy")}><div className={tw("section-kicker")}>HOST YOUR NEXT EVENT</div><h2>The Room is <em>Yours</em></h2><p>Winemaker dinners, corporate gatherings, milestone celebrations. The Kabuki system, the wine program, and the room, all yours.</p><InquiryForm type="private-event" /></div>
      </section>
    </main>
  </Layout>;
}

function StoryPage({ slug, children }) {
  const { page, error } = usePage(slug);
  const content = page.content;
  return <Layout>
    <Seo title={page.title} description={page.metaDescription} />
    <main className={tw("interior-page")}>
      {error && <p className={tw("inline-notice")} role="status">Displaying saved site content. The live content service is unavailable: {error}</p>}
      <section className={tw("page-intro")}><div className={tw("section-kicker")}>{content.eyebrow}</div><h1>{content.headline}</h1><p>{content.intro}</p></section>
      {content.image && <img className={tw("page-image")} src={content.image} alt="" />}
      {children}
    </main>
  </Layout>;
}

function ContactPage() {
  return <StoryPage slug="contact-us"><section className={tw("contact-layout")}>
    <div className={tw("contact-details")}>
      <article><span>Location</span><p>2350 Saratoga St #166<br />Alameda, CA 94501</p><a href="https://maps.google.com/?q=2350+Saratoga+St+Alameda+CA+94501" target="_blank" rel="noreferrer">Get directions ↗</a></article>
      <article><span>Hours</span><p>Mon: CLOSED<br />Tue – Thu: 5pm – 9pm<br />Fri: 4pm – 11pm<br />Sat: 2pm – 11pm<br />Sun: 1pm – 9pm</p></article>
      <article><span>Email</span><a href="mailto:team@sipspinsavor.com">team@sipspinsavor.com</a></article>
      <article><span>Follow</span><p><a href="https://www.instagram.com/vinylwinebar" target="_blank" rel="noreferrer">Instagram ↗</a><br /><a href="https://www.facebook.com/vinylwinebar" target="_blank" rel="noreferrer">Facebook ↗</a></p></article>
    </div>
    <InquiryForm />
  </section></StoryPage>;
}

function WineClubPage() {
  return <StoryPage slug="wine-club">
    <section className={tw("club-benefits")}>
      {[["Ships Monthly", "Small & micro producers"], ["No Corkage", "$15 fee waived at the bar"], ["Access", "Private events & winemaker nights"], ["Pause Anytime", "No lock-in. Always flexible."]].map(([title, detail]) => <article key={title}><span>{title}</span><strong>{detail}</strong></article>)}
    </section>
    <section className={tw("club-tiers")} id="tiers"><div className={tw("section-kicker")}>MEMBERSHIP TIERS</div><h2>Find Your Pour</h2><p>Both tiers offer curated bottles from small and micro producers with a deep emphasis on Old World wines. Choose the depth that's right for you.</p>
      <div className={tw("tier-grid")}>
        <article className={tw("tier-card")}><span className={tw("section-kicker")}>THE NOVICE</span><h3>Every great collection starts somewhere.</h3><div className={tw("tier-price")}>$69 <small>/ month</small></div><p>Welcome to yours. Two handpicked bottles a month, a complimentary tasting, and a seat at a bar that feels like it was made for you.</p><ul><li>2 bottles every month</li><li>1 complimentary tasting every month</li><li>5% off glasses &amp; bottle purchases</li><li>$15 corkage fee waived</li><li>Detailed wine notes &amp; music pairing</li><li>Monthly pickup party access</li></ul><a href="#join" className={tw("button button-dark")}>Join The Novice <span>→</span></a></article>
        <article className={tw("tier-card featured-tier")}><span className={tw("section-kicker")}>MOST POPULAR · THE NOSTALGIST</span><h3>You're not just a member. You're part of Vinyl.</h3><div className={tw("tier-price")}>$149 <small>/ month</small></div><p>Three bottles, two tastings, and insider access that makes Vinyl your kind of place. For those who believe every bottle tells a story — and every month adds a chapter.</p><ul><li>3 bottles every month</li><li>2 complimentary tastings every month</li><li>10% off glasses &amp; bottle purchases</li><li>$15 corkage fee waived</li><li>Detailed wine notes &amp; music pairing</li><li>Priority invitations to private events &amp; winemaker dinners</li><li>Monthly pickup party access</li></ul><a href="#join" className={tw("button button-dark")}>Join The Nostalgist <span>→</span></a></article>
      </div>
    </section>
    <section className={tw("bubbles-drop")}><div><div className={tw("section-kicker")}>ADD-ON · ANY TIER</div><h2>Bubbles <em>Drop</em></h2><p>Each month our sommelier selects a single Champagne or sparkling wine from a grower, cooperative, or small house we believe in. Grower Champagnes, pét-nats from unexpected places, and bottles with a point of view.</p></div><div className={tw("tier-price")}>$63 <small>/ month</small></div></section>
    <section className={tw("membership-join")} id="join"><div><div className={tw("section-kicker")}>READY?</div><h2>Join the <em>Wine Club</em></h2><p>Tell us which membership you'd like and we'll be in touch to get you set up. Pause or cancel anytime.</p><p className={tw("fine-print")}>Our team will confirm your membership and shipping details with you.</p></div><InquiryForm type="wine-club" /></section>
    <div className={tw("club-tour-link")}><span>VINYL COMMUNITY</span><h2>Vinyl <em>Wine Tours</em></h2><p>Immersive, curated travel through the world's greatest wine regions.</p><Link to="/wine-tours/" className={tw("button button-dark")}>Explore Wine Tours <span>→</span></Link></div>
  </StoryPage>;
}

function WineToursPage() {
  return <StoryPage slug="wine-tours">
    <section className={tw("tour-overview")}><div className={tw("section-kicker")}>INAUGURAL JOURNEY</div><h2>Inaugural <em>France</em> Wine Tour</h2><p className={tw("tour-meta")}>September 1 – 8, 2026 · 8 Days · 4 Regions</p><p>This isn't a typical group tour. It's Vinyl in France. The ease, the quality, the people who make it feel right, set against some of the world's greatest wine regions. Private tastings, exceptional meals, 5-star boutique stays, and seamless logistics so you can simply show up and enjoy.</p><p>You'll be guided by our in-house Sommelier and Founder Chamaine, joined by special industry friends who open doors most people never get to walk through.</p>
      <div className={tw("tour-values")}><span>IMMERSIVE</span><span>CURATED</span><span>INTENTIONAL</span><span>5-STAR</span><span>ALL-INCLUSIVE</span></div>
      <h3>What's Included</h3><ul className={tw("included-list")}>{["5-star boutique accommodations", "All meals, daily breakfast to dinner", "Wine & Champagne with meals", "Private tastings at world-class producers", "Exclusive access not open to the public", "Private driver pickup at airport", "Dedicated French-speaking driver throughout", "All tasting fees & reservations", "Seamless luggage handling", "Surprise touches along the way"].map((item) => <li key={item}>{item}</li>)}</ul>
    </section>
    <section className={tw("itinerary")}><div className={tw("section-kicker")}>SEPTEMBER 2026 · ITINERARY</div><div className={tw("itinerary-grid")}>{[["Paris", "1 night", "A gentle start: arrive, settle in, and share a beautiful welcome dinner."], ["Champagne", "2 nights · Reims & Épernay", "Intimate visits to legendary Champagne houses and exceptional small producers."], ["Cognac", "1 night", "A special detour: personal time with producers and the art of distillation and aging."], ["Bordeaux", "3 nights", "Unhurried time in a world-class wine region, with château visits, tastings, and memorable meals."]].map(([place, nights, detail]) => <article key={place}><span>{nights}</span><h3>{place}</h3><p>{detail}</p></article>)}</div></section>
    <section className={tw("upcoming-tours")}><div className={tw("section-kicker")}>UPCOMING TRIPS</div><h2>Where we'll <em>go next</em></h2><div className={tw("tour-cards")}>{[["France — Paris, Loire, Cognac & Bordeaux", "September 1–8, 2026"], ["Lombardy & Piedmont, Italy", "2027 · Details coming soon"], ["Loire, Cognac & Bordeaux", "September 1–7, 2027 · 7 days"], ["Côtes du Rhône, Avignon & Provence", "April 12–19, 2027 · 8 days"]].map(([title, date]) => <article key={title}><h3>{title}</h3><p>{date}</p><a href="#inquire">Request details →</a></article>)}</div><p className={tw("fine-print")}>We travel in small groups, on purpose. Wine Club members get first access — always.</p></section>
    <section className={tw("tour-inquiry")} id="inquire"><div><div className={tw("section-kicker")}>TOURS INQUIRY</div><h2>Request <em>Information</em></h2><p>Tell us which trip or region interests you and our team will be in touch. Limited capacity on all tours; Wine Club members receive priority access.</p></div><InquiryForm type="wine-tour" /></section>
  </StoryPage>;
}

function EventsAndReservationsPage() {
  return <StoryPage slug="events-and-reservations">
    <section className={tw("reservation-intro")}><div className={tw("section-kicker")}>RESERVATIONS</div><h2>Book Your <em>Table</em></h2><p>Given our limited seating, reservations are for Wine Club members only. We kindly request that parties of four or more reserve in advance. Whether you're celebrating a special occasion or planning a night out, we'd love to have you.</p><InquiryForm type="reservation" /></section>
    <section className={tw("private-page-form")} id="private"><div className={tw("section-kicker")}>PRIVATE EVENTS</div><h2>Host Your <em>Gathering</em></h2><p>Whether you're planning a corporate gathering, birthday celebration, or an intimate night with friends, Vinyl offers a music-filled setting with curated wine selections, small bites, and an extensive vinyl collection.</p><InquiryForm type="private-event" /></section>
  </StoryPage>;
}

function SelectorPage() {
  return <StoryPage slug="selector-registration">
    <section className={tw("selector-intro")}><p>Complete this form to be considered for a booking at Vinyl. We review every submission and will be in touch when the right night comes up. You only need to fill this out once. We need your full legal name to issue payment, and a W9 is required before your first payout.</p></section>
    <section className={tw("single-form")}><InquiryForm type="selector" /></section>
    <section className={tw("selector-system")}><div className={tw("section-kicker")}>THE SYSTEM</div><h2>What you're playing on</h2><div className={tw("system-grid")}><article><h3>Speakers</h3><p>Kenwood KL-10000Z “Kabuki” — vintage Japanese hi-fi. Warm, wide, and unforgiving of lazy selections.</p></article><article><h3>Turntables</h3><p>Technics SL-1200. House decks are vinyl-only. No CDJs. No CDs.</p></article><article><h3>Format</h3><p>Vinyl only. 33s and 45s. Bring your crates or confirm use of the house collection in advance.</p></article><article><h3>The Room</h3><p>Intimate. The crowd listens. Selection is everything here.</p></article></div></section>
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
  return <div className={tw("month-grid")} aria-label="Monthly event calendar">
    {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((weekday) => <strong className={tw("month-weekday")} key={weekday}>{weekday}</strong>)}
    {cells.map((date, index) => <div className={tw(date ? "month-day" : "month-day empty")} key={`${date || "blank"}-${index}`}>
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
    <main className={tw("interior-page")}><section className={tw("page-intro")}><div className={tw("section-kicker")}>WHAT'S ON</div><h1>Upcoming <em>Events</em></h1><p>Vinyl selections, good bottles, and evenings worth staying out for.</p></section>
      <section className={tw("calendar-list")}>
        <nav className={tw("calendar-tabs")} aria-label="Event calendar views"><Link className={tw(view === "list" ? "selected" : "")} to="/events/list/">List</Link><Link className={tw(view === "month" ? "selected" : "")} to="/events/month/">Month</Link><Link className={tw(view === "day" ? "selected" : "")} to="/events/today/">Day</Link></nav>
        <div className={tw("calendar-actions")}><a href={googleCalendarUrl} target="_blank" rel="noreferrer">Google Calendar ↗</a><a href={webcalUrl}>Subscribe to calendar</a><a href={feedUrl}>Export .ics</a><a href={outlookUrl} target="_blank" rel="noreferrer">Outlook ↗</a></div>
        {view === "month" && <label className={tw("date-filter")}>Select month<input type="month" value={month} onChange={(event) => setMonth(event.target.value)} /></label>}
        {view === "day" && <label className={tw("date-filter")}>Select date<input type="date" value={day} onChange={(event) => setDay(event.target.value)} /></label>}
        {error && <p className={tw("inline-notice")} role="status">Displaying saved events. {error}</p>}
        {view === "month" ? <MonthGrid month={month} events={visibleEvents} /> : visibleEvents.length ? visibleEvents.map((event) => <Link key={event.slug} to={`/event/${event.slug}/`} className={tw("calendar-card")}><span>{venueDateTime(event.startAt, { month: "long", day: "numeric", weekday: "long" })}</span><h2>{event.title}</h2><p>{event.description}</p><small>{event.category} · {venueDateTime(event.startAt, { hour: "numeric", minute: "2-digit" })}{event.endAt ? ` to ${venueDateTime(event.endAt, { hour: "numeric", minute: "2-digit" })}` : ""}</small></Link>) : <p className={tw("empty-events")}>No events match this view. Try another date or check back for new dates.</p>}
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
  if (!event && loading) return <Layout><main className={tw("interior-page")}><section className={tw("page-intro")}><p>Loading event…</p></section></main></Layout>;
  if (!event) return <Layout><main className={tw("interior-page")}><section className={tw("page-intro")}><h1>Event not found</h1><p>{error || "This event may have passed or the address may be incorrect."}</p><Link className={tw("button button-dark")} to="/events/">View upcoming events</Link></section></main></Layout>;
  return <Layout><Seo title={`${event.title} · Vinyl Wine Bar & Shop`} description={event.description} /><main className={tw("interior-page")}><section className={tw("page-intro")}><div className={tw("section-kicker")}>{event.category}</div><h1>{event.title}</h1><p>{venueDateTime(event.startAt, { weekday: "long", month: "long", day: "numeric" })} · {venueDateTime(event.startAt, { hour: "numeric", minute: "2-digit" })}</p></section><section className={tw("event-detail")}><p>{event.description}</p><p>Reservations for Wine Club members only.</p><Link className={tw("button button-dark")} to="/wine-club/">Explore the Wine Club <span>→</span></Link></section></main></Layout>;
}

function PrivacyPage() {
  return <Layout><Seo title="Privacy Policy · Vinyl Wine Bar & Shop" description="How Vinyl Wine Bar & Shop collects, uses, and protects information submitted through this website." /><main className={tw("interior-page")}>
    <section className={tw("page-intro")}><div className={tw("section-kicker")}>YOUR PRIVACY</div><h1>Privacy Policy</h1><p>Vinyl Wine Bar &amp; Shop respects your privacy. This policy explains how information submitted through this website is used.</p></section>
    <section className={tw("story-callout")}>
      <h2>Information you provide</h2><p>We may collect your name, email address, phone number, and the details you choose to include when you contact us, ask about Wine Club membership or tours, request a reservation or private event, submit a selector application, or sign up for updates. Selector applications may also include an uploaded photo.</p>
      <h2>How we use it</h2><p>We use submitted information to respond to requests, review applications, manage reservations and event inquiries, administer membership interest, and record consent for requested updates. This website does not take membership payments or confirm bookings; our team follows up directly.</p>
      <h2>Storage and service providers</h2><p>Form submissions are stored for access by authorized Vinyl administrators. Website hosting, database, file storage, and analytics providers may process information as needed to operate the site. We do not sell personal information or provide it to other businesses for their own marketing.</p>
      <h2>Analytics and external links</h2><p>This website uses Google Analytics to measure site visits. External websites and services linked from this site have their own privacy practices, which we do not control.</p>
      <h2>Retention and your choices</h2><p>We keep information for as long as it is needed to respond to or manage your request and for applicable business or legal needs. You may ask to access, correct, or delete information you submitted, or withdraw consent for updates, by emailing <a href="mailto:team@sipspinsavor.com">team@sipspinsavor.com</a>.</p>
      <h2>California residents</h2><p>California residents may have additional privacy rights under applicable law, including rights to request access to, correction of, or deletion of personal information. Contact us using the email above to make a request.</p>
      <p className={tw("fine-print")}>This policy describes the current website and is not legal advice. It should be reviewed and updated to reflect final hosting, newsletter, and other service-provider arrangements before launch.</p>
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
  if (!page) return error ? <NotFound /> : <Layout><main className={tw("interior-page")}><section className={tw("page-intro")}><p>Loading page…</p></section></main></Layout>;
  const content = typeof page.content === "string" ? JSON.parse(page.content) : page.content;
  const imageUrl = content.heroImage || content.image;
  return <Layout><Seo title={page.title} description={page.metaDescription} /><main className={tw("interior-page")}>
    <section className={tw("page-intro")}><div className={tw("section-kicker")}>{content.eyebrow || "VINYL WINE BAR & SHOP"}</div><h1>{content.headline || page.title}</h1>{content.intro && <p>{content.intro}</p>}</section>
    {imageUrl && <img className={tw("page-image")} src={imageUrl} alt="" />}
    {content.body && <section className={tw("story-callout")}><p>{content.body}</p></section>}
    <section className={tw("story-callout")}><p>Have a question? We’d love to hear from you.</p><Link className={tw("button button-dark")} to="/contact-us/">Get in touch <span>→</span></Link></section>
  </main></Layout>;
}

function NotFound() {
  return <Layout><main className={tw("interior-page")}><section className={tw("page-intro")}><div className={tw("section-kicker")}>404</div><h1>That record isn't in the stack.</h1><p>Sorry, we couldn't find that page.</p><Link className={tw("button button-dark")} to="/">Back to Vinyl</Link></section></main></Layout>;
}

export default function App() {
  return <>
    <Analytics />
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/wine-club" element={<WineClubPage />} />
      <Route path="/wine-tours" element={<WineToursPage />} />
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
