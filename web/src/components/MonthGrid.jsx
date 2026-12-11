import { Link } from "react-router-dom";
import { venueDateKey } from "../utils/venueDate.js";

export default function MonthGrid({ month, events }) {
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
