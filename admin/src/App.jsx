import { useCallback, useEffect, useMemo, useState } from "react";
import { request } from "./api.js";

const views = [
  ["overview", "Overview", "⌂"],
  ["pages", "Pages", "▤"],
  ["events", "Events", "◷"],
  ["inquiries", "Inquiries", "✉"],
  ["subscribers", "Subscribers", "◎"]
];
const emptyEvent = { slug: "", title: "", startAt: "", endAt: "", category: "Selector Series", description: "", bookingUrl: "", published: true };

function Login({ onLogin }) {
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
    } catch (cause) {
      setError(cause.message);
    } finally { setBusy(false); }
  }
  return <main className="grid min-h-screen place-items-center bg-[radial-gradient(circle_at_50%_30%,#353027,#171512_67%)] p-6">
    <form className="w-full max-w-[440px] border border-[#38352f] bg-[#211f1a] p-[46px] text-[#f5f2eb] max-[500px]:p-7" onSubmit={submit}>
      <div className="grid justify-items-start gap-1"><img className="h-8 w-[155px] object-contain object-left" src="/vinyl-logo-gold.webp" alt="Vinyl Wine Bar & Shop" /><span className="font-mono text-[8px] tracking-[0.21em] text-[#9e9788]">ADMINISTRATION</span></div>
      <p className="mt-[46px] font-mono text-[9px] uppercase tracking-[0.16em] text-[#9b875c]">WELCOME BACK</p><h1 className="my-2.5 font-display text-[42px] font-normal leading-[1.1]">Sign in</h1>
      <p className="mb-[27px] mt-0 text-[13px] leading-[1.7] text-[#b7b1a7]">Manage your pages, events, and guest messages.</p>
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
  const [message, setMessage] = useState("");
  const [counts, setCounts] = useState({ pages: 0, events: 0, inquiries: 0, subscribers: 0 });

  const loadCounts = useCallback(async () => {
    try {
      const [pages, events, inquiries, subscribers] = await Promise.all([
        request("/admin/pages"), request("/admin/events"), request("/admin/inquiries"), request("/admin/subscribers")
      ]);
      setCounts({ pages: pages.length, events: events.length, inquiries: inquiries.filter((item) => item.status === "new").length, subscribers: subscribers.length });
    } catch (error) {
      setMessage(error.message);
      if (!sessionStorage.getItem("vinyl-admin-token")) setToken("");
    }
  }, []);

  useEffect(() => { if (token) loadCounts(); }, [token, loadCounts]);

  function signOut() {
    sessionStorage.removeItem("vinyl-admin-token");
    setToken("");
    setEmail("");
  }

  if (!token) return <Login onLogin={(userEmail) => { setEmail(userEmail); setToken(sessionStorage.getItem("vinyl-admin-token")); }} />;

  return <div className="grid min-h-screen grid-cols-[248px_minmax(0,1fr)] max-[900px]:grid-cols-[190px_minmax(0,1fr)] max-[600px]:block">
    <aside className="sticky top-0 flex h-screen flex-col bg-[#191714] px-[17px] pb-[18px] pt-7 text-[#e8e3d8] max-[900px]:px-[10px] max-[900px]:pb-[15px] max-[900px]:pt-[23px] max-[600px]:static max-[600px]:h-auto max-[600px]:px-[14px] max-[600px]:pb-[9px] max-[600px]:pt-3">
      <div className="border-b border-[#39362f] px-3 pb-[30px] max-[900px]:px-2 max-[600px]:border-0 max-[600px]:px-1 max-[600px]:pb-2.5"><img className="h-6 w-[130px] object-contain object-left" src="/vinyl-logo-gold.webp" alt="Vinyl Wine Bar & Shop" /><span className="mt-1.5 block font-mono text-[7px] tracking-[0.21em] text-[#9e9788] max-[600px]:ml-2.5 max-[600px]:mt-0 max-[600px]:inline">ADMINISTRATION</span></div>
      <p className="mx-3 mb-[13px] mt-7 font-mono text-[8px] tracking-[0.16em] text-[#8e887c] max-[600px]:hidden">WORKSPACE</p>
      <nav className="grid gap-[5px] max-[600px]:flex max-[600px]:gap-1 max-[600px]:overflow-x-auto" aria-label="Admin navigation">{views.map(([key, label, icon]) => <button key={key} className={active === key ? "flex min-h-[42px] w-full cursor-pointer items-center gap-3 border-0 bg-[#302d26] px-3 text-left text-xs text-white max-[600px]:min-h-9 max-[600px]:w-auto max-[600px]:min-w-max max-[600px]:gap-1.5 max-[600px]:px-[9px] max-[600px]:text-[10px]" : "flex min-h-[42px] w-full cursor-pointer items-center gap-3 border-0 bg-transparent px-3 text-left text-xs text-[#bbb5a9] max-[600px]:min-h-9 max-[600px]:w-auto max-[600px]:min-w-max max-[600px]:gap-1.5 max-[600px]:px-[9px] max-[600px]:text-[10px]"} onClick={() => { setActive(key); setMessage(""); }}><span className="w-[18px] text-base text-[#c8b07c] max-[600px]:text-[13px]">{icon}</span>{label}{key === "inquiries" && counts.inquiries > 0 && <b className="ml-auto rounded-full bg-[#d2ae62] px-[7px] py-[3px] text-[9px] text-[#201c14]">{counts.inquiries}</b>}</button>)}</nav>
      <div className="mt-auto border-t border-[#39362f] px-[10px] pt-[13px] max-[600px]:hidden"><a className="my-2.5 block cursor-pointer px-0.5 py-[7px] text-[11px] text-[#bcb5a8] no-underline" href={import.meta.env.VITE_WEBSITE_URL || "http://localhost:5173"} target="_blank" rel="noreferrer">↗ View website</a><button className="my-2.5 block cursor-pointer border-0 bg-transparent px-0.5 py-[7px] text-[11px] text-[#bcb5a8]" onClick={signOut}>↪ Sign out</button></div>
    </aside>
    <main className="min-w-0">
      <header className="flex h-[76px] items-center justify-between border-b border-line bg-white px-[5vw] max-[600px]:h-[61px] max-[600px]:px-4"><div className="grid gap-[5px]"><span className="font-mono text-[8px] uppercase tracking-[0.16em] text-[#9b875c]">VINYL WINE BAR &amp; SHOP</span><strong className="text-[13px]">{views.find(([key]) => key === active)?.[1]}</strong></div><div className="flex items-center gap-2.5 text-[11px] text-[#666158]"><span className="grid h-[31px] w-[31px] place-items-center rounded-full bg-[#eee8d8] font-bold text-[#74603b]">{(email || "A").slice(0, 1).toUpperCase()}</span></div></header>
      <section className="mx-auto max-w-[1440px] px-[5vw] pb-[70px] pt-[38px] max-[900px]:px-[3vw] max-[600px]:px-[14px] max-[600px]:pb-[45px] max-[600px]:pt-5">
        {message && <div className="mb-[18px] flex justify-between border border-[#d5e5d9] bg-[#eff8f1] px-4 py-[13px] text-xs text-[#33573b]" role="status">{message}<button className="cursor-pointer border-0 bg-transparent text-lg" aria-label="Dismiss" onClick={() => setMessage("")}>×</button></div>}
        {active === "overview" && <Overview counts={counts} setActive={setActive} />}
        {active === "pages" && <Pages setMessage={setMessage} onChange={loadCounts} />}
        {active === "events" && <Events setMessage={setMessage} onChange={loadCounts} />}
        {active === "inquiries" && <Inquiries setMessage={setMessage} onChange={loadCounts} />}
        {active === "subscribers" && <Subscribers />}
      </section>
    </main>
  </div>;
}

