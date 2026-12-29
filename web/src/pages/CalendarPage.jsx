import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import Layout from "../components/Layout.jsx";
import MonthGrid from "../components/MonthGrid.jsx";
import Seo from "../components/Seo.jsx";
import { useEvents } from "../hooks/useEvents.js";
import { venueDateKey, venueDateTime } from "../utils/venueDate.js";

export default function CalendarPage() {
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
        <nav className={"calendar-tabs [display:flex] [gap:4px] [padding:5px] [border-bottom:1px_solid_#d8d2c7] [&_a]:[padding:10px_15px] [&_a]:[color:#625b50] [&_a]:[font:14px_var(--club-sans)] [&_a]:[text-decoration:none] [&_a.selected]:[background:#eae5da] [&_a.selected]:[color:#211f1a]"} aria-label="Event calendar views"><Link className={view === "list" ? "selected" : ""} to="/events/list/">List</Link><Link className={view === "month" ? "selected" : ""} to="/events/month/">Month</Link><Link className={view === "day" ? "selected" : ""} to="/events/today/">Day</Link></nav>
        <div className={"calendar-actions [display:flex] [flex-wrap:wrap] [gap:17px] [margin:18px_0] [&_a]:[color:#665431] [&_a]:[font-size:12px] [&_a]:[text-decoration:none] max-[640px]:[gap:12px] max-[640px]:[&_a]:[font-size:12px]"}><a href={googleCalendarUrl} target="_blank" rel="noreferrer">Google Calendar ↗</a><a href={webcalUrl}>Subscribe to calendar</a><a href={feedUrl}>Export .ics</a><a href={outlookUrl} target="_blank" rel="noreferrer">Outlook ↗</a></div>
        {view === "month" && <label className={"date-filter [display:flex] [align-items:center] [gap:14px] [margin:15px_0] [color:#6d665c] [font-size:11px] [&_input]:[min-height:38px] [&_input]:[padding:7px] [&_input]:[border:1px_solid_#d4cdc0] [&_input]:[background:#fbf9f4] max-[640px]:[align-items:flex-start] max-[640px]:[flex-direction:column]"}>Select month<input type="month" value={month} onChange={(event) => setMonth(event.target.value)} /></label>}
        {view === "day" && <label className={"date-filter [display:flex] [align-items:center] [gap:14px] [margin:15px_0] [color:#6d665c] [font-size:11px] [&_input]:[min-height:38px] [&_input]:[padding:7px] [&_input]:[border:1px_solid_#d4cdc0] [&_input]:[background:#fbf9f4] max-[640px]:[align-items:flex-start] max-[640px]:[flex-direction:column]"}>Select date<input type="date" value={day} onChange={(event) => setDay(event.target.value)} /></label>}
        {error && <p className={"inline-notice [color:#70685e] [font-size:14px] [padding:12px] [background:#ece5d7]"} role="status">Displaying saved events. {error}</p>}
        {view === "month" ? <MonthGrid month={month} events={visibleEvents} /> : visibleEvents.length ? visibleEvents.map((event) => <Link key={event.slug} to={`/event/${event.slug}/`} className={"calendar-card [display:block] [padding:27px_0] [border-top:1px_solid_#d6d0c5] [text-decoration:none] [&:last-child]:[border-bottom:1px_solid_#d6d0c5] [&>_span]:[color:#5C5850] [&>_span]:[font:400_14px_var(--mono)] [&>_span]:[letter-spacing:.1em] [&>_span]:[text-transform:uppercase] [&_small]:[color:#5C5850] [&_small]:[font:400_14px_var(--mono)] [&_small]:[letter-spacing:.1em] [&_small]:[text-transform:uppercase] [&_h2]:[margin:10px_0] [&_h2]:[font:400_27px_var(--serif)] [&_p]:[color:#6f685f] [&_p]:[font-size:13px] [&_p]:[line-height:1.7]"}><span>{venueDateTime(event.startAt, { month: "long", day: "numeric", weekday: "long" })}</span><h2>{event.title}</h2><p>{event.description}</p><small>{event.category} · {venueDateTime(event.startAt, { hour: "numeric", minute: "2-digit" })}{event.endAt ? ` to ${venueDateTime(event.endAt, { hour: "numeric", minute: "2-digit" })}` : ""}</small></Link>) : <p className={"empty-events [color:#70685e] [font-size:14px]"}>No events match this view. Try another date or check back for new dates.</p>}
      </section>
    </main>
  </Layout>;
}
