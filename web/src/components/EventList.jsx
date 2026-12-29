import { Link } from "react-router-dom";
import { useEvents } from "../hooks/useEvents.js";
import { venueDateTime } from "../utils/venueDate.js";

export default function EventList() {
  const { events, error } = useEvents();
  return <section className={"events-section [&_h2]:[margin:0_0_23px] [&_h2]:[font:400_clamp(37px,_4.7vw,_62px)/1.14_var(--serif)] [padding:100px_8vw_76px] [&_h2]:[margin-bottom:35px] [&_h2_em]:[font-weight:400] max-[640px]:[padding:65px_7vw_54px]"} id="events">
    <div className={"section-kicker [font:400_10px_var(--mono)] [letter-spacing:.19em] [text-transform:uppercase] [margin-bottom:20px] [color:#887b64] [font-size:9px] before:[content:''] before:[display:inline-block] before:[width:36px] before:[height:1px] before:[margin-right:20px] before:[vertical-align:middle] before:[background:#887b64]"}>WHAT'S ON</div>
    <h2>Upcoming <em>Events</em></h2>
    <p className={"member-note [width:fit-content] [margin:0_0_28px] [padding:12px_17px] [border:1px_solid_#cfaa5e] [border-radius:30px] [color:#71592d] [font:12px_var(--mono)] [letter-spacing:.12em] [transition:background-color_.2s,_border-color_.2s] [&:hover]:[border-color:#ff9815] [&:hover]:[background:#fffaf0]"}>RESERVATIONS FOR WINE CLUB MEMBERS ONLY</p>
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
