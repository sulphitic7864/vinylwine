import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { apiRequest } from "../api.js";
import Layout from "../components/Layout.jsx";
import Seo from "../components/Seo.jsx";
import NotFound from "./NotFound.jsx";

export default function CmsPage() {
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