function Overview({ counts, setActive }) {
  return <><div className="flex items-center justify-between gap-[25px] border border-[#e8e2d5] bg-[#eee9dc] px-8 py-[29px] max-[600px]:flex-col max-[600px]:items-start max-[600px]:p-5"><div><p className="mb-2 font-mono text-[9px] uppercase tracking-[0.16em] text-[#9b875c]">YOUR SPACE, YOUR SOUND</p><h1 className="mb-2 font-display text-[35px] font-normal leading-tight max-[600px]:text-[29px]">Welcome to Vinyl.</h1><p className="m-0 text-xs leading-[1.7] text-[#6f695e]">Keep your site fresh, your calendar up to date, and every guest message close at hand.</p></div><a href={import.meta.env.VITE_WEBSITE_URL || "http://localhost:5173"} target="_blank" rel="noreferrer" className="min-h-10 cursor-pointer rounded-sm border border-[#ddd9d0] bg-white px-4 text-[11px] font-semibold text-[#39362f]">View live site ↗</a></div>
    <div className="my-[22px] grid grid-cols-4 gap-[15px] max-[900px]:grid-cols-2 max-[600px]:gap-2">{[["Pages managed", counts.pages, "pages"], ["Published events", counts.events, "events"], ["New inquiries", counts.inquiries, "inquiries"], ["Email subscribers", counts.subscribers, "subscribers"]].map(([label, count, view]) => <button key={label} onClick={() => setActive(view)} className="grid min-h-[135px] cursor-pointer grid-rows-[auto_1fr_auto] justify-items-start border border-line bg-white p-5 text-left text-[#39362f] hover:border-gold max-[600px]:min-h-[110px] max-[600px]:p-3"><span className="text-[11px] text-[#77736a]">{label}</span><strong className="font-display text-[32px] font-normal max-[600px]:text-[26px]">{count}</strong><small className="text-[10px] text-[#8a7956]">Manage {label.toLowerCase()} →</small></button>)}</div>
    <div className="border border-line bg-white p-[25px] max-[600px]:p-4"><div className="mb-5 flex items-center justify-between gap-[15px]"><div><p className="mb-[7px] font-mono text-[9px] uppercase tracking-[0.16em] text-[#9b875c]">A QUICK REMINDER</p><h2 className="m-0 font-display text-[25px] font-normal">Small updates, big atmosphere.</h2></div></div><p className="text-[13px] leading-[1.7] text-[#77736a]">Changes to your content and event listings appear on the website as soon as you save. Guest submissions and mailing-list consent are available only to signed-in administrators.</p></div>
  </>;
}

