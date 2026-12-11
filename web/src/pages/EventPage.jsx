import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { apiRequest, fallbackEvents } from "../api.js";
import Layout from "../components/Layout.jsx";
import Seo from "../components/Seo.jsx";
import { venueDateTime } from "../utils/venueDate.js";

export default function EventPage() {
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
