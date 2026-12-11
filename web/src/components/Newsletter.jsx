import { useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../api.js";
import { image } from "../siteData.js";

export default function Newsletter() {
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
  return <section className={"newsletter [position:relative] [isolation:isolate] [overflow:hidden] [padding:86px_22px] [background:#0d0a05] [text-align:center] [color:#f5f2ec] [&_h2]:[margin:0_0_16px] [&_h2]:[font:400_clamp(37px,_3.65vw,_52px)/1.14_var(--serif)] [&_h2_em]:[font-weight:400] [&_h2_em]:[color:#ef9f27] max-[640px]:[padding:64px_7vw]"}>
    <img className="pointer-events-none absolute inset-0 z-0 h-full w-full object-cover" src={image.newsletter} alt="" aria-hidden="true" loading="lazy" />
    <div className="stay-overlay pointer-events-none absolute inset-0 z-0 bg-[rgba(13,10,5,.9)]" aria-hidden="true" />
    <div className="newsletter-inner relative z-[1] mx-auto w-full max-w-[640px]">
      <h2>Stay In <em>Touch</em></h2>
      <p className="mx-auto max-w-[470px] text-[14px] leading-[1.85] text-[rgba(245,242,236,.62)]">First pours, new arrivals, and upcoming listening sessions, straight to your inbox.</p>
      <form onSubmit={submit} className={"newsletter-form [width:min(440px,_100%)] [min-height:420px] [margin:36px_auto_0] [padding:58px_48px_60px] [display:grid] [grid-template-columns:1fr] [gap:16px] [background:#1f1f1f] [text-align:left] max-[640px]:[padding:44px_26px_46px] max-[640px]:[width:100%]"}>
        <div className="mb-2 text-[#dda036] [font:400_14px_var(--mono)] tracking-[.25em]">STAY IN TOUCH</div>
        <label><span className="sr-only">Name</span><input className="h-[47px] w-full border border-[rgba(245,242,236,.75)] bg-transparent px-[18px] text-[12px] tracking-[.08em] text-[#f5f2ec] outline-[#dda036] placeholder:text-[rgba(245,242,236,.9)] [font-family:var(--mono)]" name="name" autoComplete="name" placeholder="Name" maxLength="160" /></label>
        <label><span className="sr-only">Email</span><input className="h-[47px] w-full border border-[rgba(245,242,236,.75)] bg-transparent px-[18px] text-[12px] tracking-[.08em] text-[#f5f2ec] outline-[#dda036] placeholder:text-[rgba(245,242,236,.9)] [font-family:var(--mono)]" name="email" type="email" autoComplete="email" placeholder="Email" required maxLength="254" /></label>
        <label className={"consent [display:flex] [align-items:flex-start] [gap:9px] [color:rgba(245,242,236,.62)] [font-size:11px] [line-height:1.6] [&_input]:[margin-top:2px] [&_input]:[accent-color:#dda036] [&_a]:[color:#f5f2ec]"}><input name="consent" type="checkbox" required /><span>I agree to receive marketing emails. <Link to="/privacy-policy/">Privacy policy</Link></span></label>
        <button className="h-[54px] w-full border border-[#dda036] bg-transparent [font:500_11px_var(--mono)] uppercase tracking-[.13em] text-[#dda036] transition-colors hover:bg-[#dda036] hover:text-[#171512] disabled:cursor-wait disabled:opacity-60" disabled={busy}>{busy ? "Sending…" : "SUBMIT"}</button>
        {status && <p className={"form-status [grid-column:1/-1] [margin:0] [color:#f5f2ec] [font-size:13px] [line-height:1.5]"} role="status">{status}</p>}
      </form>
    </div>
  </section>;
}