function Pages({ setMessage, onChange }) {
  const [pages, setPages] = useState([]);
  const [selected, setSelected] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const refresh = useCallback(async () => {
    try {
      const rows = await request("/admin/pages");
      setPages(rows);
      if (selected) setSelected(rows.find((page) => page.slug === selected.slug) || selected);
    } catch (cause) { setError(cause.message); }
  }, [selected]);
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
      setMessage("Page changes saved.");
      await refresh();
      onChange();
    } catch (cause) { setError(cause.message); }
    finally { setBusy(false); }
  }
  async function uploadImage(file) {
    const data = new FormData();
    data.append("image", file);
    try {
      const result = await request("/admin/upload", { method: "POST", body: data });
      const imageKey = Object.prototype.hasOwnProperty.call(content, "heroImage") ? "heroImage" : "image";
      updateContent(imageKey, result.url);
      setMessage("Image uploaded. Save the page to publish it.");
    } catch (cause) { setError(cause.message); }
  }
  async function deletePage() {
    if (!selected || selected.slug === "home" || !window.confirm(`Delete “${selected.title}”? This cannot be undone.`)) return;
    try {
      await request(`/admin/pages/${encodeURIComponent(selected.slug)}`, { method: "DELETE" });
      setSelected(null);
      setMessage("Page deleted.");
      await refresh();
      onChange();
    } catch (cause) { setError(cause.message); }
  }
  const imageField = useMemo(() => Object.keys(content).find((key) => /image/i.test(key)), [content]);

  return <div className="grid grid-cols-[minmax(210px,0.7fr)_minmax(0,1.7fr)] items-start gap-[18px] max-[900px]:grid-cols-1">
    <div className="border border-line bg-white px-3 py-[19px] max-[900px]:flex max-[900px]:flex-wrap max-[900px]:gap-[5px] max-[600px]:p-4"><div className="mb-5 flex items-center justify-between gap-[15px] max-[900px]:w-full max-[900px]:px-[7px]"><div><p className="mb-[7px] font-mono text-[9px] uppercase tracking-[0.16em] text-[#9b875c]">SITE CONTENT</p><h2 className="m-0 font-display text-[25px] font-normal">Pages</h2></div></div>
      {pages.map((page) => <button key={page.slug} className={selected?.slug === page.slug ? "my-1 grid w-full cursor-pointer gap-[5px] border-0 border-l-2 border-[#ba944b] bg-[#f5f2eb] p-3 text-left max-[900px]:w-auto max-[900px]:min-w-[135px]" : "my-1 grid w-full cursor-pointer gap-[5px] border-0 border-l-2 border-transparent bg-transparent p-3 text-left hover:border-[#ba944b] hover:bg-[#f5f2eb] max-[900px]:w-auto max-[900px]:min-w-[135px]"} onClick={() => { setSelected(page); setError(""); }}><span className="text-[11px] font-semibold">{page.title}</span><small className="font-mono text-[9px] text-[#888277]">/{page.slug === "home" ? "" : `${page.slug}/`}</small></button>)}
      <button className="mx-[6px] my-3 min-h-10 w-[calc(100%_-_12px)] cursor-pointer rounded-sm border border-[#ddd9d0] bg-white px-4 text-[11px] font-semibold text-[#39362f] max-[900px]:w-auto" onClick={() => { setSelected({ slug: "", title: "", metaDescription: "", content: { headline: "", intro: "" } }); setError(""); }}>+ Add a page</button>
    </div>
    <div className="min-w-0 border border-line bg-white p-[25px] max-[600px]:p-4"><div className="mb-5 flex items-center justify-between gap-[15px]"><div><p className="mb-[7px] font-mono text-[9px] uppercase tracking-[0.16em] text-[#9b875c]">PAGE EDITOR</p><h2 className="m-0 font-display text-[25px] font-normal">{selected ? selected.title || "New page" : "Choose a page"}</h2></div></div>
      {!selected ? <p className="text-[13px] leading-[1.7] text-[#77736a]">Choose a page from the list to edit its website content.</p> : <form onSubmit={save} className="grid gap-0">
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

function Events({ setMessage, onChange }) {
  const [events, setEvents] = useState([]);
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const refresh = useCallback(async () => {
    try { setEvents(await request("/admin/events")); } catch (cause) { setError(cause.message); }
  }, []);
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
      setMessage("Event saved.");
      await refresh();
      onChange();
    } catch (cause) { setError(cause.message); }
    finally { setBusy(false); }
  }
  async function remove(item) {
    if (!window.confirm(`Delete “${item.title}”?`)) return;
    try {
      await request(`/admin/events/${item.id}`, { method: "DELETE" });
      setMessage("Event deleted.");
      await refresh();
      onChange();
    } catch (cause) { setError(cause.message); }
  }
  return <div className="border border-line bg-white p-[25px] max-[600px]:p-4"><div className="mb-5 flex items-center justify-between gap-[15px]"><div><p className="mb-[7px] font-mono text-[9px] uppercase tracking-[0.16em] text-[#9b875c]">WHAT'S ON</p><h2 className="m-0 font-display text-[25px] font-normal">Events</h2></div><button className="min-h-10 cursor-pointer rounded-sm border border-transparent bg-ink px-4 text-[11px] font-semibold text-white disabled:cursor-wait disabled:opacity-60" onClick={() => editEvent(null)}>+ Add event</button></div>
    {error && <p className="text-xs leading-relaxed text-[#a8392b]" role="alert">{error}</p>}
    {editing && <form className="mb-7 border border-line bg-[#faf9f6] p-5" onSubmit={save}>
      <div className="grid grid-cols-2 gap-4 max-[600px]:grid-cols-1 max-[600px]:gap-0"><label className="my-[18px] grid gap-2 text-[11px] font-semibold">Title<input className="text-xs font-normal" required maxLength="200" value={editing.title} onChange={(event) => setEditing({ ...editing, title: event.target.value })} /></label><label className="my-[18px] grid gap-2 text-[11px] font-semibold">URL slug<input className="text-xs font-normal" required pattern="[a-z0-9-]+" value={editing.slug} onChange={(event) => setEditing({ ...editing, slug: event.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-") })} /></label></div>
      <div className="grid grid-cols-2 gap-4 max-[600px]:grid-cols-1 max-[600px]:gap-0"><label className="my-[18px] grid gap-2 text-[11px] font-semibold">Starts<input className="text-xs font-normal" required type="datetime-local" value={editing.startAt} onChange={(event) => setEditing({ ...editing, startAt: event.target.value })} /></label><label className="my-[18px] grid gap-2 text-[11px] font-semibold">Ends (optional)<input className="text-xs font-normal" type="datetime-local" value={editing.endAt} onChange={(event) => setEditing({ ...editing, endAt: event.target.value })} /></label></div>
      <label className="my-[18px] grid gap-2 text-[11px] font-semibold">Category<input className="text-xs font-normal" required value={editing.category} onChange={(event) => setEditing({ ...editing, category: event.target.value })} maxLength="100" /></label>
      <label className="my-[18px] grid gap-2 text-[11px] font-semibold">Description<textarea className="resize-y text-xs font-normal" required rows="3" value={editing.description} onChange={(event) => setEditing({ ...editing, description: event.target.value })} maxLength="4000" /></label>
      <label className="my-[18px] grid gap-2 text-[11px] font-semibold">Booking URL (HTTPS or mailto)<input className="text-xs font-normal" type="text" inputMode="url" value={editing.bookingUrl || ""} onChange={(event) => setEditing({ ...editing, bookingUrl: event.target.value })} /></label>
      <label className="flex items-center gap-2 text-[11px] font-semibold"><input className="w-auto" type="checkbox" checked={editing.published} onChange={(event) => setEditing({ ...editing, published: event.target.checked })} /> Published on the website</label>
      <div className="mt-5 flex items-center gap-2.5"><button className="min-h-10 cursor-pointer rounded-sm border border-transparent bg-ink px-4 text-[11px] font-semibold text-white disabled:cursor-wait disabled:opacity-60" disabled={busy}>{busy ? "Saving…" : "Save event"}</button><button type="button" className="min-h-10 cursor-pointer rounded-sm border border-[#ddd9d0] bg-white px-4 text-[11px] font-semibold text-[#39362f]" onClick={() => setEditing(null)}>Cancel</button></div>
    </form>}
    <div className="overflow-x-auto"><table className="w-full border-collapse text-[11px]"><thead><tr>{["Event", "Date", "Category", "Status", ""].map((heading, index) => <th className="bg-[#f8f7f4] px-2.5 py-3 text-left font-mono text-[9px] uppercase tracking-[0.08em] text-[#797469]" key={index}>{heading}</th>)}</tr></thead><tbody>{events.map((event) => <tr key={event.id}><td className="min-w-[180px] border-b border-[#eeece6] px-2.5 py-[14px]"><strong className="block">{event.title}</strong><small className="mt-[5px] block font-mono text-[9px] text-[#8d8679]">/{event.slug}/</small></td><td className="min-w-[100px] border-b border-[#eeece6] px-2.5 py-[14px]">{new Date(event.startAt).toLocaleDateString()}</td><td className="min-w-[100px] border-b border-[#eeece6] px-2.5 py-[14px]">{event.category}</td><td className="min-w-[100px] border-b border-[#eeece6] px-2.5 py-[14px]"><span className={event.published ? "w-fit rounded-full bg-[#e8f4eb] px-2 py-[5px] font-mono text-[9px] capitalize text-[#356b45]" : "w-fit rounded-full bg-[#f0eee8] px-2 py-[5px] font-mono text-[9px] capitalize text-[#766f62]"}>{event.published ? "Published" : "Draft"}</span></td><td className="min-w-[100px] border-b border-[#eeece6] px-2.5 py-[14px]"><div className="flex items-center gap-2.5 whitespace-nowrap"><button className="cursor-pointer border-0 bg-transparent p-[5px] text-[10px] text-[#53462b]" onClick={() => editEvent(event)}>Edit</button><button className="cursor-pointer border-0 bg-transparent p-[5px] text-[10px] text-[#a8392b]" onClick={() => remove(event)}>Delete</button></div></td></tr>)}</tbody></table></div>
  </div>;
}

function Inquiries({ setMessage, onChange }) {
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");
  const refresh = useCallback(async () => {
    try { setItems(await request("/admin/inquiries")); } catch (cause) { setError(cause.message); }
  }, []);
  useEffect(() => { refresh(); }, [refresh]);
  async function setStatus(item, status) {
    try {
      await request(`/admin/inquiries/${item.id}`, { method: "PATCH", body: JSON.stringify({ status }) });
      setMessage("Inquiry updated.");
      await refresh();
      onChange();
    } catch (cause) { setError(cause.message); }
  }
  return <div className="border border-line bg-white p-[25px] max-[600px]:p-4"><div className="mb-5 flex items-center justify-between gap-[15px]"><div><p className="mb-[7px] font-mono text-[9px] uppercase tracking-[0.16em] text-[#9b875c]">GUEST MESSAGES</p><h2 className="m-0 font-display text-[25px] font-normal">Inquiries</h2></div><button className="min-h-10 cursor-pointer rounded-sm border border-[#ddd9d0] bg-white px-4 text-[11px] font-semibold text-[#39362f]" onClick={refresh}>Refresh</button></div>
    <p className="text-[13px] leading-[1.7] text-[#77736a]">Contact, private-event, and selector requests. Guest information is visible only to signed-in administrators.</p>
    {error && <p className="text-xs leading-relaxed text-[#a8392b]" role="alert">{error}</p>}
    <div className="mt-5 grid gap-3">{items.map((item) => <article className={`border border-line p-[17px] ${item.status === "new" ? "border-l-[3px] border-l-gold" : ""}`} key={item.id}>
      <div className="flex justify-between gap-[15px] max-[600px]:items-start"><div className="flex flex-wrap items-center gap-2.5"><span className="w-fit rounded-full bg-[#f0eee8] px-2 py-[5px] font-mono text-[9px] capitalize text-[#766f62]">{item.type.replace("-", " ")}</span><strong className="text-xs">{item.name}</strong><small className="text-[10px] text-[#847f75]">{new Date(item.createdAt).toLocaleString()}</small></div><span className={`w-fit rounded-full bg-[#f0eee8] px-2 py-[5px] font-mono text-[9px] capitalize text-[#766f62] ${item.status === "new" ? "bg-[#fbf0d7] text-[#815e1f]" : ""}`}>{item.status}</span></div>
      <a className="mt-[11px] inline-block text-[11px] text-[#635434]" href={`mailto:${encodeURIComponent(item.email)}`}>{item.email}</a>{item.phone && <p className="text-[11px]">{item.phone}</p>}
      <p className="whitespace-pre-wrap text-[11px] leading-[1.7] text-[#504b43]">{item.message}</p>{item.details && Object.keys(item.details).length > 0 && <dl className="grid gap-1">{Object.entries(item.details).filter(([, value]) => value).map(([key, value]) => <div className="flex gap-2.5 text-[10px]" key={key}><dt className="min-w-[95px] text-[#827967]">{key}</dt><dd className="m-0">{key === "headshotUrl" ? <a className="text-[#635434]" href={String(value)} target="_blank" rel="noreferrer">View submitted photo ↗</a> : Array.isArray(value) ? value.join(", ") : String(value)}</dd></div>)}</dl>}
      <div className="flex items-center gap-2.5 whitespace-nowrap">{item.status !== "read" && <button className="cursor-pointer border-0 bg-transparent p-[5px] text-[10px] text-[#53462b]" onClick={() => setStatus(item, "read")}>Mark read</button>}{item.status !== "archived" && <button className="cursor-pointer border-0 bg-transparent p-[5px] text-[10px] text-[#53462b]" onClick={() => setStatus(item, "archived")}>Archive</button>}{item.status !== "new" && <button className="cursor-pointer border-0 bg-transparent p-[5px] text-[10px] text-[#53462b]" onClick={() => setStatus(item, "new")}>Mark new</button>}</div>
    </article>)}</div>
    {!items.length && !error && <p className="p-10 text-center text-xs text-[#77736a]">No inquiries have come in yet.</p>}
  </div>;
}

function Subscribers() {
  const [items, setItems] = useState([]);
  const [error, setError] = useState(""); 
  useEffect(() => { request("/admin/subscribers").then(setItems).catch((cause) => setError(cause.message)); }, []);
  return <div className="border border-line bg-white p-[25px] max-[600px]:p-4"><div className="mb-5 flex items-center justify-between gap-[15px]"><div><p className="mb-[7px] font-mono text-[9px] uppercase tracking-[0.16em] text-[#9b875c]">STAY IN TOUCH</p><h2 className="m-0 font-display text-[25px] font-normal">Email subscribers</h2></div></div>
    <p className="text-[13px] leading-[1.7] text-[#77736a]">People who opted in to receive marketing emails. Export this list from your database when needed.</p>
    {error && <p className="text-xs leading-relaxed text-[#a8392b]" role="alert">{error}</p>}
    <div className="overflow-x-auto"><table className="w-full border-collapse text-[11px]"><thead><tr>{["Name", "Email", "Consent", "Joined"].map((heading) => <th className="bg-[#f8f7f4] px-2.5 py-3 text-left font-mono text-[9px] uppercase tracking-[0.08em] text-[#797469]" key={heading}>{heading}</th>)}</tr></thead><tbody>{items.map((item) => <tr key={item.id}><td className="min-w-[100px] border-b border-[#eeece6] px-2.5 py-[14px]">{item.name || "—"}</td><td className="min-w-[100px] border-b border-[#eeece6] px-2.5 py-[14px]">{item.email}</td><td className="min-w-[100px] border-b border-[#eeece6] px-2.5 py-[14px]">{item.consent ? "Opted in" : "No consent"}</td><td className="min-w-[100px] border-b border-[#eeece6] px-2.5 py-[14px]">{new Date(item.createdAt).toLocaleDateString()}</td></tr>)}</tbody></table></div>
    {!items.length && !error && <p className="p-10 text-center text-xs text-[#77736a]">No subscribers yet.</p>}
  </div>;
}

export default App;
