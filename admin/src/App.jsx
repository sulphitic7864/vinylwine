import { useCallback, useEffect, useRef, useState } from "react";
import { request } from "./api.js";
import Toast from "./components/Toast.jsx";
import Login from "./pages/Login.jsx";
import Overview from "./pages/Overview.jsx";
import Pages from "./pages/Pages.jsx";
import Gallery from "./pages/Gallery.jsx";
import Events from "./pages/Events.jsx";
import Inquiries from "./pages/Inquiries.jsx";
import Subscribers from "./pages/Subscribers.jsx";

const views = [
  ["overview", "Overview", "⌂"],
  ["pages", "Pages", "▤"],
  ["gallery", "Gallery", "▧"],
  ["events", "Events", "◷"],
  ["inquiries", "Inquiries", "✉"],
  ["subscribers", "Subscribers", "◎"]
];

export default function App() {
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
