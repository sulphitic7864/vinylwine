import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { request } from "./api.js";

const views = [
  ["overview", "Overview", "⌂"],
  ["pages", "Pages", "▤"],
  ["gallery", "Gallery", "▧"],
  ["events", "Events", "◷"],
  ["inquiries", "Inquiries", "✉"],
  ["subscribers", "Subscribers", "◎"]
];
const emptyEvent = { slug: "", title: "", startAt: "", endAt: "", category: "Selector Series", description: "", bookingUrl: "", published: true };

function Toast({ notification, onDismiss }) {
  if (!notification) return null;
  const isError = notification.type === "error";
  const isInfo = notification.type === "info";
  const tone = isError
    ? "border-[#e8c9c1] bg-[#fff4f1] text-[#8c3328]"
    : isInfo
      ? "border-[#dfd3b8] bg-[#fbf7eb] text-[#69522b]"
      : "border-[#c9dfce] bg-[#eff8f1] text-[#33573b]";

  return <div className={`fixed right-5 top-5 z-[200] flex w-[min(420px,90vw)] items-start gap-3 rounded-sm border px-4 py-3.5 shadow-[0_12px_35px_rgba(25,23,20,0.2)] ${tone}`} role={isError ? "alert" : "status"} aria-live={isError ? "assertive" : "polite"}>
    <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full border border-current font-mono text-[11px] font-bold" aria-hidden="true">{isError ? "!" : isInfo ? "i" : "✓"}</span>
    <p className="m-0 flex-1 pt-0.5 text-[12px] leading-[1.6]">{notification.message}</p>
    <button className="grid h-6 w-6 shrink-0 cursor-pointer place-items-center border-0 bg-transparent text-base opacity-70 transition hover:opacity-100" type="button" aria-label="Dismiss notification" onClick={onDismiss}>×</button>
  </div>;
}

function reportError(notify, setError, message) {
  setError(message);
  notify(message, "error");
}

function Login({ onLogin, notify }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  async function submit(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setError("");
    try {
      const result = await request("/admin/login", { method: "POST", body: JSON.stringify({ email: form.get("email"), password: form.get("password") }) });
      sessionStorage.setItem("vinyl-admin-token", result.token);
      onLogin(result.email);
      notify("Signed in successfully.");
    } catch (cause) {
      setError(cause.message);
      notify(cause.message, "error");
    } finally { setBusy(false); }
  }
  return <main className="grid min-h-screen place-items-center bg-[radial-gradient(circle_at_50%_30%,#353027,#171512_67%)] p-6">
    <form className="w-full max-w-[440px] border border-[#38352f] bg-[#211f1a] p-[46px] text-[#f5f2eb] max-[500px]:p-7" onSubmit={submit}>
      <div className="grid justify-items-start gap-1"><img className="h-8 w-[155px] object-contain object-left" src="/vinyl-logo-gold.webp" alt="Vinyl Wine Bar & Shop" /><span className="font-mono text-[8px] tracking-[0.21em] text-[#9e9788]">ADMINISTRATION</span></div>
      <p className="mt-[46px] font-mono text-[9px] uppercase tracking-[0.16em] text-[#9b875c]">WELCOME BACK</p><h1 className="my-2.5 font-display text-[42px] font-normal leading-[1.1]">Sign in</h1>
      <p className="mb-[27px] mt-0 text-[13px] leading-[1.7] text-[#b7b1a7]">Manage your pages, gallery images, events, and guest messages.</p>
      <label className="my-[18px] grid gap-2 text-[11px] font-semibold">Email address<input className="border-[#49463e] bg-[#191815] text-white" name="email" type="email" autoComplete="username" required /></label>
      <div className="my-[18px] grid gap-2 text-[11px] font-semibold">
        <label htmlFor="admin-password">Password</label>
        <div className="relative">
          <input id="admin-password" className="border-[#49463e] bg-[#191815] pr-16 text-white" name="password" type={showPassword ? "text" : "password"} autoComplete="current-password" required />
          <button type="button" className="absolute inset-y-0 right-1 px-3 font-mono text-[9px] uppercase tracking-[0.12em] text-[#c8b07c] hover:text-white" aria-label={showPassword ? "Hide password" : "Show password"} aria-controls="admin-password" aria-pressed={showPassword} onClick={() => setShowPassword((visible) => !visible)}>{showPassword ? "Hide" : "Show"}</button>
        </div>
      </div>
      {error && <p className="text-xs leading-relaxed text-[#a8392b]" role="alert">{error}</p>}
      <button className="mt-[13px] min-h-[46px] w-full cursor-pointer rounded-sm border border-transparent bg-[#d3b36c] px-4 text-[11px] font-semibold text-[#211c12] disabled:cursor-wait disabled:opacity-60" disabled={busy}>{busy ? "Signing in…" : "Sign in securely"}</button>
    </form>
  </main>;
}

function App() {
  const [token, setToken] = useState(sessionStorage.getItem("vinyl-admin-token"));
  const [email, setEmail] = useState("");
  const [active, setActive] = useState("overview");
  const [notification, setNotification] = useState(null);
  const notificationTimer = useRef(null);
  const [counts, setCounts] = useState({ pages: 0, gallery: 0, events: 0, inquiries: 0, subscribers: 0 });

  const notify = useCallback((message, type = "success") => {
    window.clearTimeout(notificationTimer.current);
    setNotification({ message, type });
    notificationTimer.current = window.setTimeout(() => setNotification(null), 5000);
  }, []);
  const dismissNotification = useCallback(() => {
    window.clearTimeout(notificationTimer.current);
    setNotification(null);
  }, []);

  const loadCounts = useCallback(async () => {
    try {
      const [pages, gallery, events, inquiries, subscribers] = await Promise.all([
        request("/admin/pages"), request("/admin/gallery"), request("/admin/events"), request("/admin/inquiries"), request("/admin/subscribers")
      ]);
      setCounts({
        pages: pages.length,
        gallery: gallery.reduce((total, section) => total + section.images.length, 0),
        events: events.length,
        inquiries: inquiries.filter((item) => item.status === "new").length,
        subscribers: subscribers.length
      });
    } catch (error) {
      notify(error.message, "error");
      if (!sessionStorage.getItem("vinyl-admin-token")) setToken("");
    }
  }, [notify]);

  useEffect(() => { if (token) loadCounts(); }, [token, loadCounts]);
  useEffect(() => () => window.clearTimeout(notificationTimer.current), []);

  function signOut() {
    sessionStorage.removeItem("vinyl-admin-token");
    setToken("");
    setEmail("");
    notify("Signed out.", "info");
  }

  if (!token) return <>
    <Login onLogin={(userEmail) => { setEmail(userEmail); setToken(sessionStorage.getItem("vinyl-admin-token")); }} notify={notify} />
    <Toast notification={notification} onDismiss={dismissNotification} />
  </>;

  return <div className="grid min-h-screen grid-cols-[248px_minmax(0,1fr)] max-[900px]:grid-cols-[190px_minmax(0,1fr)] max-[600px]:block">
    <aside className="sticky top-0 flex h-screen flex-col bg-[#191714] px-[17px] pb-[18px] pt-7 text-[#e8e3d8] max-[900px]:px-[10px] max-[900px]:pb-[15px] max-[900px]:pt-[23px] max-[600px]:static max-[600px]:h-auto max-[600px]:px-[14px] max-[600px]:pb-[9px] max-[600px]:pt-3">
      <div className="border-b border-[#39362f] px-3 pb-[30px] max-[900px]:px-2 max-[600px]:border-0 max-[600px]:px-1 max-[600px]:pb-2.5"><img className="h-6 w-[130px] object-contain object-left" src="/vinyl-logo-gold.webp" alt="Vinyl Wine Bar & Shop" /><span className="mt-1.5 block font-mono text-[7px] tracking-[0.21em] text-[#9e9788] max-[600px]:ml-2.5 max-[600px]:mt-0 max-[600px]:inline">ADMINISTRATION</span></div>
      <p className="mx-3 mb-[13px] mt-7 font-mono text-[8px] tracking-[0.16em] text-[#8e887c] max-[600px]:hidden">WORKSPACE</p>
      <nav className="grid gap-[5px] max-[600px]:flex max-[600px]:gap-1 max-[600px]:overflow-x-auto" aria-label="Admin navigation">{views.map(([key, label, icon]) => <button key={key} className={active === key ? "flex min-h-[42px] w-full cursor-pointer items-center gap-3 border-0 bg-[#302d26] px-3 text-left text-xs text-white max-[600px]:min-h-9 max-[600px]:w-auto max-[600px]:min-w-max max-[600px]:gap-1.5 max-[600px]:px-[9px] max-[600px]:text-[10px]" : "flex min-h-[42px] w-full cursor-pointer items-center gap-3 border-0 bg-transparent px-3 text-left text-xs text-[#bbb5a9] max-[600px]:min-h-9 max-[600px]:w-auto max-[600px]:min-w-max max-[600px]:gap-1.5 max-[600px]:px-[9px] max-[600px]:text-[10px]"} onClick={() => setActive(key)}><span className="w-[18px] text-base text-[#c8b07c] max-[600px]:text-[13px]">{icon}</span>{label}{key === "inquiries" && counts.inquiries > 0 && <b className="ml-auto rounded-full bg-[#d2ae62] px-[7px] py-[3px] text-[9px] text-[#201c14]">{counts.inquiries}</b>}</button>)}</nav>
      <div className="mt-auto border-t border-[#39362f] px-[10px] pt-[13px] max-[600px]:hidden"><a className="my-2.5 block cursor-pointer px-0.5 py-[7px] text-[11px] text-[#bcb5a8] no-underline" href={import.meta.env.VITE_WEBSITE_URL || "http://localhost:5173"} target="_blank" rel="noreferrer">↗ View website</a><button className="my-2.5 block cursor-pointer border-0 bg-transparent px-0.5 py-[7px] text-[11px] text-[#bcb5a8]" onClick={signOut}>↪ Sign out</button></div>
    </aside>
    <main className="min-w-0">
      <header className="flex h-[76px] items-center justify-between border-b border-line bg-white px-[5vw] max-[600px]:h-[61px] max-[600px]:px-4"><div className="grid gap-[5px]"><span className="font-mono text-[8px] uppercase tracking-[0.16em] text-[#9b875c]">VINYL WINE BAR &amp; SHOP</span><strong className="text-[13px]">{views.find(([key]) => key === active)?.[1]}</strong></div><div className="flex items-center gap-2.5 text-[11px] text-[#666158]"><span className="grid h-[31px] w-[31px] place-items-center rounded-full bg-[#eee8d8] font-bold text-[#74603b]">{(email || "A").slice(0, 1).toUpperCase()}</span></div></header>
      <section className="mx-auto max-w-[1440px] px-[5vw] pb-[70px] pt-[38px] max-[900px]:px-[3vw] max-[600px]:px-[14px] max-[600px]:pb-[45px] max-[600px]:pt-5">
        {active === "overview" && <Overview counts={counts} setActive={setActive} />}
        {active === "pages" && <Pages notify={notify} onChange={loadCounts} />}
        {active === "gallery" && <Gallery notify={notify} onChange={loadCounts} />}
        {active === "events" && <Events notify={notify} onChange={loadCounts} />}
        {active === "inquiries" && <Inquiries notify={notify} onChange={loadCounts} />}
        {active === "subscribers" && <Subscribers notify={notify} />}
      </section>
    </main>
    <Toast notification={notification} onDismiss={dismissNotification} />
  </div>;
}

