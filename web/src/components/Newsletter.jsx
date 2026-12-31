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
  return <section className="newsletter relative isolate overflow-hidden bg-[#0d0a05] px-[clamp(24px,7vw,48px)] py-[clamp(72px,8vw,112px)] text-[#f5f2ec]">
    <img className="pointer-events-none absolute inset-0 z-0 h-full w-full object-cover" src={image.pour} alt="" aria-hidden="true" loading="lazy" />
    <div className="stay-overlay pointer-events-none absolute inset-0 z-0 bg-[rgba(13,10,5,.76)]" aria-hidden="true" />
    <div className="newsletter-inner relative z-[1] mx-auto grid w-full max-w-[1120px] grid-cols-[minmax(0,1fr)_minmax(0,454px)] items-center gap-[clamp(56px,9vw,132px)] max-[800px]:grid-cols-1 max-[800px]:gap-[72px] max-[640px]:gap-[70px]">
      <div className="gift-card-copy">
        <h2 className="mb-4 mt-0 [font:400_clamp(37px,_3.65vw,_52px)/1.14_var(--serif)]">Gift <em className="font-normal text-[#ef9f27]">Cards</em></h2>
        <p className="mb-7 mt-0 max-w-[450px] text-[16px] leading-[1.65] text-[rgba(245,242,236,.82)]">For a glass at the bar or a bottle to take home.</p>
        <a className="inline-flex min-h-[50px] w-fit min-w-[230px] items-center justify-between gap-8 rounded-sm bg-[#9b5b0d] px-6 font-sans text-[14px] font-semibold tracking-[.1em] text-[#f5f2ec] no-underline transition-colors hover:bg-[#ba7517] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ef9f27] max-[800px]:w-full" href="https://wine.sipspinsavor.com/" target="_blank" rel="noreferrer">
          BUY A GIFT CARD <span aria-hidden="true">↗</span>
        </a>
      </div>
      <div className="newsletter-content">
        <h2 className="mb-4 mt-0 [font:400_clamp(37px,_3.65vw,_52px)/1.14_var(--serif)]">Stay In <em className="font-normal text-[#ef9f27]">Touch</em></h2>
        <p className="mb-7 mt-0 max-w-[470px] text-[16px] leading-[1.65] text-[rgba(245,242,236,.82)]">First pours, new arrivals, and upcoming listening sessions, straight to your inbox.</p>
      <form onSubmit={submit} className="newsletter-form grid w-full grid-cols-1 gap-4 bg-[#1f1f1f] px-12 py-11 text-left max-[640px]:px-6 max-[640px]:py-9">
        <div className="mb-1 font-mono text-[14px] tracking-[.25em] text-[#dda036]">STAY IN TOUCH</div>
        <label><span className="sr-only">Name</span><input className="h-[47px] w-full border border-[rgba(245,242,236,.75)] bg-transparent px-[18px] text-[12px] tracking-[.08em] text-[#f5f2ec] outline-[#dda036] placeholder:text-[rgba(245,242,236,.9)] [font-family:var(--mono)]" name="name" autoComplete="name" placeholder="Name" maxLength="160" /></label>
        <label><span className="sr-only">Email</span><input className="h-[47px] w-full border border-[rgba(245,242,236,.75)] bg-transparent px-[18px] text-[12px] tracking-[.08em] text-[#f5f2ec] outline-[#dda036] placeholder:text-[rgba(245,242,236,.9)] [font-family:var(--mono)]" name="email" type="email" autoComplete="email" placeholder="Email" required maxLength="254" /></label>
        <label className={"consent [display:flex] [align-items:flex-start] [gap:9px] [color:rgba(245,242,236,.62)] [font-size:14px] [line-height:1.6] [&_input]:[margin-top:2px] [&_input]:[accent-color:#dda036] [&_a]:[color:#f5f2ec]"}><input name="consent" type="checkbox" required /><span>I agree to receive marketing emails. <Link to="/privacy-policy/">Privacy policy</Link></span></label>
        <button className="h-[54px] w-full border border-[#dda036] bg-transparent [font:500_14px_var(--club-sans)] uppercase tracking-[.13em] text-[#dda036] transition-colors hover:bg-[#dda036] hover:text-[#171512] disabled:cursor-wait disabled:opacity-60" disabled={busy}>{busy ? "Sending…" : "SUBMIT"}</button>
        {status && <p className={"form-status [grid-column:1/-1] [margin:0] [color:#f5f2ec] [font-size:13px] [line-height:1.5]"} role="status">{status}</p>}
      </form>
      </div>
    </div>
  </section>;
}
