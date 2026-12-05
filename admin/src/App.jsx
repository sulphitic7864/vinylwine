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
  return <main className="login-screen">
    <form className="login-card" onSubmit={submit}>
      <div className="admin-mark">VINYL<span>ADMINISTRATION</span></div>
      <p className="eyebrow">WELCOME BACK</p><h1>Sign in</h1>
      <p className="muted">Manage your pages, events, and guest messages.</p>
      <label>Email address<input name="email" type="email" autoComplete="username" required /></label>
      <label>Password<input name="password" type="password" autoComplete="current-password" required /></label>
      {error && <p className="error-message" role="alert">{error}</p>}
      <button className="primary-button" disabled={busy}>{busy ? "Signing in…" : "Sign in securely"}</button>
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

  return <div className="admin-shell">
    <aside className="sidebar">
      <div className="admin-mark">VINYL<span>ADMINISTRATION</span></div>
      <p className="side-label">WORKSPACE</p>
      <nav aria-label="Admin navigation">{views.map(([key, label, icon]) => <button key={key} className={active === key ? "side-link active" : "side-link"} onClick={() => { setActive(key); setMessage(""); }}><span>{icon}</span>{label}{key === "inquiries" && counts.inquiries > 0 && <b>{counts.inquiries}</b>}</button>)}</nav>
      <div className="sidebar-bottom"><a href={import.meta.env.VITE_WEBSITE_URL || "http://localhost:5173"} target="_blank" rel="noreferrer">↗ View website</a><button onClick={signOut}>↪ Sign out</button></div>
    </aside>
    <main className="admin-main">
      <header className="topbar"><div><span className="eyebrow">VINYL WINE BAR &amp; SHOP</span><strong>{views.find(([key]) => key === active)?.[1]}</strong></div><div className="user-chip"><span className="avatar">{(email || "A").slice(0, 1).toUpperCase()}</span><span>{email || "Administrator"}</span></div></header>
      <section className="workspace">
        {message && <div className="toast-message" role="status">{message}<button aria-label="Dismiss" onClick={() => setMessage("")}>×</button></div>}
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
  return <><div className="welcome"><div><p className="eyebrow">YOUR SPACE, YOUR SOUND</p><h1>Welcome to Vinyl.</h1><p>Keep your site fresh, your calendar up to date, and every guest message close at hand.</p></div><a href={import.meta.env.VITE_WEBSITE_URL || "http://localhost:5173"} target="_blank" rel="noreferrer" className="secondary-button">View live site ↗</a></div>
    <div className="stats-grid">{[["Pages managed", counts.pages, "pages"], ["Published events", counts.events, "events"], ["New inquiries", counts.inquiries, "inquiries"], ["Email subscribers", counts.subscribers, "subscribers"]].map(([label, count, view]) => <button key={label} onClick={() => setActive(view)} className="stat-card"><span>{label}</span><strong>{count}</strong><small>Manage {label.toLowerCase()} →</small></button>)}</div>
    <div className="panel-card"><div className="panel-heading"><div><p className="eyebrow">A QUICK REMINDER</p><h2>Small updates, big atmosphere.</h2></div></div><p className="muted">Changes to your content and event listings appear on the website as soon as you save. Guest submissions and mailing-list consent are available only to signed-in administrators.</p></div>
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

  return <div className="management-grid">
    <div className="list-panel panel-card"><div className="panel-heading"><div><p className="eyebrow">SITE CONTENT</p><h2>Pages</h2></div></div>
      {pages.map((page) => <button key={page.slug} className={selected?.slug === page.slug ? "list-item selected" : "list-item"} onClick={() => { setSelected(page); setError(""); }}><span>{page.title}</span><small>/{page.slug === "home" ? "" : `${page.slug}/`}</small></button>)}
      <button className="secondary-button full-width" onClick={() => { setSelected({ slug: "", title: "", metaDescription: "", content: { headline: "", intro: "" } }); setError(""); }}>+ Add a page</button>
    </div>
    <div className="panel-card editor-panel"><div className="panel-heading"><div><p className="eyebrow">PAGE EDITOR</p><h2>{selected ? selected.title || "New page" : "Choose a page"}</h2></div></div>
      {!selected ? <p className="muted">Choose a page from the list to edit its website content.</p> : <form onSubmit={save} className="editor-form">
        {selected.slug === "" && <label>URL slug<input value={selected.slug} onChange={(event) => setSelected({ ...selected, slug: event.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-") })} placeholder="our-story" required pattern="[a-z0-9-]+" /></label>}
        <label>Page title<input value={selected.title} onChange={(event) => setSelected({ ...selected, title: event.target.value })} maxLength="200" required /></label>
        <label>Search description<textarea value={selected.metaDescription || ""} onChange={(event) => setSelected({ ...selected, metaDescription: event.target.value })} maxLength="320" rows="2" /></label>
        {Object.entries(content).map(([key, value]) => <label key={key}>{key === "navigation" || key === "footerNavigation" ? `${key === "navigation" ? "Main menu" : "Footer menu"} links (one per line: Label|/path)` : key.replace(/([A-Z])/g, " $1").replace(/^./, (letter) => letter.toUpperCase())}
          {/intro|text|heading|headline|description|navigation/i.test(key) ? <textarea value={typeof value === "string" ? value : JSON.stringify(value)} onChange={(event) => updateContent(key, event.target.value)} rows={key.toLowerCase().includes("text") || key.toLowerCase().includes("intro") || key.toLowerCase().includes("navigation") ? 4 : 2} /> : <input value={typeof value === "string" ? value : JSON.stringify(value)} onChange={(event) => updateContent(key, event.target.value)} />}
        </label>)}
        {imageField && <label className="upload-field">Replace page image (JPG, PNG, WebP · 5 MB max)<input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => event.target.files?.[0] && uploadImage(event.target.files[0])} /></label>}
        {error && <p className="error-message" role="alert">{error}</p>}
        <div className="form-actions"><button className="primary-button" disabled={busy}>{busy ? "Saving…" : "Save page"}</button>{selected.slug && selected.slug !== "home" && <button className="danger-button" type="button" onClick={deletePage}>Delete page</button>}</div>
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
  return <div className="panel-card"><div className="panel-heading"><div><p className="eyebrow">WHAT'S ON</p><h2>Events</h2></div><button className="primary-button" onClick={() => editEvent(null)}>+ Add event</button></div>
    {error && <p className="error-message" role="alert">{error}</p>}
    {editing && <form className="event-editor" onSubmit={save}>
      <div className="field-pair"><label>Title<input required maxLength="200" value={editing.title} onChange={(event) => setEditing({ ...editing, title: event.target.value })} /></label><label>URL slug<input required pattern="[a-z0-9-]+" value={editing.slug} onChange={(event) => setEditing({ ...editing, slug: event.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-") })} /></label></div>
      <div className="field-pair"><label>Starts<input required type="datetime-local" value={editing.startAt} onChange={(event) => setEditing({ ...editing, startAt: event.target.value })} /></label><label>Ends (optional)<input type="datetime-local" value={editing.endAt} onChange={(event) => setEditing({ ...editing, endAt: event.target.value })} /></label></div>
      <label>Category<input required value={editing.category} onChange={(event) => setEditing({ ...editing, category: event.target.value })} maxLength="100" /></label>
      <label>Description<textarea required rows="3" value={editing.description} onChange={(event) => setEditing({ ...editing, description: event.target.value })} maxLength="4000" /></label>
      <label>Booking URL (HTTPS or mailto)<input type="text" inputMode="url" value={editing.bookingUrl || ""} onChange={(event) => setEditing({ ...editing, bookingUrl: event.target.value })} /></label>
      <label className="check-label"><input type="checkbox" checked={editing.published} onChange={(event) => setEditing({ ...editing, published: event.target.checked })} /> Published on the website</label>
      <div className="form-actions"><button className="primary-button" disabled={busy}>{busy ? "Saving…" : "Save event"}</button><button type="button" className="secondary-button" onClick={() => setEditing(null)}>Cancel</button></div>
    </form>}
    <div className="table-scroll"><table className="data-table"><thead><tr><th>Event</th><th>Date</th><th>Category</th><th>Status</th><th></th></tr></thead><tbody>{events.map((event) => <tr key={event.id}><td><strong>{event.title}</strong><small>/{event.slug}/</small></td><td>{new Date(event.startAt).toLocaleDateString()}</td><td>{event.category}</td><td><span className={event.published ? "status-pill published" : "status-pill"}>{event.published ? "Published" : "Draft"}</span></td><td className="row-actions"><button onClick={() => editEvent(event)}>Edit</button><button className="text-danger" onClick={() => remove(event)}>Delete</button></td></tr>)}</tbody></table></div>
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
  return <div className="panel-card"><div className="panel-heading"><div><p className="eyebrow">GUEST MESSAGES</p><h2>Inquiries</h2></div><button className="secondary-button" onClick={refresh}>Refresh</button></div>
    <p className="muted">Contact, private-event, and selector requests. Guest information is visible only to signed-in administrators.</p>
    {error && <p className="error-message" role="alert">{error}</p>}
    <div className="inquiry-list">{items.map((item) => <article className={`inquiry-card ${item.status === "new" ? "unread" : ""}`} key={item.id}>
      <div className="inquiry-head"><div><span className="status-pill">{item.type.replace("-", " ")}</span><strong>{item.name}</strong><small>{new Date(item.createdAt).toLocaleString()}</small></div><span className={`status-pill ${item.status === "new" ? "new" : ""}`}>{item.status}</span></div>
      <a href={`mailto:${encodeURIComponent(item.email)}`}>{item.email}</a>{item.phone && <p>{item.phone}</p>}
      <p className="message-text">{item.message}</p>{item.details && Object.keys(item.details).length > 0 && <dl className="details-list">{Object.entries(item.details).filter(([, value]) => value).map(([key, value]) => <div key={key}><dt>{key}</dt><dd>{key === "headshotUrl" ? <a href={String(value)} target="_blank" rel="noreferrer">View submitted photo ↗</a> : Array.isArray(value) ? value.join(", ") : String(value)}</dd></div>)}</dl>}
      <div className="row-actions">{item.status !== "read" && <button onClick={() => setStatus(item, "read")}>Mark read</button>}{item.status !== "archived" && <button onClick={() => setStatus(item, "archived")}>Archive</button>}{item.status !== "new" && <button onClick={() => setStatus(item, "new")}>Mark new</button>}</div>
    </article>)}</div>
    {!items.length && !error && <p className="empty-state">No inquiries have come in yet.</p>}
  </div>;
}

function Subscribers() {
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");
  useEffect(() => { request("/admin/subscribers").then(setItems).catch((cause) => setError(cause.message)); }, []);
  return <div className="panel-card"><div className="panel-heading"><div><p className="eyebrow">STAY IN TOUCH</p><h2>Email subscribers</h2></div></div>
    <p className="muted">People who opted in to receive marketing emails. Export this list from your database when needed.</p>
    {error && <p className="error-message" role="alert">{error}</p>}
    <div className="table-scroll"><table className="data-table"><thead><tr><th>Name</th><th>Email</th><th>Consent</th><th>Joined</th></tr></thead><tbody>{items.map((item) => <tr key={item.id}><td>{item.name || "—"}</td><td>{item.email}</td><td>{item.consent ? "Opted in" : "No consent"}</td><td>{new Date(item.createdAt).toLocaleDateString()}</td></tr>)}</tbody></table></div>
    {!items.length && !error && <p className="empty-state">No subscribers yet.</p>}
  </div>;
}

export default App;