function Overview({ counts, setActive }) {
  const cards = [
    ["Pages managed", counts.pages, "pages", "Manage pages", "▤"],
    ["Gallery images", counts.gallery, "gallery", "Manage gallery", "▧"],
    ["Published events", counts.events, "events", "Manage events", "◷"],
    ["New inquiries", counts.inquiries, "inquiries", "Review inquiries", "✉"],
    ["Email subscribers", counts.subscribers, "subscribers", "Manage subscribers", "◎"]
  ];

  return <>
    <div className="relative isolate overflow-hidden rounded-sm border border-[#e3dccd] bg-[#eee9dc] px-8 py-8 shadow-[0_8px_24px_rgba(54,47,35,0.06)] max-[600px]:px-5 max-[600px]:py-6">
      <div className="pointer-events-none absolute -right-12 -top-24 h-64 w-64 rounded-full border border-[#c8b78f]/45" aria-hidden="true">
        <div className="absolute inset-5 rounded-full border border-[#c8b78f]/45" />
        <div className="absolute inset-[43%] rounded-full bg-[#ba944b]/25" />
      </div>
      <div className="relative z-10 flex items-center justify-between gap-6 max-[600px]:flex-col max-[600px]:items-start">
        <div>
          <p className="mb-2 font-mono text-[9px] uppercase tracking-[0.18em] text-[#9b875c]">YOUR SPACE, YOUR SOUND</p>
          <h1 className="mb-2 font-display text-[36px] font-normal leading-tight text-[#302b22] max-[600px]:text-[29px]">Welcome to Vinyl.</h1>
          <p className="m-0 max-w-[500px] text-xs leading-[1.8] text-[#6f695e]">Keep your pages, gallery, calendar, and guest messages up to date.</p>
        </div>
        <a href={import.meta.env.VITE_WEBSITE_URL || "http://localhost:5173"} target="_blank" rel="noreferrer" className="inline-flex min-h-11 shrink-0 cursor-pointer items-center justify-center gap-3 rounded-sm border border-[#25211a] bg-[#25211a] px-5 text-[10px] font-semibold uppercase tracking-[0.1em] text-white shadow-sm transition hover:border-[#ba944b] hover:bg-[#ba944b] hover:text-[#201c15] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#ba944b]">
          View live site <span aria-hidden="true">↗</span>
        </a>
      </div>
    </div>
    <div className="my-6 grid grid-cols-5 gap-3 max-[1100px]:grid-cols-3 max-[600px]:grid-cols-2 max-[600px]:gap-2">
      {cards.map(([label, count, view, action, icon]) => <button
        key={label}
        onClick={() => setActive(view)}
        className="group grid min-h-[145px] cursor-pointer grid-rows-[auto_1fr_auto] justify-items-start rounded-sm border border-[#e5dfd3] border-t-2 border-t-[#c3a265] bg-white p-4 text-left text-[#39362f] shadow-[0_3px_12px_rgba(57,54,47,0.045)] transition duration-200 hover:-translate-y-0.5 hover:border-[#c5aa76] hover:bg-[#fdfbf7] hover:shadow-[0_8px_20px_rgba(57,54,47,0.1)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ba944b] max-[600px]:min-h-[124px] max-[600px]:p-3"
      >
        <span className="flex w-full items-start justify-between gap-2">
          <span className="text-[11px] leading-relaxed text-[#77736a]">{label}</span>
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-[#e6dece] bg-[#faf7f0] font-mono text-[13px] text-[#9b875c] transition-colors group-hover:border-[#d3bd8e] group-hover:bg-[#f1eadb]">{icon}</span>
        </span>
        <strong className="self-center font-display text-[34px] font-normal leading-none text-[#302b22] max-[600px]:text-[29px]">{count}</strong>
        <span className="flex w-full items-center justify-between gap-2 border-t border-[#eee9df] pt-2.5 text-[9px] font-medium uppercase tracking-[0.06em] text-[#8a7956]">
          {action}<span className="text-[13px] transition-transform group-hover:translate-x-1" aria-hidden="true">→</span>
        </span>
      </button>)}
    </div>
    <div className="flex gap-4 rounded-sm border border-[#e3dccd] border-l-4 border-l-[#ba944b] bg-[#f7f4ed] p-6 shadow-[0_4px_16px_rgba(54,47,35,0.04)] max-[600px]:gap-3 max-[600px]:p-4">
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-[#dfd3b8] bg-white text-[#9b7638]" aria-hidden="true">
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 3 19 6v5c0 4.5-2.8 7.7-7 10-4.2-2.3-7-5.5-7-10V6l7-3Z" />
          <path d="m9 12 2 2 4-4" />
        </svg>
      </span>
      <div>
        <p className="mb-1.5 font-mono text-[9px] uppercase tracking-[0.16em] text-[#9b875c]">A QUICK REMINDER</p>
        <h2 className="mb-2 font-display text-[23px] font-normal leading-snug text-[#302b22] max-[600px]:text-xl">Small updates, big atmosphere.</h2>
        <p className="m-0 max-w-[760px] text-[12px] leading-[1.8] text-[#77736a]">Changes to your content and event listings appear on the website as soon as you save. Guest submissions and mailing-list consent are available only to signed-in administrators.</p>
      </div>
    </div>
  </>;
}

function Pages({ notify, onChange }) {
  const [pages, setPages] = useState([]);
  const [selected, setSelected] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const refresh = useCallback(async () => {
    try {
      const rows = await request("/admin/pages");
      setPages(rows);
      if (selected) setSelected(rows.find((page) => page.slug === selected.slug) || selected);
    } catch (cause) { reportError(notify, setError, cause.message); }
  }, [selected, notify]);
  useEffect(() => { refresh(); }, []);
  const content = selected?.content || {};
  function updateContent(key, value) { setSelected((current) => ({ ...current, content: { ...current.content, [key]: value } })); }
  async function save(event) {
    event.preventDefault();
    if (!selected) return;
    setBusy(true);
    setError("");
    try {
      await request(`/admin/pages/${encodeURIComponent(selected.slug)}`, {
        method: "PUT",
        body: JSON.stringify({ title: selected.title, metaDescription: selected.metaDescription, content: selected.content })
      });
      notify("Page changes saved.");
      await refresh();
      onChange();
    } catch (cause) { reportError(notify, setError, cause.message); }
    finally { setBusy(false); }
  }
  async function uploadImage(file) {
    const data = new FormData();
    data.append("image", file);
    try {
      const result = await request("/admin/upload", { method: "POST", body: data });
      const imageKey = Object.prototype.hasOwnProperty.call(content, "heroImage") ? "heroImage" : "image";
      updateContent(imageKey, result.url);
      notify("Image uploaded. Save the page to publish it.");
    } catch (cause) { reportError(notify, setError, cause.message); }
  }
  async function deletePage() {
    if (!selected || selected.slug === "home" || !window.confirm(`Delete “${selected.title}”? This cannot be undone.`)) return;
    try {
      await request(`/admin/pages/${encodeURIComponent(selected.slug)}`, { method: "DELETE" });
      setSelected(null);
      notify("Page deleted.");
      await refresh();
      onChange();
    } catch (cause) { reportError(notify, setError, cause.message); }
  }
  const imageField = useMemo(() => Object.keys(content).find((key) => /image/i.test(key)), [content]);

  return <div className="grid grid-cols-[minmax(210px,0.7fr)_minmax(0,1.7fr)] items-start gap-[18px] max-[900px]:grid-cols-1">
    <div className="border border-[#ded8cc] bg-[#fbfaf7] px-3 py-[19px] max-[900px]:flex max-[900px]:flex-wrap max-[900px]:gap-[5px] max-[600px]:p-4"><div className="mb-5 flex items-center justify-between gap-[15px] border-b border-[#e9e4da] pb-4 max-[900px]:w-full max-[900px]:px-[7px]"><div><p className="mb-[7px] font-mono text-[9px] uppercase tracking-[0.16em] text-[#9b875c]">SITE CONTENT</p><h2 className="m-0 font-display text-[25px] font-normal">All pages</h2></div><span className="font-mono text-[9px] text-[#8b8170]">{pages.length} total</span></div>
      {pages.map((page) => <button key={page.slug} aria-pressed={selected?.slug === page.slug} className={selected?.slug === page.slug ? "my-1 grid w-full cursor-pointer gap-[5px] border-0 border-l-[3px] border-l-[#ba944b] bg-[#f2ead8] p-3 text-left transition-colors max-[900px]:w-auto max-[900px]:min-w-[135px]" : "my-1 grid w-full cursor-pointer gap-[5px] border-0 border-l-[3px] border-l-transparent bg-transparent p-3 text-left transition-colors hover:border-l-[#ba944b] hover:bg-[#f5f2eb] max-[900px]:w-auto max-[900px]:min-w-[135px]"} onClick={() => { setSelected(page); setError(""); }}><span className="text-[11px] font-semibold">{page.title}</span><small className="font-mono text-[9px] text-[#888277]">/{page.slug === "home" ? "" : `${page.slug}/`}</small></button>)}
      <button className="mx-[6px] my-3 min-h-10 w-[calc(100%_-_12px)] cursor-pointer rounded-sm border border-[#cdbb92] bg-[#fffdf8] px-4 text-[11px] font-semibold text-[#5b4b2c] transition-colors hover:bg-[#f3eddf] max-[900px]:w-auto" onClick={() => { setSelected({ slug: "", title: "", metaDescription: "", content: { headline: "", intro: "" } }); setError(""); }}>+ Add a page</button>
    </div>
    <div className="flex min-w-0 min-h-[560px] flex-col border border-[#ded8cc] bg-white p-[25px] max-[900px]:min-h-[420px] max-[600px]:min-h-[340px] max-[600px]:p-4"><div className="mb-5 flex items-center justify-between gap-[15px] border-b border-[#eee9df] pb-4"><div><p className="mb-[7px] font-mono text-[9px] uppercase tracking-[0.16em] text-[#9b875c]">PAGE EDITOR</p><h2 className="m-0 font-display text-[25px] font-normal">{selected ? selected.title || "New page" : "Choose a page"}</h2></div></div>
      {!selected ? <div className="grid flex-1 content-center justify-items-center gap-3 px-5 py-10 text-center">
        <span className="grid h-12 w-12 place-items-center border border-[#e7dfce] bg-[#f8f5ed] font-mono text-lg text-[#9b875c]" aria-hidden="true">▤</span>
        <p className="m-0 max-w-[300px] text-[12px] leading-[1.8] text-[#77736a]">Select a page from the list to edit its website content, or add a page to get started.</p>
      </div> : <form onSubmit={save} className="grid gap-0">
        {selected.slug === "" && <label className="my-[15px] grid gap-2 text-[11px] font-semibold">URL slug<input value={selected.slug} onChange={(event) => setSelected({ ...selected, slug: event.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-") })} placeholder="our-story" required pattern="[a-z0-9-]+" /></label>}
        <label className="my-[15px] grid gap-2 text-[11px] font-semibold">Page title<input value={selected.title} onChange={(event) => setSelected({ ...selected, title: event.target.value })} maxLength="200" required /></label>
        <label className="my-[15px] grid gap-2 text-[11px] font-semibold">Search description<textarea value={selected.metaDescription || ""} onChange={(event) => setSelected({ ...selected, metaDescription: event.target.value })} maxLength="320" rows="2" /></label>
        {Object.entries(content).map(([key, value]) => <label className="my-[15px] grid gap-2 text-[11px] font-semibold" key={key}>{key === "navigation" || key === "footerNavigation" ? `${key === "navigation" ? "Main menu" : "Footer menu"} links (one per line: Label|/path)` : key.replace(/([A-Z])/g, " $1").replace(/^./, (letter) => letter.toUpperCase())}
          {/intro|text|heading|headline|description|navigation/i.test(key) ? <textarea value={typeof value === "string" ? value : JSON.stringify(value)} onChange={(event) => updateContent(key, event.target.value)} rows={key.toLowerCase().includes("text") || key.toLowerCase().includes("intro") || key.toLowerCase().includes("navigation") ? 4 : 2} /> : <input value={typeof value === "string" ? value : JSON.stringify(value)} onChange={(event) => updateContent(key, event.target.value)} />}
        </label>)}
        {imageField && <label className="my-[15px] grid gap-2 border border-dashed border-[#c9c4b8] bg-[#faf9f6] p-[14px] text-[10px] font-semibold text-[#797367]">Replace page image (JPG, PNG, WebP · 5 MB max)<input className="border-0 bg-transparent py-[5px]" type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => event.target.files?.[0] && uploadImage(event.target.files[0])} /></label>}
        {error && <p className="text-xs leading-relaxed text-[#a8392b]" role="alert">{error}</p>}
        <div className="mt-5 flex items-center gap-2.5"><button className="min-h-10 cursor-pointer rounded-sm border border-transparent bg-ink px-4 text-[11px] font-semibold text-white disabled:cursor-wait disabled:opacity-60" disabled={busy}>{busy ? "Saving…" : "Save page"}</button>{selected.slug && selected.slug !== "home" && <button className="min-h-10 cursor-pointer rounded-sm border border-[#efd0c9] bg-white px-4 text-[11px] font-semibold text-[#9b3b2a]" type="button" onClick={deletePage}>Delete page</button>}</div>
      </form>}
    </div>
  </div>;
}

function galleryPreviewSource(src) {
  if (!src.startsWith("https://sipspinsavor.com/wp-content/uploads/")) return src;
  const url = new URL(src);
  url.searchParams.set("adminPreview", "1");
  return url.href;
}

const gallerySelectClass = "w-full appearance-none rounded-sm border border-[#d1c4aa] bg-[#fcfaf5] px-3 py-2.5 pr-9 text-xs font-medium text-[#514b40] shadow-sm transition focus:border-[#ba944b] focus:outline-none focus:ring-2 focus:ring-[#ba944b]/20";
const galleryUploadLabelClass = "group grid cursor-pointer justify-items-center gap-2 rounded-sm border border-dashed border-[#cdbb92] bg-[#faf7ef] p-2 text-center transition-colors hover:border-[#ba944b] hover:bg-[#f3eddf] focus-within:border-[#ba944b] focus-within:ring-2 focus-within:ring-[#ba944b]/20";
const galleryFileInputClass = "w-full max-w-full cursor-pointer text-[9px] font-normal text-[#514b40] file:cursor-pointer file:rounded-sm file:border-0 file:bg-[#e8dfcb] file:px-2 file:py-1 file:text-[9px] file:font-semibold file:text-[#514b40] hover:file:bg-[#ded1b5]";

function GalleryUploadIcon() {
  return <svg className="h-5 w-5 text-[#9b7638]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 15.5V4m0 0L7.5 8.5M12 4l4.5 4.5" />
    <path d="M5 14.5v4A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5v-4" />
  </svg>;
}

function GalleryModal({ title, onClose, children }) {
  const dialogRef = useRef(null);
  useEffect(() => {
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const focusable = () => Array.from(dialogRef.current?.querySelectorAll("button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled)") || []);
    (dialogRef.current?.querySelector("[data-autofocus]") || focusable()[0])?.focus();
    function handleKeyDown(event) {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== "Tab") return;
      const elements = focusable();
      if (!elements.length) return;
      if (event.shiftKey && document.activeElement === elements[0]) {
        event.preventDefault();
        elements[elements.length - 1].focus();
      } else if (!event.shiftKey && document.activeElement === elements[elements.length - 1]) {
        event.preventDefault();
        elements[0].focus();
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
      if (previousFocus instanceof HTMLElement) previousFocus.focus();
    };
  }, []);

  return <div className="fixed inset-0 z-[100] grid place-items-center overflow-y-auto bg-[#191714]/70 p-4 backdrop-blur-[2px]" onMouseDown={(event) => {
    if (event.target === event.currentTarget) onClose();
  }}>
    <section ref={dialogRef} className="my-auto w-full max-w-[620px] overflow-hidden rounded-md border border-[#cdbb92] bg-[#f7f3e8] shadow-[0_24px_70px_rgba(0,0,0,0.32)]" role="dialog" aria-modal="true" aria-labelledby="gallery-modal-title">
      <header className="flex items-center justify-between gap-4 border-b border-[#e1d8c6] border-t-2 border-t-[#ba944b] px-6 py-4 max-[500px]:px-4">
        <h2 className="m-0 font-display text-[25px] font-normal text-[#302b22]" id="gallery-modal-title">{title}</h2>
        <button className="grid h-9 w-9 cursor-pointer place-items-center border border-[#d5c9b2] bg-white text-lg text-[#514b40] transition-colors hover:bg-[#eee8da]" type="button" aria-label="Close dialog" onClick={onClose}>×</button>
      </header>
      {children}
    </section>
  </div>;
}

function Gallery({ notify, onChange }) {
  const [sections, setSections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [uploadingId, setUploadingId] = useState("");
  const [error, setError] = useState("");
  const [newImage, setNewImage] = useState(null);
  const [newImageError, setNewImageError] = useState("");
  const [uploadingNewImage, setUploadingNewImage] = useState(false);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [movement, setMovement] = useState(null);
  const movementTimer = useRef(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const result = await request("/admin/gallery");
      if (!Array.isArray(result)) throw new Error("The gallery response was invalid.");
      setSections(result);
      setError("");
    } catch (cause) {
      reportError(notify, setError, cause.message);
    } finally {
      setLoading(false);
    }
  }, [notify]);
  useEffect(() => { refresh(); }, [refresh]);
  useEffect(() => () => window.clearTimeout(movementTimer.current), []);

  function updateImage(sectionTitle, imageId, updates) {
    setSections((current) => current.map((section) => section.title === sectionTitle
      ? { ...section, images: section.images.map((image) => image.id === imageId ? { ...image, ...updates } : image) }
      : section));
  }

  function addImage(sectionTitle) {
    setNewImage({ id: crypto.randomUUID(), src: "", alt: "", section: sectionTitle });
    setNewImageError("");
  }

  function saveNewImage(event) {
    event.preventDefault();
    if (!newImage?.src.trim() || !newImage.alt.trim()) {
      const message = "Add an image URL and descriptive alt text.";
      setNewImageError(message);
      notify(message, "error");
      return;
    }
    const { id, src, alt, section: sectionTitle } = newImage;
    setSections((current) => current.map((section) => section.title === sectionTitle
      ? { ...section, images: [...section.images, { id, src: src.trim(), alt: alt.trim() }] }
      : section));
    setNewImage(null);
    notify("Image added to the draft. Save the gallery to publish it.");
  }

  async function uploadNewImage(file) {
    const data = new FormData();
    data.append("image", file);
    setUploadingNewImage(true);
    setNewImageError("");
    try {
      const result = await request("/admin/upload", { method: "POST", body: data });
      setNewImage((current) => current ? { ...current, src: result.url } : current);
      notify("Image uploaded. Save the gallery to publish it.");
    } catch (cause) {
      setNewImageError(cause.message);
      notify(cause.message, "error");
    } finally {
      setUploadingNewImage(false);
    }
  }

  function moveImage(sectionTitle, imageId, destination) {
    if (sectionTitle === destination) return;
    setSections((current) => {
      const source = current.find((section) => section.title === sectionTitle);
      const image = source?.images.find((item) => item.id === imageId);
      if (!image) return current;
      return current.map((section) => {
        if (section.title === sectionTitle) return { ...section, images: section.images.filter((item) => item.id !== imageId) };
        if (section.title === destination) return { ...section, images: [...section.images, image] };
        return section;
      });
    });
  }

  function reorderImage(sectionTitle, index, offset) {
    const section = sections.find((item) => item.title === sectionTitle);
    const image = section?.images[index];
    if (!image) return;
    window.clearTimeout(movementTimer.current);
    setMovement({ id: image.id, direction: offset < 0 ? "up" : "down" });
    movementTimer.current = window.setTimeout(() => setMovement(null), 650);
    setSections((current) => current.map((section) => {
      if (section.title !== sectionTitle) return section;
      const nextIndex = index + offset;
      if (nextIndex < 0 || nextIndex >= section.images.length) return section;
      const images = [...section.images];
      [images[index], images[nextIndex]] = [images[nextIndex], images[index]];
      return { ...section, images };
    }));
  }

  function confirmRemoveImage() {
    if (!pendingDelete) return;
    const { sectionTitle, image } = pendingDelete;
    setSections((current) => current.map((section) => section.title === sectionTitle
      ? { ...section, images: section.images.filter((item) => item.id !== image.id) }
      : section));
    setPendingDelete(null);
    notify("Image removed from the draft. Save the gallery to publish the change.");
  }

  async function uploadImage(sectionTitle, imageId, file) {
    const data = new FormData();
    data.append("image", file);
    setUploadingId(imageId);
    setError("");
    try {
      const result = await request("/admin/upload", { method: "POST", body: data });
      updateImage(sectionTitle, imageId, { src: result.url });
      notify("Image uploaded. Save the gallery to publish it.");
    } catch (cause) {
      reportError(notify, setError, cause.message);
    } finally {
      setUploadingId("");
    }
  }

  async function save(event) {
    event.preventDefault();
    if (sections.some((section) => section.images.some((image) => !image.src.trim() || !image.alt.trim()))) {
      reportError(notify, setError, "Every gallery image needs an image URL and descriptive alt text before saving.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await request("/admin/gallery", { method: "PUT", body: JSON.stringify({ gallerySections: sections }) });
      notify("Gallery saved and published.");
      await refresh();
      onChange();
    } catch (cause) {
      reportError(notify, setError, cause.message);
    } finally {
      setBusy(false);
    }
  }

  const imageCount = sections.reduce((total, section) => total + section.images.length, 0);
  return <div className="border border-line bg-white p-[25px] max-[600px]:p-4">
    <div className="mb-5 flex items-center justify-between gap-4 border-b border-[#eee9df] pb-4 max-[600px]:items-start">
      <div><p className="mb-[7px] font-mono text-[9px] uppercase tracking-[0.16em] text-[#9b875c]">SITE PHOTOGRAPHY</p><h2 className="m-0 font-display text-[25px] font-normal">Gallery images</h2><p className="mt-2 text-xs text-[#77736a]">{imageCount} images · Add, edit, reorder, move, or remove photos.</p></div>
      <button className="min-h-9 cursor-pointer border border-[#ddd9d0] bg-white px-3 text-[10px] font-semibold capitalize text-[#39362f]" type="button" onClick={refresh} disabled={loading}>Refresh</button>
    </div>
    <p className="mb-5 text-[11px] leading-[1.7] text-[#77736a]">Upload JPG, PNG, or WebP images up to 5 MB, or add an image URL. Changes appear on the website after saving.</p>
    {error && <p className="mb-4 text-xs leading-relaxed text-[#a8392b]" role="alert">{error}</p>}
    {loading ? <p className="p-8 text-center text-xs text-[#77736a]">Loading gallery…</p> : <form onSubmit={save} className="grid gap-5">
      {sections.map((section) => <section key={section.title} className="rounded-sm border border-[#d9cdb6] bg-[#f5f0e5] p-4 max-[600px]:p-3">
        <div className="mb-4 flex items-center justify-between gap-3 border-b border-[#e9e4da] pb-3">
          <div><h3 className="m-0 font-display text-xl font-normal text-[#39362f]">{section.title}</h3><span className="mt-1 block font-mono text-[9px] text-[#8b8170]">{section.images.length} images</span></div>
          <button className="min-h-9 cursor-pointer border border-[#cdbb92] bg-white px-3 text-[10px] font-semibold capitalize text-[#5b4b2c] transition-colors hover:bg-[#f3eddf]" type="button" onClick={() => addImage(section.title)}>+ Add image</button>
        </div>
        <div className="grid gap-3">
          {section.images.map((image, index) => {
            const isMoving = movement?.id === image.id;
            const movementClass = isMoving
              ? movement.direction === "up"
                ? "-translate-y-1 scale-[1.01] ring-2 ring-[#ba944b]"
                : "translate-y-1 scale-[1.01] ring-2 ring-[#ba944b]"
              : "";
            return <article key={image.id} className={`grid grid-cols-[150px_minmax(0,1fr)] gap-4 overflow-visible rounded-md border border-[#d1c4aa] border-t-2 border-t-[#c3a265] bg-white p-3 shadow-[0_4px_14px_rgba(57,54,47,0.1)] transition-all duration-300 ease-out hover:shadow-[0_8px_22px_rgba(57,54,47,0.15)] max-[700px]:grid-cols-1 ${movementClass}`}>
              <div className="grid content-start gap-2">
                <div className="relative">
                  {image.src
                    ? <img className="h-[120px] w-full rounded-sm border border-[#d9d0c2] bg-[#eeeae1] object-cover shadow-sm max-[700px]:h-[180px]" src={galleryPreviewSource(image.src)} alt={image.alt} referrerPolicy="no-referrer" />
                    : <div className="grid h-[120px] place-items-center bg-[#eeeae1] text-[10px] text-[#77736a] max-[700px]:h-[180px]">Image preview</div>}
                  {isMoving && <span className="absolute right-2 top-2 rounded-sm bg-[#211f1a]/90 px-2 py-1 font-mono text-[9px] uppercase tracking-[.08em] text-[#f5f2eb]" aria-live="polite">
                    Moved {movement.direction === "up" ? "Up ↑" : "Down ↓"}
                  </span>}
                </div>
                <label className={`${galleryUploadLabelClass} ${uploadingId === image.id ? "cursor-wait opacity-70" : ""}`}>
                  <span className="text-[9px] font-semibold capitalize tracking-[.04em] text-[#635433]">{uploadingId === image.id ? "Uploading image…" : "Upload replacement image"}</span>
                  <GalleryUploadIcon />
                  <input className={galleryFileInputClass} type="file" accept="image/jpeg,image/png,image/webp" disabled={uploadingId === image.id} onChange={(event) => {
                    const file = event.target.files?.[0];
                    if (file) uploadImage(section.title, image.id, file);
                    event.target.value = "";
                  }} />
                </label>
              </div>
              <div className="grid min-w-0 content-start gap-3">
              <label className="grid gap-1.5 text-[10px] font-semibold text-[#514b40]">Image URL
                <input className="w-full text-xs font-normal" type="url" value={image.src} onChange={(event) => updateImage(section.title, image.id, { src: event.target.value })} placeholder="https://example.com/image.jpg" />
              </label>
              <label className="grid gap-1.5 text-[10px] font-semibold text-[#514b40]">Alt text
                <input className="w-full text-xs font-normal" value={image.alt} maxLength="300" onChange={(event) => updateImage(section.title, image.id, { alt: event.target.value })} placeholder="Describe this image" />
              </label>
              <label className="grid gap-1.5 text-[10px] font-semibold text-[#514b40]">Collection
                <div className="relative">
                  <select className={gallerySelectClass} value={section.title} onChange={(event) => moveImage(section.title, image.id, event.target.value)}>{sections.map(({ title }) => <option key={title} value={title}>{title}</option>)}</select>
                  <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#9b875c]" aria-hidden="true">⌄</span>
                </div>
              </label>
              <div className="flex flex-wrap items-center gap-3 border-t border-[#eee9df] pt-2">
                <button className="cursor-pointer border-0 bg-transparent p-1 text-[10px] capitalize text-[#53462b] disabled:cursor-not-allowed disabled:opacity-40" type="button" aria-label={`Move ${image.alt || "image"} up`} disabled={index === 0} onClick={() => reorderImage(section.title, index, -1)}>Move up ↑</button>
                <button className="cursor-pointer border-0 bg-transparent p-1 text-[10px] capitalize text-[#53462b] disabled:cursor-not-allowed disabled:opacity-40" type="button" aria-label={`Move ${image.alt || "image"} down`} disabled={index === section.images.length - 1} onClick={() => reorderImage(section.title, index, 1)}>Move down ↓</button>
                <button className="cursor-pointer border-0 bg-transparent p-1 text-[10px] capitalize text-[#a8392b]" type="button" onClick={() => setPendingDelete({ sectionTitle: section.title, image })}>Remove image</button>
              </div>
              </div>
            </article>;
          })}
          {!section.images.length && <p className="m-0 py-5 text-center text-xs text-[#77736a]">No images in this collection. Add one to get started.</p>}
        </div>
      </section>)}
      <div className="flex items-center gap-3"><button className="min-h-10 cursor-pointer border border-transparent bg-ink px-4 text-[11px] font-semibold capitalize text-white disabled:cursor-wait disabled:opacity-60" disabled={busy || Boolean(uploadingId)}>{busy ? "Saving…" : "Save gallery"}</button>{busy && <span className="text-[10px] text-[#77736a]">Publishing your changes…</span>}</div>
    </form>}
    {newImage && <GalleryModal title="Add Gallery Image" onClose={() => setNewImage(null)}>
      <form className="grid gap-4 p-6 max-[500px]:p-4" onSubmit={saveNewImage}>
        <p className="m-0 text-[11px] leading-[1.7] text-[#77736a]">Add a photo and its details. It will be published when you save the gallery.</p>
        <div className="grid grid-cols-[150px_minmax(0,1fr)] items-start gap-4 max-[600px]:grid-cols-1">
          <div className="grid content-start gap-2">
            <div className="relative">
              {newImage.src
                ? <img className="h-[120px] w-full rounded-sm border border-[#d9d0c2] bg-[#eeeae1] object-cover shadow-sm max-[600px]:h-[180px]" src={galleryPreviewSource(newImage.src)} alt={newImage.alt || "New gallery image preview"} referrerPolicy="no-referrer" />
                : <div className="grid h-[120px] place-items-center rounded-sm border border-[#d9d0c2] bg-[#eeeae1] text-[10px] text-[#77736a] max-[600px]:h-[180px]">Image preview</div>}
            </div>
            <label className={`${galleryUploadLabelClass} ${uploadingNewImage ? "cursor-wait opacity-70" : ""}`}>
              <span className="text-[9px] font-semibold capitalize tracking-[.04em] text-[#635433]">{uploadingNewImage ? "Uploading image…" : "Upload image"}</span>
              <GalleryUploadIcon />
              <input className={galleryFileInputClass} type="file" accept="image/jpeg,image/png,image/webp" disabled={uploadingNewImage} onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) uploadNewImage(file);
                event.target.value = "";
              }} />
            </label>
            <span className="text-center text-[9px] text-[#857a66]">JPG, PNG, or WebP · 5 MB max</span>
          </div>
          <div className="grid min-w-0 content-start gap-3">
            <label className="grid gap-1.5 text-[10px] font-semibold text-[#514b40]">Image URL
              <input data-autofocus className="w-full text-xs font-normal" type="url" required value={newImage.src} onChange={(event) => setNewImage({ ...newImage, src: event.target.value })} placeholder="https://example.com/image.jpg" />
            </label>
            <label className="grid gap-1.5 text-[10px] font-semibold text-[#514b40]">Alt Text
              <input className="w-full text-xs font-normal" required maxLength="300" value={newImage.alt} onChange={(event) => setNewImage({ ...newImage, alt: event.target.value })} placeholder="Describe this image" />
            </label>
            <label className="grid gap-1.5 text-[10px] font-semibold text-[#514b40]">Collection
              <div className="relative">
                <select className={gallerySelectClass} value={newImage.section} onChange={(event) => setNewImage({ ...newImage, section: event.target.value })}>{sections.map(({ title }) => <option key={title} value={title}>{title}</option>)}</select>
                <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#9b875c]" aria-hidden="true">⌄</span>
              </div>
            </label>
          </div>
        </div>
        {newImageError && <p className="m-0 text-xs text-[#a8392b]" role="alert">{newImageError}</p>}
        {uploadingNewImage && <p className="m-0 text-xs text-[#77736a]" role="status">Uploading image…</p>}
        <div className="mt-2 flex justify-end gap-2.5 border-t border-[#e1d8c6] pt-4">
          <button className="min-h-10 cursor-pointer border border-[#d5c9b2] bg-white px-4 text-[10px] font-semibold capitalize text-[#514b40] hover:bg-[#eee8da]" type="button" onClick={() => setNewImage(null)} disabled={uploadingNewImage}>Cancel</button>
          <button className="min-h-10 cursor-pointer border border-transparent bg-[#211f1a] px-4 text-[10px] font-semibold capitalize text-white hover:bg-[#4a4030] disabled:cursor-wait disabled:opacity-60" disabled={uploadingNewImage}>{uploadingNewImage ? "Uploading…" : "Add Image"}</button>
        </div>
      </form>
    </GalleryModal>}
    {pendingDelete && <GalleryModal title="Remove Gallery Image?" onClose={() => setPendingDelete(null)}>
      <div className="grid gap-5 p-6 max-[500px]:p-4">
        <div className="flex items-center gap-4">
          {pendingDelete.image.src && <img className="h-20 w-24 shrink-0 rounded-sm border border-[#d9d0c2] bg-[#eeeae1] object-cover" src={galleryPreviewSource(pendingDelete.image.src)} alt="" referrerPolicy="no-referrer" />}
          <p className="m-0 text-xs leading-[1.7] text-[#514b40]">{pendingDelete.image.alt || "This image"} will be removed from {pendingDelete.sectionTitle}.</p>
        </div>
        <p className="m-0 text-[11px] leading-[1.7] text-[#77736a]">This removes the image from the draft. Save the gallery to publish the change.</p>
        <div className="flex justify-end gap-2.5 border-t border-[#e1d8c6] pt-4">
          <button className="min-h-10 cursor-pointer border border-[#d5c9b2] bg-white px-4 text-[10px] font-semibold capitalize text-[#514b40] hover:bg-[#eee8da]" type="button" onClick={() => setPendingDelete(null)}>Cancel</button>
          <button className="min-h-10 cursor-pointer border border-transparent bg-[#913d31] px-4 text-[10px] font-semibold capitalize text-white hover:bg-[#742f26]" type="button" onClick={confirmRemoveImage}>Remove Image</button>
        </div>
      </div>
    </GalleryModal>}
  </div>;
}

function RecordsTableIcon({ name }) {
  const paths = {
    columns: <><path d="M4 5h4v14H4zM10 5h4v14h-4zM16 5h4v14h-4z" /></>,
    filters: <path d="M4 5h16l-6.5 7.2v5.3l-3 1.5v-6.8L4 5Z" />,
    density: <><path d="M5 6h14M5 12h14M5 18h14" /><circle cx="7" cy="6" r=".7" fill="currentColor" /><circle cx="7" cy="12" r=".7" fill="currentColor" /><circle cx="7" cy="18" r=".7" fill="currentColor" /></>,
    export: <><path d="M12 3v12m0 0 4-4m-4 4-4-4" /><path d="M5 17v4h14v-4" /></>,
    search: <><circle cx="10.8" cy="10.8" r="6.3" /><path d="m15.5 15.5 4 4" /></>
  };
  return <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

function RecordsToolbar({
  columns,
  visibleColumns,
  onColumnToggle,
  onShowAllColumns,
  filterCount,
  filterControls,
  onClearFilters,
  density,
  onDensityChange,
  search,
  onSearchChange,
  onExport,
  canExport = true,
  fixedColumnsLabel
}) {
  const [openMenu, setOpenMenu] = useState("");
  const toolbarButtonClass = "inline-flex min-h-9 cursor-pointer items-center gap-2 rounded-sm border border-transparent px-2.5 text-[10px] font-semibold text-[#715c36] transition hover:bg-[#f5f1e8] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ba944b]";
  const dropdownClass = "absolute left-0 top-full z-30 mt-2 rounded-sm border border-[#e1d8c6] bg-white p-3 shadow-[0_12px_30px_rgba(37,33,26,0.16)]";
  const toggleMenu = (name) => setOpenMenu((current) => current === name ? "" : name);

  return <div className="relative z-20 flex flex-wrap items-center justify-between gap-3 border-b border-[#ebe5d9] bg-white px-5 py-3 max-[600px]:px-3">
    <div className="flex flex-wrap items-center gap-1">
      <div className="relative">
        <button className={`${toolbarButtonClass} ${openMenu === "columns" ? "bg-[#f5f1e8]" : ""}`} type="button" aria-expanded={openMenu === "columns"} aria-controls="records-columns-menu" onClick={() => toggleMenu("columns")}>
          <RecordsTableIcon name="columns" /> Columns
        </button>
        {openMenu === "columns" && <div className={`${dropdownClass} w-56`} id="records-columns-menu" role="region" aria-label="Choose table columns">
          <div className="mb-2 flex items-center justify-between border-b border-[#eee9df] pb-2">
            <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-[#857a66]">Visible columns</span>
            <button className="cursor-pointer border-0 bg-transparent text-[9px] font-semibold text-[#8a6a31] hover:text-[#5b4724]" type="button" onClick={onShowAllColumns}>Show all</button>
          </div>
          <div className="grid gap-1.5">
            {columns.map(({ heading, key }) => <label className="flex cursor-pointer items-center gap-2 rounded-sm px-1.5 py-1 text-[11px] text-[#514b40] hover:bg-[#faf7f0]" key={key}>
              <input className="cursor-pointer accent-[#ba944b]" type="checkbox" checked={visibleColumns[key]} onChange={(event) => onColumnToggle(key, event.target.checked)} />
              {heading}
            </label>)}
            {fixedColumnsLabel && <span className="border-t border-[#eee9df] pt-2 text-[10px] text-[#8a8377]">{fixedColumnsLabel}</span>}
          </div>
        </div>}
      </div>
      <div className="relative">
        <button className={`${toolbarButtonClass} ${openMenu === "filters" ? "bg-[#f5f1e8]" : ""}`} type="button" aria-expanded={openMenu === "filters"} aria-controls="records-filters-menu" onClick={() => toggleMenu("filters")}>
          <RecordsTableIcon name="filters" /> Filters
          {filterCount > 0 && <span className="grid h-4 min-w-4 place-items-center rounded-full bg-[#ba944b] px-1 text-[9px] text-white">{filterCount}</span>}
        </button>
        {openMenu === "filters" && <div className={`${dropdownClass} w-[min(280px,80vw)]`} id="records-filters-menu" role="region" aria-label="Filter records">
          <p className="mb-3 border-b border-[#eee9df] pb-2 font-mono text-[9px] uppercase tracking-[0.1em] text-[#857a66]">Filter records</p>
          <div className="grid gap-3">{filterControls}</div>
          <button className="mt-3 cursor-pointer border-0 bg-transparent p-0 text-[10px] font-semibold text-[#8a6a31] hover:text-[#5b4724] disabled:cursor-not-allowed disabled:opacity-40" type="button" onClick={onClearFilters} disabled={!filterCount}>Clear filters</button>
        </div>}
      </div>
      <div className="relative">
        <button className={`${toolbarButtonClass} ${openMenu === "density" ? "bg-[#f5f1e8]" : ""}`} type="button" aria-expanded={openMenu === "density"} aria-controls="records-density-menu" onClick={() => toggleMenu("density")}>
          <RecordsTableIcon name="density" /> Density
        </button>
        {openMenu === "density" && <div className={`${dropdownClass} w-44`} id="records-density-menu" role="group" aria-label="Row density">
          <p className="mb-2 border-b border-[#eee9df] pb-2 font-mono text-[9px] uppercase tracking-[0.1em] text-[#857a66]">Row density</p>
          {["compact", "standard", "comfortable"].map((option) => <button className={`mb-1 flex w-full cursor-pointer items-center justify-between rounded-sm border-0 px-2 py-1.5 text-left text-[11px] capitalize transition-colors ${density === option ? "bg-[#f5f1e8] font-semibold text-[#69522b]" : "bg-transparent text-[#514b40] hover:bg-[#faf7f0]"}`} type="button" aria-pressed={density === option} key={option} onClick={() => { onDensityChange(option); setOpenMenu(""); }}>
            {option}{density === option && <span aria-hidden="true">✓</span>}
          </button>)}
        </div>}
      </div>
      <button className={`${toolbarButtonClass} disabled:cursor-not-allowed disabled:opacity-40`} type="button" onClick={onExport} disabled={!canExport} title="Export filtered records as CSV">
        <RecordsTableIcon name="export" /> Export
      </button>
    </div>
    <label className="relative ml-auto flex min-h-10 w-[min(270px,32vw)] min-w-[190px] items-center gap-2.5 rounded-sm border border-[#d8d2c7] bg-white px-3 text-[#857a66] transition focus-within:border-[#ba944b] focus-within:ring-2 focus-within:ring-[#ba944b]/20 max-[700px]:ml-0 max-[700px]:w-full">
      <RecordsTableIcon name="search" />
      <input className="w-full border-0 bg-transparent p-0 text-[11px] text-[#39362f] outline-none placeholder:text-[#9b9589] focus:ring-0" type="search" aria-label="Search records" placeholder="Search records" value={search} onChange={(event) => onSearchChange(event.target.value)} />
    </label>
  </div>;
}

function RecordsPagination({ total, rowsPerPage, page, onRowsPerPageChange, onPageChange }) {
  const pageCount = Math.max(1, Math.ceil(total / rowsPerPage));
  const currentPage = Math.min(page, pageCount - 1);
  const firstRow = total ? currentPage * rowsPerPage + 1 : 0;
  const lastRow = Math.min((currentPage + 1) * rowsPerPage, total);

  return <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#ebe5d9] bg-white px-5 py-3.5 text-[11px] text-[#514b40] max-[600px]:px-3">
    <label className="flex items-center gap-2">
      Rows per page
      <select className="cursor-pointer border-0 bg-transparent py-1 pl-1 pr-5 text-[11px] font-medium text-[#39362f] focus:outline-none focus:ring-0" value={rowsPerPage} onChange={(event) => onRowsPerPageChange(Number(event.target.value))}>
        {[5, 10, 20, 50].map((size) => <option value={size} key={size}>{size}</option>)}
      </select>
    </label>
    <div className="flex items-center gap-4">
      <span aria-live="polite">{firstRow}–{lastRow} of {total}</span>
      <button className="grid h-8 w-8 cursor-pointer place-items-center rounded-sm border border-transparent text-lg text-[#514b40] transition hover:bg-[#f5f1e8] disabled:cursor-not-allowed disabled:text-[#c7c1b6]" type="button" aria-label="Previous page" disabled={currentPage === 0} onClick={() => onPageChange(currentPage - 1)}>‹</button>
      <button className="grid h-8 w-8 cursor-pointer place-items-center rounded-sm border border-transparent text-lg text-[#514b40] transition hover:bg-[#f5f1e8] disabled:cursor-not-allowed disabled:text-[#c7c1b6]" type="button" aria-label="Next page" disabled={currentPage >= pageCount - 1} onClick={() => onPageChange(currentPage + 1)}>›</button>
    </div>
  </div>;
}

function downloadCsv(filename, columns, rows, getValue) {
  const escapeCsv = (value) => {
    let text = String(value ?? "");
    if (/^[\u0000-\u0020]*[=+\-@]/.test(text)) text = `'${text}`;
    return `"${text.replace(/"/g, '""')}"`;
  };
  const csvRows = [
    columns.map(({ heading }) => heading),
    ...rows.map((row) => columns.map(({ key }) => getValue(row, key)))
  ];
  const blob = new Blob([`\uFEFF${csvRows.map((row) => row.map(escapeCsv).join(",")).join("\r\n")}`], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function Events({ notify, onChange }) {
  const [events, setEvents] = useState([]);
  const [editing, setEditing] = useState(null);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [sort, setSort] = useState(null);
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState({ category: "all", status: "all" });
  const [density, setDensity] = useState("standard");
  const [visibleColumns, setVisibleColumns] = useState({ title: true, startAt: true, category: true, published: true });
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [page, setPage] = useState(0);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const columns = [
    { heading: "Event", key: "title" },
    { heading: "Date", key: "startAt" },
    { heading: "Category", key: "category" },
    { heading: "Status", key: "published" }
  ];
  const refresh = useCallback(async () => {
    try { setEvents(await request("/admin/events")); } catch (cause) { reportError(notify, setError, cause.message); }
  }, [notify]);
  useEffect(() => { refresh(); }, [refresh]);
  function venueDateInput(value) {
    if (!value) return "";
    const parts = Object.fromEntries(new Intl.DateTimeFormat("en-US", {
      timeZone: "America/Los_Angeles",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23"
    }).formatToParts(new Date(value)).map((part) => [part.type, part.value]));
    return `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}`;
  }
  function editEvent(event) {
    setEditing(event ? { ...event, startAt: venueDateInput(event.startAt), endAt: venueDateInput(event.endAt) } : { ...emptyEvent });
    setError("");
  }
  function toggleSort(key) {
    setSort((current) => current?.key === key
      ? { key, direction: current.direction === "asc" ? "desc" : "asc" }
      : { key, direction: "asc" });
  }
  const sortedEvents = useMemo(() => {
    if (!sort) return events;
    const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: "base" });
    return [...events].sort((left, right) => {
      const leftValue = left[sort.key];
      const rightValue = right[sort.key];
      const comparison = sort.key === "startAt"
        ? new Date(leftValue).getTime() - new Date(rightValue).getTime()
        : typeof leftValue === "boolean"
          ? Number(leftValue) - Number(rightValue)
          : collator.compare(String(leftValue ?? ""), String(rightValue ?? ""));
      return sort.direction === "asc" ? comparison : -comparison;
    });
  }, [events, sort]);
  const categories = useMemo(() => [...new Set(events.map((event) => event.category).filter(Boolean))]
    .sort(new Intl.Collator(undefined, { sensitivity: "base" }).compare), [events]);
  const filteredEvents = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    return sortedEvents.filter((event) => {
      const matchesCategory = filters.category === "all" || event.category === filters.category;
      const matchesStatus = filters.status === "all" || (filters.status === "published" ? event.published : !event.published);
      const searchable = [event.title, event.slug, event.category, event.published ? "published" : "draft", new Date(event.startAt).toLocaleDateString()]
        .join(" ").toLocaleLowerCase();
      return matchesCategory && matchesStatus && (!query || searchable.includes(query));
    });
  }, [sortedEvents, search, filters]);
  const pageCount = Math.max(1, Math.ceil(filteredEvents.length / rowsPerPage));
  const currentPage = Math.min(page, pageCount - 1);
  const visibleEvents = filteredEvents.slice(currentPage * rowsPerPage, (currentPage + 1) * rowsPerPage);
  const visibleDataColumns = columns.filter(({ key }) => visibleColumns[key]);
  const activeFilterCount = Number(filters.category !== "all") + Number(filters.status !== "all");
  const rowPadding = density === "compact" ? "py-2.5" : density === "comfortable" ? "py-5" : "py-4";

  function updateFilters(nextFilters) {
    setFilters(nextFilters);
    setPage(0);
  }
  function exportEvents() {
    if (!visibleDataColumns.length) return;
    try {
      const getValue = (event, key) => {
        if (key === "startAt") return new Date(event.startAt).toLocaleDateString();
        if (key === "published") return event.published ? "Published" : "Draft";
        return event[key];
      };
      downloadCsv(`events-${new Date().toISOString().slice(0, 10)}.csv`, visibleDataColumns, filteredEvents, getValue);
      setError("");
      notify("Events exported.");
    } catch (cause) {
      reportError(notify, setError, `Could not export events: ${cause.message}`);
    }
  }
  async function save(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await request(`/admin/events${editing.id ? `/${editing.id}` : ""}`, {
        method: "PUT",
        body: JSON.stringify(editing)
      });
      setEditing(null);
      notify("Event saved.");
      await refresh();
      onChange();
    } catch (cause) { reportError(notify, setError, cause.message); }
    finally { setBusy(false); }
  }
  async function remove() {
    if (!pendingDelete) return;
    setBusy(true);
    setError("");
    try {
      await request(`/admin/events/${pendingDelete.id}`, { method: "DELETE" });
      setPendingDelete(null);
      notify("Event deleted.");
      await refresh();
      onChange();
    } catch (cause) { reportError(notify, setError, cause.message); }
    finally { setBusy(false); }
  }
  return <div className="overflow-hidden rounded-sm border border-[#e3dccd] bg-white shadow-[0_6px_20px_rgba(54,47,35,0.05)]">
    <div className="flex items-center justify-between gap-4 border-b border-[#ebe5d9] bg-[#fbf9f4] px-6 py-5 max-[600px]:px-4">
      <div>
        <p className="mb-[7px] font-mono text-[9px] uppercase tracking-[0.16em] text-[#9b875c]">WHAT'S ON</p>
        <h2 className="m-0 font-display text-[25px] font-normal text-[#302b22]">Events</h2>
        <p className="mt-1 text-[11px] text-[#77736a]">{events.length} {events.length === 1 ? "event" : "events"} · Select a column heading to sort.</p>
      </div>
      <button className="min-h-10 shrink-0 cursor-pointer rounded-sm border border-[#25211a] bg-[#25211a] px-4 text-[10px] font-semibold uppercase tracking-[0.08em] text-white transition hover:border-[#ba944b] hover:bg-[#ba944b] hover:text-[#201c15] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ba944b] disabled:cursor-wait disabled:opacity-60" onClick={() => editEvent(null)} disabled={busy}>+ Add event</button>
    </div>
    {error && !editing && !pendingDelete && <p className="mx-6 mt-4 text-xs leading-relaxed text-[#a8392b] max-[600px]:mx-4" role="alert">{error}</p>}
    <RecordsToolbar
      columns={columns}
      visibleColumns={visibleColumns}
      onColumnToggle={(key, checked) => setVisibleColumns((current) => ({ ...current, [key]: checked }))}
      onShowAllColumns={() => setVisibleColumns(Object.fromEntries(columns.map(({ key }) => [key, true])))}
      filterCount={activeFilterCount}
      filterControls={<>
        <label className="grid gap-1.5 text-[10px] font-semibold text-[#514b40]">Category
          <select className="w-full cursor-pointer text-xs font-normal" value={filters.category} onChange={(event) => updateFilters({ ...filters, category: event.target.value })}>
            <option value="all">All categories</option>
            {categories.map((category) => <option value={category} key={category}>{category}</option>)}
          </select>
        </label>
        <label className="grid gap-1.5 text-[10px] font-semibold text-[#514b40]">Status
          <select className="w-full cursor-pointer text-xs font-normal" value={filters.status} onChange={(event) => updateFilters({ ...filters, status: event.target.value })}>
            <option value="all">All statuses</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
          </select>
        </label>
      </>}
      onClearFilters={() => updateFilters({ category: "all", status: "all" })}
      density={density}
      onDensityChange={setDensity}
      search={search}
      onSearchChange={(value) => { setSearch(value); setPage(0); }}
      onExport={exportEvents}
      canExport={visibleDataColumns.length > 0}
      fixedColumnsLabel="Actions are always shown."
    />
    <div className="overflow-x-auto">
      <table className="w-full min-w-[700px] border-collapse text-[11px]">
        <thead>
          <tr>
            {columns.filter(({ key }) => visibleColumns[key]).map(({ heading, key }) => <th
              className="border-b border-[#e8e2d5] bg-[#f8f7f4] px-3 py-3 text-left font-mono text-[9px] uppercase tracking-[0.08em] text-[#797469]"
              key={key}
              aria-sort={sort?.key === key ? sort.direction === "asc" ? "ascending" : "descending" : "none"}
            >
              <button className="inline-flex cursor-pointer items-center gap-2 border-0 bg-transparent p-1 text-left font-mono text-[9px] uppercase tracking-[0.08em] text-[#797469] transition-colors hover:text-[#9b7638] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ba944b]" type="button" onClick={() => toggleSort(key)}>
                {heading}
                <span className={`text-[11px] ${sort?.key === key ? "text-[#9b7638]" : "text-[#b8b0a1]"}`} aria-hidden="true">
                  {sort?.key === key ? sort.direction === "asc" ? "↑" : "↓" : "↕"}
                </span>
              </button>
            </th>)}
            <th className="border-b border-[#e8e2d5] bg-[#f8f7f4] px-3 py-3 text-left font-mono text-[9px] uppercase tracking-[0.08em] text-[#797469]" scope="col">Actions</th>
          </tr>
        </thead>
        <tbody>
          {visibleEvents.map((event) => <tr className="transition-colors hover:bg-[#fcfaf6]" key={event.id}>
            {visibleColumns.title && <td className={`min-w-[200px] border-b border-[#eeece6] px-3 ${rowPadding}`}>
              <strong className="block text-[11px] font-semibold text-[#39362f]">{event.title}</strong>
              <small className="mt-[5px] block font-mono text-[9px] text-[#8d8679]">/{event.slug}/</small>
            </td>}
            {visibleColumns.startAt && <td className={`min-w-[115px] border-b border-[#eeece6] px-3 text-[#514b40] ${rowPadding}`}>{new Date(event.startAt).toLocaleDateString()}</td>}
            {visibleColumns.category && <td className={`min-w-[130px] border-b border-[#eeece6] px-3 text-[#514b40] ${rowPadding}`}>{event.category}</td>}
            {visibleColumns.published && <td className={`min-w-[110px] border-b border-[#eeece6] px-3 ${rowPadding}`}>
              <span className={event.published ? "w-fit rounded-full bg-[#e8f4eb] px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.04em] text-[#356b45]" : "w-fit rounded-full bg-[#f0eee8] px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.04em] text-[#766f62]"}>{event.published ? "Published" : "Draft"}</span>
            </td>}
            <td className="min-w-[115px] border-b border-[#eeece6] px-3 py-4">
              <div className="flex items-center gap-1 whitespace-nowrap">
                <button className="cursor-pointer rounded-sm border border-transparent px-2 py-1.5 text-[10px] font-semibold text-[#53462b] transition hover:border-[#e6dece] hover:bg-[#f5f1e8] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#ba944b] disabled:cursor-wait disabled:opacity-50" onClick={() => editEvent(event)} disabled={busy}>Edit</button>
                <button className="cursor-pointer rounded-sm border border-transparent px-2 py-1.5 text-[10px] font-semibold text-[#a8392b] transition hover:border-[#efd0c9] hover:bg-[#fbf1ef] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#ba944b] disabled:cursor-wait disabled:opacity-50" onClick={() => { setPendingDelete(event); setError(""); }} disabled={busy}>Delete</button>
              </div>
            </td>
          </tr>)}
        </tbody>
      </table>
      {!filteredEvents.length && !error && <div className="grid justify-items-center gap-2 px-5 py-12 text-center">
        <span className="grid h-11 w-11 place-items-center rounded-full border border-[#e7dfce] bg-[#f8f5ed] font-mono text-lg text-[#9b875c]" aria-hidden="true">{events.length ? <RecordsTableIcon name="search" /> : "◷"}</span>
        <p className="m-0 text-[12px] font-medium text-[#514b40]">{events.length ? "No matching events." : "No events yet."}</p>
        <p className="m-0 max-w-[280px] text-[11px] leading-relaxed text-[#77736a]">{events.length ? "Try a different search term or adjust your filters." : "Add an event to start building your venue calendar."}</p>
      </div>}
    </div>
    <RecordsPagination total={filteredEvents.length} rowsPerPage={rowsPerPage} page={currentPage} onRowsPerPageChange={(value) => { setRowsPerPage(value); setPage(0); }} onPageChange={setPage} />
    {editing && <GalleryModal title={editing.id ? "Edit Event" : "Add Event"} onClose={() => !busy && setEditing(null)}>
      <form className="grid gap-4 p-6 max-[500px]:p-4" onSubmit={save}>
        <p className="m-0 text-[11px] leading-[1.7] text-[#77736a]">Manage the event details, schedule, and visibility on your website.</p>
        <div className="grid grid-cols-2 gap-3 max-[600px]:grid-cols-1">
          <label className="grid gap-1.5 text-[10px] font-semibold text-[#514b40]">Title
            <input data-autofocus className="w-full text-xs font-normal" required maxLength="200" value={editing.title} onChange={(event) => setEditing({ ...editing, title: event.target.value })} />
          </label>
          <label className="grid gap-1.5 text-[10px] font-semibold text-[#514b40]">URL slug
            <input className="w-full text-xs font-normal" required pattern="[a-z0-9-]+" value={editing.slug} onChange={(event) => setEditing({ ...editing, slug: event.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-") })} />
          </label>
          <label className="grid gap-1.5 text-[10px] font-semibold text-[#514b40]">Starts
            <input className="w-full text-xs font-normal" required type="datetime-local" value={editing.startAt} onChange={(event) => setEditing({ ...editing, startAt: event.target.value })} />
          </label>
          <label className="grid gap-1.5 text-[10px] font-semibold text-[#514b40]">Ends (optional)
            <input className="w-full text-xs font-normal" type="datetime-local" value={editing.endAt} onChange={(event) => setEditing({ ...editing, endAt: event.target.value })} />
          </label>
        </div>
        <label className="grid gap-1.5 text-[10px] font-semibold text-[#514b40]">Category
          <input className="w-full text-xs font-normal" required value={editing.category} onChange={(event) => setEditing({ ...editing, category: event.target.value })} maxLength="100" />
        </label>
        <label className="grid gap-1.5 text-[10px] font-semibold text-[#514b40]">Description
          <textarea className="w-full resize-y text-xs font-normal" required rows="3" value={editing.description} onChange={(event) => setEditing({ ...editing, description: event.target.value })} maxLength="4000" />
        </label>
        <label className="grid gap-1.5 text-[10px] font-semibold text-[#514b40]">Booking URL (HTTPS or mailto)
          <input className="w-full text-xs font-normal" type="text" inputMode="url" value={editing.bookingUrl || ""} onChange={(event) => setEditing({ ...editing, bookingUrl: event.target.value })} placeholder="https://example.com/booking" />
        </label>
        <label className="flex cursor-pointer items-center gap-2 rounded-sm border border-[#e8e2d5] bg-[#fbf9f4] px-3 py-2.5 text-[11px] font-semibold text-[#514b40]">
          <input className="w-auto cursor-pointer" type="checkbox" checked={editing.published} onChange={(event) => setEditing({ ...editing, published: event.target.checked })} />
          Published on the website
        </label>
        {error && <p className="m-0 text-xs leading-relaxed text-[#a8392b]" role="alert">{error}</p>}
        <div className="mt-1 flex justify-end gap-2.5 border-t border-[#e1d8c6] pt-4">
          <button className="min-h-10 cursor-pointer rounded-sm border border-[#d5c9b2] bg-white px-4 text-[10px] font-semibold uppercase tracking-[0.06em] text-[#514b40] transition hover:bg-[#eee8da] disabled:cursor-wait disabled:opacity-60" type="button" onClick={() => setEditing(null)} disabled={busy}>Cancel</button>
          <button className="min-h-10 cursor-pointer rounded-sm border border-transparent bg-[#211f1a] px-4 text-[10px] font-semibold uppercase tracking-[0.06em] text-white transition hover:bg-[#4a4030] disabled:cursor-wait disabled:opacity-60" disabled={busy}>{busy ? "Saving…" : editing.id ? "Save changes" : "Add event"}</button>
        </div>
      </form>
    </GalleryModal>}
    {pendingDelete && <GalleryModal title="Delete Event?" onClose={() => !busy && setPendingDelete(null)}>
      <div className="grid gap-5 p-6 max-[500px]:p-4">
        <div className="flex items-start gap-4">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-[#efd0c9] bg-[#fbf1ef] text-[#a8392b]" aria-hidden="true">!</span>
          <div>
            <p className="m-0 text-xs leading-[1.7] text-[#514b40]">Are you sure you want to delete <strong>{pendingDelete.title}</strong>?</p>
            <p className="mt-2 text-[11px] leading-[1.7] text-[#77736a]">This event will be removed from your website. This action cannot be undone.</p>
          </div>
        </div>
        {error && <p className="m-0 text-xs leading-relaxed text-[#a8392b]" role="alert">{error}</p>}
        <div className="flex justify-end gap-2.5 border-t border-[#e1d8c6] pt-4">
          <button className="min-h-10 cursor-pointer rounded-sm border border-[#d5c9b2] bg-white px-4 text-[10px] font-semibold uppercase tracking-[0.06em] text-[#514b40] transition hover:bg-[#eee8da] disabled:cursor-wait disabled:opacity-60" type="button" onClick={() => setPendingDelete(null)} disabled={busy}>Cancel</button>
          <button className="min-h-10 cursor-pointer rounded-sm border border-transparent bg-[#913d31] px-4 text-[10px] font-semibold uppercase tracking-[0.06em] text-white transition hover:bg-[#742f26] disabled:cursor-wait disabled:opacity-60" type="button" onClick={remove} disabled={busy}>{busy ? "Deleting…" : "Delete event"}</button>
        </div>
      </div>
    </GalleryModal>}
  </div>;
}

function Inquiries({ notify, onChange }) {
  const [items, setItems] = useState([]);
  const [sort, setSort] = useState(null);
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState({ type: "all", status: "all" });
  const [density, setDensity] = useState("standard");
  const [visibleColumns, setVisibleColumns] = useState({ type: true, name: true, email: true, phone: true, createdAt: true, status: true, message: true });
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [page, setPage] = useState(0);
  const [expandedIds, setExpandedIds] = useState(() => new Set());
  const [error, setError] = useState("");
  const columns = [
    { heading: "Type", key: "type" },
    { heading: "Name", key: "name" },
    { heading: "Email", key: "email" },
    { heading: "Phone", key: "phone" },
    { heading: "Received", key: "createdAt" },
    { heading: "Status", key: "status" },
    { heading: "Message", key: "message" }
  ];
  const refresh = useCallback(async () => {
    try { setItems(await request("/admin/inquiries")); } catch (cause) { reportError(notify, setError, cause.message); }
  }, [notify]);
  useEffect(() => { refresh(); }, [refresh]);
  function toggleSort(key) {
    setSort((current) => current?.key === key
      ? { key, direction: current.direction === "asc" ? "desc" : "asc" }
      : { key, direction: "asc" });
  }
  const typeOptions = useMemo(() => [...new Set(items.map((item) => item.type).filter(Boolean))]
    .sort(new Intl.Collator(undefined, { sensitivity: "base" }).compare), [items]);
  const sortedItems = useMemo(() => {
    if (!sort) return items;
    const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: "base" });
    return [...items].sort((left, right) => {
      const comparison = sort.key === "createdAt"
        ? new Date(left.createdAt).getTime() - new Date(right.createdAt).getTime()
        : collator.compare(String(left[sort.key] ?? ""), String(right[sort.key] ?? ""));
      return sort.direction === "asc" ? comparison : -comparison;
    });
  }, [items, sort]);
  const filteredItems = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    return sortedItems.filter((item) => {
      const matchesType = filters.type === "all" || item.type === filters.type;
      const matchesStatus = filters.status === "all" || item.status === filters.status;
      const detailText = Object.entries(item.details || {}).map(([key, value]) => `${key} ${Array.isArray(value) ? value.join(" ") : String(value ?? "")}`).join(" ");
      const searchable = [item.type?.replace("-", " "), item.name, item.email, item.phone, item.status, item.message, detailText, new Date(item.createdAt).toLocaleString()]
        .join(" ").toLocaleLowerCase();
      return matchesType && matchesStatus && (!query || searchable.includes(query));
    });
  }, [sortedItems, search, filters]);
  const pageCount = Math.max(1, Math.ceil(filteredItems.length / rowsPerPage));
  const currentPage = Math.min(page, pageCount - 1);
  const visibleItems = filteredItems.slice(currentPage * rowsPerPage, (currentPage + 1) * rowsPerPage);
  const visibleDataColumns = columns.filter(({ key }) => visibleColumns[key]);
  const activeFilterCount = Number(filters.type !== "all") + Number(filters.status !== "all");
  const rowPadding = density === "compact" ? "py-2.5" : density === "comfortable" ? "py-5" : "py-4";
  function updateFilters(nextFilters) {
    setFilters(nextFilters);
    setPage(0);
  }
  function toggleExpanded(id) {
    setExpandedIds((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }
  function exportItems() {
    try {
      const getValue = (item, key) => {
        if (key === "type") return item.type?.replace("-", " ");
        if (key === "createdAt") return new Date(item.createdAt).toLocaleString();
        return item[key];
      };
      downloadCsv(`inquiries-${new Date().toISOString().slice(0, 10)}.csv`, visibleDataColumns, filteredItems, getValue);
      setError("");
      notify("Inquiries exported.");
    } catch (cause) { reportError(notify, setError, `Could not export inquiries: ${cause.message}`); }
  }
  async function setStatus(item, status) {
    try {
      await request(`/admin/inquiries/${item.id}`, { method: "PATCH", body: JSON.stringify({ status }) });
      notify("Inquiry updated.");
      await refresh();
      onChange();
    } catch (cause) { reportError(notify, setError, cause.message); }
  }
  return <div className="overflow-hidden rounded-sm border border-[#e3dccd] bg-white shadow-[0_6px_20px_rgba(54,47,35,0.05)]">
    <div className="flex items-center justify-between gap-4 border-b border-[#ebe5d9] bg-[#fbf9f4] px-6 py-5 max-[600px]:px-4">
      <div>
        <p className="mb-[7px] font-mono text-[9px] uppercase tracking-[0.16em] text-[#9b875c]">GUEST MESSAGES</p>
        <h2 className="m-0 font-display text-[25px] font-normal text-[#302b22]">Inquiries</h2>
        <p className="mt-1 text-[11px] text-[#77736a]">{items.length} {items.length === 1 ? "inquiry" : "inquiries"} · Guest information is private to administrators.</p>
      </div>
      <button className="min-h-10 shrink-0 cursor-pointer rounded-sm border border-[#d5c9b2] bg-white px-4 text-[10px] font-semibold uppercase tracking-[0.06em] text-[#514b40] transition hover:bg-[#eee8da] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ba944b]" type="button" onClick={refresh}>Refresh</button>
    </div>
    {error && <p className="mx-6 mt-4 text-xs leading-relaxed text-[#a8392b] max-[600px]:mx-4" role="alert">{error}</p>}
    <RecordsToolbar
      columns={columns}
      visibleColumns={visibleColumns}
      onColumnToggle={(key, checked) => setVisibleColumns((current) => ({ ...current, [key]: checked }))}
      onShowAllColumns={() => setVisibleColumns(Object.fromEntries(columns.map(({ key }) => [key, true])))}
      filterCount={activeFilterCount}
      filterControls={<>
        <label className="grid gap-1.5 text-[10px] font-semibold text-[#514b40]">Inquiry type
          <select className="w-full cursor-pointer text-xs font-normal" value={filters.type} onChange={(event) => updateFilters({ ...filters, type: event.target.value })}>
            <option value="all">All types</option>
            {typeOptions.map((type) => <option value={type} key={type}>{type.replace("-", " ")}</option>)}
          </select>
        </label>
        <label className="grid gap-1.5 text-[10px] font-semibold text-[#514b40]">Status
          <select className="w-full cursor-pointer text-xs font-normal" value={filters.status} onChange={(event) => updateFilters({ ...filters, status: event.target.value })}>
            <option value="all">All statuses</option>
            <option value="new">New</option>
            <option value="read">Read</option>
            <option value="archived">Archived</option>
          </select>
        </label>
      </>}
      onClearFilters={() => updateFilters({ type: "all", status: "all" })}
      density={density}
      onDensityChange={setDensity}
      search={search}
      onSearchChange={(value) => { setSearch(value); setPage(0); }}
      onExport={exportItems}
      canExport={visibleDataColumns.length > 0}
      fixedColumnsLabel="Row actions are always shown."
    />
    <div className="overflow-x-auto">
      <table className="w-full min-w-[980px] border-collapse text-[11px]">
        <thead>
          <tr>{columns.filter(({ key }) => visibleColumns[key]).map(({ heading, key }) => <th className="border-b border-[#e8e2d5] bg-[#f8f7f4] px-3 py-3 text-left font-mono text-[9px] uppercase tracking-[0.08em] text-[#797469]" key={key} aria-sort={sort?.key === key ? sort.direction === "asc" ? "ascending" : "descending" : "none"}>
            <button className="inline-flex cursor-pointer items-center gap-2 border-0 bg-transparent p-1 text-left font-mono text-[9px] uppercase tracking-[0.08em] text-[#797469] transition-colors hover:text-[#9b7638] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ba944b]" type="button" onClick={() => toggleSort(key)}>
              {heading}<span className={`text-[11px] ${sort?.key === key ? "text-[#9b7638]" : "text-[#b8b0a1]"}`} aria-hidden="true">{sort?.key === key ? sort.direction === "asc" ? "↑" : "↓" : "↕"}</span>
            </button>
          </th>)}
          <th className="border-b border-[#e8e2d5] bg-[#f8f7f4] px-3 py-3 text-left font-mono text-[9px] uppercase tracking-[0.08em] text-[#797469]" scope="col">Actions</th></tr>
        </thead>
        <tbody>
          {visibleItems.map((item) => <Fragment key={item.id}>
            <tr className="transition-colors hover:bg-[#fcfaf6]">
              {visibleColumns.type && <td className={`min-w-[115px] border-b border-[#eeece6] px-3 ${rowPadding}`}><span className="w-fit rounded-full bg-[#f0eee8] px-2.5 py-1 font-mono text-[9px] capitalize text-[#766f62]">{item.type.replace("-", " ")}</span></td>}
              {visibleColumns.name && <td className={`min-w-[135px] border-b border-[#eeece6] px-3 font-semibold text-[#39362f] ${rowPadding}`}>{item.name}</td>}
              {visibleColumns.email && <td className={`min-w-[190px] border-b border-[#eeece6] px-3 ${rowPadding}`}><a className="text-[#635434] hover:underline" href={`mailto:${encodeURIComponent(item.email)}`}>{item.email}</a></td>}
              {visibleColumns.phone && <td className={`min-w-[120px] border-b border-[#eeece6] px-3 text-[#514b40] ${rowPadding}`}>{item.phone || "—"}</td>}
              {visibleColumns.createdAt && <td className={`min-w-[155px] border-b border-[#eeece6] px-3 text-[#514b40] ${rowPadding}`}>{new Date(item.createdAt).toLocaleString()}</td>}
              {visibleColumns.status && <td className={`min-w-[110px] border-b border-[#eeece6] px-3 ${rowPadding}`}><span className={`w-fit rounded-full px-2.5 py-1 font-mono text-[9px] capitalize ${item.status === "new" ? "bg-[#fbf0d7] text-[#815e1f]" : item.status === "read" ? "bg-[#e8f4eb] text-[#356b45]" : "bg-[#f0eee8] text-[#766f62]"}`}>{item.status}</span></td>}
              {visibleColumns.message && <td className={`max-w-[260px] min-w-[190px] border-b border-[#eeece6] px-3 text-[#514b40] ${rowPadding}`}><p className="m-0 line-clamp-2 whitespace-pre-wrap leading-[1.6]">{item.message}</p></td>}
              <td className={`min-w-[240px] border-b border-[#eeece6] px-3 ${rowPadding}`}>
                <div className="flex flex-wrap items-center gap-1">
                  <button className="cursor-pointer rounded-sm border border-transparent px-2 py-1.5 text-[10px] font-semibold text-[#53462b] transition hover:border-[#e6dece] hover:bg-[#f5f1e8] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#ba944b]" type="button" aria-expanded={expandedIds.has(item.id)} onClick={() => toggleExpanded(item.id)}>{expandedIds.has(item.id) ? "Hide details" : "View details"}</button>
                  {item.status !== "read" && <button className="cursor-pointer rounded-sm border border-transparent px-2 py-1.5 text-[10px] font-semibold text-[#53462b] transition hover:border-[#e6dece] hover:bg-[#f5f1e8]" type="button" onClick={() => setStatus(item, "read")}>Mark read</button>}
                  {item.status !== "archived" && <button className="cursor-pointer rounded-sm border border-transparent px-2 py-1.5 text-[10px] font-semibold text-[#53462b] transition hover:border-[#e6dece] hover:bg-[#f5f1e8]" type="button" onClick={() => setStatus(item, "archived")}>Archive</button>}
                  {item.status !== "new" && <button className="cursor-pointer rounded-sm border border-transparent px-2 py-1.5 text-[10px] font-semibold text-[#53462b] transition hover:border-[#e6dece] hover:bg-[#f5f1e8]" type="button" onClick={() => setStatus(item, "new")}>Mark new</button>}
                </div>
              </td>
            </tr>
            {expandedIds.has(item.id) && <tr className="bg-[#fbf9f4]">
              <td className="border-b border-[#e8e2d5] px-4 py-4" colSpan={visibleDataColumns.length + 1}>
                <div className="grid gap-3">
                  <div className="flex flex-wrap gap-x-6 gap-y-2 text-[10px]">
                    <span><strong className="mr-1 text-[#827967]">Email:</strong><a className="text-[#635434] hover:underline" href={`mailto:${encodeURIComponent(item.email)}`}>{item.email}</a></span>
                    {item.phone && <span><strong className="mr-1 text-[#827967]">Phone:</strong>{item.phone}</span>}
                  </div>
                  <p className="m-0 whitespace-pre-wrap text-[11px] leading-[1.7] text-[#504b43]">{item.message}</p>
                  {item.details && Object.keys(item.details).length > 0 && <dl className="grid gap-1.5">
                    {Object.entries(item.details).filter(([, value]) => value).map(([key, value]) => <div className="flex flex-wrap gap-x-2.5 text-[10px]" key={key}>
                      <dt className="min-w-[95px] text-[#827967]">{key}</dt>
                      <dd className="m-0 text-[#504b43]">{key === "headshotUrl" ? <a className="text-[#635434]" href={String(value)} target="_blank" rel="noreferrer">View submitted photo ↗</a> : Array.isArray(value) ? value.join(", ") : String(value)}</dd>
                    </div>)}
                  </dl>}
                </div>
              </td>
            </tr>}
          </Fragment>)}
        </tbody>
      </table>
      {!filteredItems.length && !error && <div className="grid justify-items-center gap-2 px-5 py-12 text-center">
        <span className="grid h-11 w-11 place-items-center rounded-full border border-[#e7dfce] bg-[#f8f5ed] text-[#9b875c]" aria-hidden="true"><RecordsTableIcon name={items.length ? "search" : "density"} /></span>
        <p className="m-0 text-[12px] font-medium text-[#514b40]">{items.length ? "No matching inquiries." : "No inquiries yet."}</p>
        <p className="m-0 max-w-[300px] text-[11px] leading-relaxed text-[#77736a]">{items.length ? "Try a different search term or adjust your filters." : "Guest contact, private-event, and selector requests will appear here."}</p>
      </div>}
    </div>
    <RecordsPagination total={filteredItems.length} rowsPerPage={rowsPerPage} page={currentPage} onRowsPerPageChange={(value) => { setRowsPerPage(value); setPage(0); }} onPageChange={setPage} />
  </div>;
}

function Subscribers({ notify }) {
  const [items, setItems] = useState([]);
  const [sort, setSort] = useState(null);
  const [search, setSearch] = useState("");
  const [consentFilter, setConsentFilter] = useState("all");
  const [density, setDensity] = useState("standard");
  const [visibleColumns, setVisibleColumns] = useState({ name: true, email: true, consent: true, createdAt: true });
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [page, setPage] = useState(0);
  const [error, setError] = useState("");
  const columns = [
    { heading: "Name", key: "name" },
    { heading: "Email", key: "email" },
    { heading: "Consent", key: "consent" },
    { heading: "Joined", key: "createdAt" }
  ];
  useEffect(() => {
    request("/admin/subscribers").then(setItems).catch((cause) => reportError(notify, setError, cause.message));
  }, [notify]);
  function toggleSort(key) {
    setSort((current) => current?.key === key
      ? { key, direction: current.direction === "asc" ? "desc" : "asc" }
      : { key, direction: "asc" });
  }
  const sortedItems = useMemo(() => {
    if (!sort) return items;
    const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: "base" });
    return [...items].sort((left, right) => {
      const comparison = sort.key === "createdAt"
        ? new Date(left.createdAt).getTime() - new Date(right.createdAt).getTime()
        : sort.key === "consent"
          ? Number(left.consent) - Number(right.consent)
          : collator.compare(String(left[sort.key] ?? ""), String(right[sort.key] ?? ""));
      return sort.direction === "asc" ? comparison : -comparison;
    });
  }, [items, sort]);
  const filteredItems = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    return sortedItems.filter((item) => {
      const matchesConsent = consentFilter === "all" || (consentFilter === "yes" ? item.consent : !item.consent);
      const searchable = [item.name, item.email, item.consent ? "opted in consent" : "no consent", new Date(item.createdAt).toLocaleDateString()]
        .join(" ").toLocaleLowerCase();
      return matchesConsent && (!query || searchable.includes(query));
    });
  }, [sortedItems, search, consentFilter]);
  const pageCount = Math.max(1, Math.ceil(filteredItems.length / rowsPerPage));
  const currentPage = Math.min(page, pageCount - 1);
  const visibleItems = filteredItems.slice(currentPage * rowsPerPage, (currentPage + 1) * rowsPerPage);
  const visibleDataColumns = columns.filter(({ key }) => visibleColumns[key]);
  const rowPadding = density === "compact" ? "py-2.5" : density === "comfortable" ? "py-5" : "py-4";
  function exportItems() {
    try {
      const getValue = (item, key) => {
        if (key === "name") return item.name || "";
        if (key === "consent") return item.consent ? "Opted in" : "No consent";
        if (key === "createdAt") return new Date(item.createdAt).toLocaleDateString();
        return item[key];
      };
      downloadCsv(`subscribers-${new Date().toISOString().slice(0, 10)}.csv`, visibleDataColumns, filteredItems, getValue);
      setError("");
      notify("Subscribers exported.");
    } catch (cause) { reportError(notify, setError, `Could not export subscribers: ${cause.message}`); }
  }
  return <div className="overflow-hidden rounded-sm border border-[#e3dccd] bg-white shadow-[0_6px_20px_rgba(54,47,35,0.05)]">
    <div className="border-b border-[#ebe5d9] bg-[#fbf9f4] px-6 py-5 max-[600px]:px-4">
      <p className="mb-[7px] font-mono text-[9px] uppercase tracking-[0.16em] text-[#9b875c]">STAY IN TOUCH</p>
      <h2 className="m-0 font-display text-[25px] font-normal text-[#302b22]">Email subscribers</h2>
      <p className="mt-1 text-[11px] text-[#77736a]">{items.length} {items.length === 1 ? "subscriber" : "subscribers"} · Consent is recorded for each address.</p>
    </div>
    {error && <p className="mx-6 mt-4 text-xs leading-relaxed text-[#a8392b] max-[600px]:mx-4" role="alert">{error}</p>}
    <RecordsToolbar
      columns={columns}
      visibleColumns={visibleColumns}
      onColumnToggle={(key, checked) => setVisibleColumns((current) => ({ ...current, [key]: checked }))}
      onShowAllColumns={() => setVisibleColumns(Object.fromEntries(columns.map(({ key }) => [key, true])))}
      filterCount={Number(consentFilter !== "all")}
      filterControls={<label className="grid gap-1.5 text-[10px] font-semibold text-[#514b40]">Consent
        <select className="w-full cursor-pointer text-xs font-normal" value={consentFilter} onChange={(event) => { setConsentFilter(event.target.value); setPage(0); }}>
          <option value="all">All subscribers</option>
          <option value="yes">Opted in</option>
          <option value="no">No consent</option>
        </select>
      </label>}
      onClearFilters={() => { setConsentFilter("all"); setPage(0); }}
      density={density}
      onDensityChange={setDensity}
      search={search}
      onSearchChange={(value) => { setSearch(value); setPage(0); }}
      onExport={exportItems}
      canExport={visibleDataColumns.length > 0}
    />
    <div className="overflow-x-auto">
      <table className="w-full min-w-[650px] border-collapse text-[11px]">
        <thead><tr>{columns.filter(({ key }) => visibleColumns[key]).map(({ heading, key }) => <th className="border-b border-[#e8e2d5] bg-[#f8f7f4] px-3 py-3 text-left font-mono text-[9px] uppercase tracking-[0.08em] text-[#797469]" key={key} aria-sort={sort?.key === key ? sort.direction === "asc" ? "ascending" : "descending" : "none"}>
          <button className="inline-flex cursor-pointer items-center gap-2 border-0 bg-transparent p-1 text-left font-mono text-[9px] uppercase tracking-[0.08em] text-[#797469] transition-colors hover:text-[#9b7638] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ba944b]" type="button" onClick={() => toggleSort(key)}>
            {heading}<span className={`text-[11px] ${sort?.key === key ? "text-[#9b7638]" : "text-[#b8b0a1]"}`} aria-hidden="true">{sort?.key === key ? sort.direction === "asc" ? "↑" : "↓" : "↕"}</span>
          </button>
        </th>)}</tr></thead>
        <tbody>{visibleItems.map((item) => <tr className="transition-colors hover:bg-[#fcfaf6]" key={item.id}>
          {visibleColumns.name && <td className={`min-w-[130px] border-b border-[#eeece6] px-3 text-[#39362f] ${rowPadding}`}>{item.name || "—"}</td>}
          {visibleColumns.email && <td className={`min-w-[220px] border-b border-[#eeece6] px-3 ${rowPadding}`}><a className="text-[#635434] hover:underline" href={`mailto:${encodeURIComponent(item.email)}`}>{item.email}</a></td>}
          {visibleColumns.consent && <td className={`min-w-[145px] border-b border-[#eeece6] px-3 ${rowPadding}`}><span className={item.consent ? "w-fit rounded-full bg-[#e8f4eb] px-2.5 py-1 font-mono text-[9px] text-[#356b45]" : "w-fit rounded-full bg-[#f0eee8] px-2.5 py-1 font-mono text-[9px] text-[#766f62]"}>{item.consent ? "Opted in" : "No consent"}</span></td>}
          {visibleColumns.createdAt && <td className={`min-w-[145px] border-b border-[#eeece6] px-3 text-[#514b40] ${rowPadding}`}>{new Date(item.createdAt).toLocaleDateString()}</td>}
        </tr>)}</tbody>
      </table>
      {!filteredItems.length && !error && <div className="grid justify-items-center gap-2 px-5 py-12 text-center">
        <span className="grid h-11 w-11 place-items-center rounded-full border border-[#e7dfce] bg-[#f8f5ed] text-[#9b875c]" aria-hidden="true"><RecordsTableIcon name={items.length ? "search" : "density"} /></span>
        <p className="m-0 text-[12px] font-medium text-[#514b40]">{items.length ? "No matching subscribers." : "No subscribers yet."}</p>
        <p className="m-0 max-w-[300px] text-[11px] leading-relaxed text-[#77736a]">{items.length ? "Try a different search term or adjust your consent filter." : "People who opt in to email updates will appear here."}</p>
      </div>}
    </div>
    <RecordsPagination total={filteredItems.length} rowsPerPage={rowsPerPage} page={currentPage} onRowsPerPageChange={(value) => { setRowsPerPage(value); setPage(0); }} onPageChange={setPage} />
  </div>;
}

export default App;
