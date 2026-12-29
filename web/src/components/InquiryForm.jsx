import { useEffect, useState } from "react";
import { apiRequest } from "../api.js";
import { choiceGroupClass, inquirySubmitClass } from "../siteData.js";
import { getWineTourOptionLabel } from "../wineTours.js";

export default function InquiryForm({ type = "contact", tourTrips = [], defaultTourId = "" }) {
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const [messageLength, setMessageLength] = useState(0);
  const [selectedTourIds, setSelectedTourIds] = useState(() => defaultTourId ? [defaultTourId] : []);
  useEffect(() => {
    setSelectedTourIds(defaultTourId ? [defaultTourId] : []);
  }, [defaultTourId]);
  const isContact = type === "contact";
  const isEvent = type === "private-event";
  const isReservation = type === "reservation";
  const isClub = type === "wine-club";
  const isTour = type === "wine-tour";
  const isSelector = type === "selector";
  const hasNames = isEvent || isReservation || isClub || isTour || isSelector;
  const heading = isEvent || isClub || isTour ? "Your Details" : isReservation ? "Request a Table" : isSelector ? "Your Selector Application" : "Send a Message";
  function toggleTourInterest(tourId, checked) {
    setSelectedTourIds((current) => checked
      ? [...new Set([...current, tourId])]
      : current.filter((id) => id !== tourId));
  }
  async function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    if (isTour && String(data.get("phone") || "").trim()) {
      setStatus("Please leave the Phone validation field blank.");
      return;
    }
    const email = String(data.get("email") || "").trim();
    if (!isContact && !isEvent && !isReservation && !isClub && !isTour && !isSelector && email.toLowerCase() !== String(data.get("confirmEmail")).trim().toLowerCase()) {
      setStatus("The email addresses do not match.");
      return;
    }
    const name = isSelector
      ? `${data.get("artistName")} (${data.get("legalFirstName")} ${data.get("legalLastName")})`
      : hasNames || isContact
      ? `${data.get("firstName")} ${data.get("lastName")}`.trim()
      : String(data.get("name") || "").trim();
    let message = String(data.get("message") || "").trim();
    let details = {};
    if (isEvent) details = { eventDate: data.get("eventDate"), guestCount: data.get("guestCount"), eventType: data.get("eventType") };
    if (isReservation) {
      message ||= "Wine Club table reservation request";
      details = { requestedDate: data.get("eventDate"), guestCount: data.get("guestCount"), wineClubMember: data.get("wineClubMember") };
    }
    if (isClub) {
      message ||= `Wine Club membership request: ${data.get("membershipTier")}`;
      details = { membershipTier: data.get("membershipTier"), bubblesDrop: data.get("bubblesDrop"), tourInterest: data.getAll("tourInterest") };
    }
    if (isTour) {
      const tourIds = data.getAll("tourInterest").map((value) => String(value));
      const tourInterests = tourIds.map((id) => tourTrips.find((trip) => trip.id === id)).filter(Boolean).map(getWineTourOptionLabel);
      message ||= `Wine tour information request${tourInterests.length ? `: ${tourInterests.join(", ")}` : ""}`;
      details = { wineClubMember: data.get("wineClubMember"), tourInterest: tourIds };
    }
    if (isSelector) {
      message = String(data.get("setDescription") || "").trim();
      details = {
        selectorName: data.get("artistName"),
        legalName: `${data.get("legalFirstName")} ${data.get("legalLastName")}`.trim(),
        style: data.get("style"),
        equipment: data.getAll("equipment"),
        equipmentNotes: data.get("equipmentNotes"),
        nights: data.getAll("nights"),
        residency: data.get("residency"),
        instagram: data.get("instagram"),
        tiktok: data.get("tiktok"),
        website: data.get("website"),
        affiliations: data.get("affiliations"),
        otherNotes: data.get("otherNotes"),
        recordingConsent: data.get("recordingConsent") === "on",
        hourlyRate: data.get("hourlyRate"),
        paymentPreference: data.get("paymentPreference"),
        zelleId: data.get("zelleId")
      };
    }
    const payload = { type, name, email, phone: data.get("phone"), message, details };
    setBusy(true);
    setStatus("");
    try {
      let body = JSON.stringify(payload);
      if (isSelector) {
        const multipart = new FormData();
        multipart.append("payload", JSON.stringify(payload));
        const photo = data.get("headshot");
        if (photo instanceof File && photo.size > 0) multipart.append("headshot", photo);
        body = multipart;
      }
      const result = await apiRequest("/public/inquiries", {
        method: "POST",
        body
      });
      setStatus(result.message);
      form.reset();
      if (isContact) setMessageLength(0);
    } catch (error) {
      setStatus(error.message);
    } finally { setBusy(false); }
  }
  return <form className={"inquiry-form [&_label]:[display:grid] [&_label]:[gap:8px] [&_label]:[color:#48443c] [&_label]:[font-size:11px] [&_input]:[width:100%] [&_input]:[min-height:47px] [&_input]:[padding:12px] [&_input]:[border:1px_solid_#d4cdc0] [&_input]:[border-radius:0] [&_input]:[background:#faf8f3] [&_input]:[color:#211f1a] [&_select]:[width:100%] [&_select]:[min-height:47px] [&_select]:[padding:12px] [&_select]:[border:1px_solid_#d4cdc0] [&_select]:[border-radius:0] [&_select]:[background:#faf8f3] [&_select]:[color:#211f1a] [&_textarea]:[width:100%] [&_textarea]:[min-height:47px] [&_textarea]:[padding:12px] [&_textarea]:[border:1px_solid_#d4cdc0] [&_textarea]:[border-radius:0] [&_textarea]:[background:#faf8f3] [&_textarea]:[color:#211f1a] [&_textarea]:[resize:vertical] [display:grid] [gap:18px] [&_h3]:[margin:0_0_3px] [&_h3]:[font:400_25px_var(--serif)] [&_label_b]:[color:#92866f] [&_label_b]:[font-size:9px] [&_label_b]:[font-weight:400] [&_button]:[justify-self:start]"} onSubmit={submit}>
    <>
      <h3>{heading}</h3>
      {isContact ? <fieldset className="min-w-0 border border-[#a3a3a3] px-[2px] pb-[2px]">
        <legend id="contact-name-label" className="px-[2px] [font-family:var(--club-mono)] text-[9px] font-light uppercase tracking-[.07em] text-[#48443c]">Name <b className="text-[#92866f] font-normal">(Required)</b></legend>
        <div className="grid gap-2 pt-4">
          <label className="contact-subfield">First<input name="firstName" required autoComplete="given-name" maxLength="80" aria-label="First Name" /></label>
          <label className="contact-subfield">Last<input name="lastName" required autoComplete="family-name" maxLength="80" aria-label="Last Name" /></label>
        </div>
      </fieldset> : hasNames ? <>
      <div className={"field-pair [display:grid] [grid-template-columns:1fr_1fr] [gap:16px] max-[640px]:[grid-template-columns:1fr] max-[640px]:[gap:18px]"}>
        <label><span>First Name <b>(Required)</b></span><input name="firstName" required autoComplete="given-name" maxLength="80" placeholder="First" /></label>
        <label><span>Last Name <b>(Required)</b></span><input name="lastName" required autoComplete="family-name" maxLength="80" placeholder="Last" /></label>
      </div>
      </> : <label>Name <b>(Required)</b><input name="name" required autoComplete="name" maxLength="160" /></label>}
    </>
    {isContact ? <fieldset className="min-w-0 border border-[#a3a3a3] px-[2px] pb-[2px]">
      <legend className="px-[2px] [font-family:var(--club-mono)] text-[9px] font-light uppercase tracking-[.07em] text-[#48443c]">Contact</legend>
      <div className="grid gap-[18px] pt-4">
        <div role="group" aria-labelledby="contact-email-label" className="grid gap-2">
          <span id="contact-email-label" className="[font-family:var(--club-mono)] text-[9px] font-light uppercase tracking-[.07em] text-[#48443c]">Email <b className="text-[#92866f] font-normal">(Required)</b></span>
          <input className="[font-family:var(--club-mono)] text-[9px] font-light" name="email" type="email" required autoComplete="email" maxLength="254" placeholder="Enter Email" aria-label="Email" />
        </div>
        <label>Phone<input name="phone" type="tel" autoComplete="tel" maxLength="50" placeholder="(999) 999-9999" /></label>
      </div>
    </fieldset> : <label><span>Email <b>(Required)</b></span><input name="email" type="email" required autoComplete="email" maxLength="254" /></label>}
    {isTour && <label><span>Phone</span><input name="phone" type="text" autoComplete="new-password" maxLength="50" /><small id="wine-tour-phone-note" className="[font-family:var(--club-sans)] text-[11px] italic normal-case tracking-normal text-[#92866f]">This field is for validation purposes and should be left unchanged.</small></label>}
    {!hasNames && !isContact && <label>Confirm Email<input name="confirmEmail" type="email" required /></label>}
    {!isTour && !isContact && <label>Phone<input name="phone" type="tel" autoComplete="tel" maxLength="50" placeholder="(510) 000-0000" /></label>}
    {isEvent && <>
      <div className={"field-pair [display:grid] [grid-template-columns:1fr_1fr] [gap:16px] items-start max-[640px]:[grid-template-columns:1fr] max-[640px]:[gap:18px]"}>
        <label>Event Date<input name="eventDate" type="text" inputMode="numeric" placeholder="mm/dd/yyyy" /><small aria-hidden="true" className="text-[9px] leading-[14px] text-[#aaa69d]">*</small></label>
        <label>Estimated Guest Count<input name="guestCount" type="number" min="1" max="500" /></label>
      </div>
      <label>Type of Event<select name="eventType" defaultValue=""><option value="">Select event type</option><option>Winemaker Dinner</option><option>Corporate Event</option><option>Birthday / Celebration</option><option>Wedding / Rehearsal</option><option>Brand Activation</option><option>Other</option></select></label>
    </>}
    {isReservation && <>
      <div className={"field-pair [display:grid] [grid-template-columns:1fr_1fr] [gap:16px] max-[640px]:[grid-template-columns:1fr] max-[640px]:[gap:18px]"}><label>Requested Date<input name="eventDate" type="date" required /></label><label>Party Size<input name="guestCount" type="number" min="1" max="20" required /></label></div>
      <label>Are you a Wine Club member?<select name="wineClubMember" required defaultValue=""><option value="">Choose one</option><option value="yes">Yes</option><option value="no">No</option></select></label>
      <label>Anything we should know?<textarea name="message" rows="3" maxLength="1000" /></label>
    </>}
    {isClub && <>
      <label>Membership Tier <b>(Required)</b><select name="membershipTier" required defaultValue=""><option value="">Select a tier</option><option value="The Novice — $69/month">The Novice — $69/month</option><option value="The Nostalgist — $149/month">The Nostalgist — $149/month</option></select></label>
      <label>Bubbles Drop Add-On <select name="bubblesDrop" defaultValue=""><option value="">Add Bubbles Drop?</option><option value="Yes — Add Bubbles Drop ($63/month)">Yes — Add Bubbles Drop ($63/month)</option><option value="No thanks">No thanks</option></select></label>
      <fieldset className={choiceGroupClass}>
        <legend>Wine Tour Interest</legend>
        {tourTrips.map((tour) => <label key={tour.id}><input type="checkbox" name="tourInterest" value={tour.id} checked={selectedTourIds.includes(tour.id)} onChange={(event) => toggleTourInterest(tour.id, event.target.checked)} /><span className="!text-[16px]">{getWineTourOptionLabel(tour)}</span></label>)}
        {!tourTrips.length && <p className="m-0 px-2 py-2 text-[14px] text-[#5C5850]">No trips are currently listed.</p>}
      </fieldset>
      <label>Anything you'd like us to know?<textarea name="message" rows="3" maxLength="1000" /></label>
    </>}
    {isTour && <>
      <fieldset className={choiceGroupClass}>
        <legend>Are you a wine club member?</legend>
        <label><input type="radio" name="wineClubMember" value="Yes" /><span>Yes</span></label>
        <label><input type="radio" name="wineClubMember" value="No" /><span>No</span></label>
      </fieldset>
      <fieldset className={choiceGroupClass}>
        <legend>Wine Tour Interest</legend>
        {tourTrips.map((tour) => <label key={tour.id}><input type="checkbox" name="tourInterest" value={tour.id} checked={selectedTourIds.includes(tour.id)} onChange={(event) => toggleTourInterest(tour.id, event.target.checked)} /><span className="!text-[16px]">{getWineTourOptionLabel(tour)}</span></label>)}
        {!tourTrips.length && <p className="m-0 px-2 py-2 text-[14px] text-[#5C5850]">No trips are currently listed.</p>}
        <p className="m-0 px-2 pt-2 text-[10px] italic leading-[1.6] text-[#70695e]">Let us know which trips you're interested in — we'll reach out with details.</p>
      </fieldset>
    </>}
    {isSelector && <>
      <section className={"form-section [padding:20px_0] [border-top:1px_solid_#d5cec0] [&_h4]:[margin:0_0_14px] [&_h4]:[color:#62553b] [&_h4]:[font:10px_var(--mono)] [&_h4]:[letter-spacing:.12em] [&_small]:[color:#70695e] [&_small]:[font-size:10px] [&_small]:[line-height:1.6] [&.fine-print]:[color:#70695e] [&.fine-print]:[font-size:10px] [&.fine-print]:[line-height:1.6] [&_a]:[color:#69542f] [&_a]:[font-size:11px]"}><h4>01 — Your Identity</h4>
        <label>Selector / DJ Name <b>(Required)</b><input name="artistName" required maxLength="120" /></label>
        <div className={"field-pair [display:grid] [grid-template-columns:1fr_1fr] [gap:16px] max-[640px]:[grid-template-columns:1fr] max-[640px]:[gap:18px]"}><label>Legal First Name <b>(Required)</b><input name="legalFirstName" required autoComplete="given-name" maxLength="80" /></label><label>Legal Last Name <b>(Required)</b><input name="legalLastName" required autoComplete="family-name" maxLength="80" /></label></div>
      </section>
      <section className={"form-section [padding:20px_0] [border-top:1px_solid_#d5cec0] [&_h4]:[margin:0_0_14px] [&_h4]:[color:#62553b] [&_h4]:[font:10px_var(--mono)] [&_h4]:[letter-spacing:.12em] [&_small]:[color:#70695e] [&_small]:[font-size:10px] [&_small]:[line-height:1.6] [&.fine-print]:[color:#70695e] [&.fine-print]:[font-size:10px] [&.fine-print]:[line-height:1.6] [&_a]:[color:#69542f] [&_a]:[font-size:11px]"}><h4>02 — Your Sound</h4>
        <label>Describe your selector style <b>(Required)</b><textarea name="style" required rows="3" maxLength="1000" /></label>
        <label>Describe the set or evening you'd bring to Vinyl <b>(Required)</b><textarea name="setDescription" required rows="4" maxLength="2000" /></label>
      </section>
      <section className={"form-section [padding:20px_0] [border-top:1px_solid_#d5cec0] [&_h4]:[margin:0_0_14px] [&_h4]:[color:#62553b] [&_h4]:[font:10px_var(--mono)] [&_h4]:[letter-spacing:.12em] [&_small]:[color:#70695e] [&_small]:[font-size:10px] [&_small]:[line-height:1.6] [&.fine-print]:[color:#70695e] [&.fine-print]:[font-size:10px] [&.fine-print]:[line-height:1.6] [&_a]:[color:#69542f] [&_a]:[font-size:11px]"}><h4>03 — Photo / Headshot</h4>
        <label>Headshot or press photo<input name="headshot" type="file" accept="image/jpeg,image/png" /><small>JPG or PNG · 2 MB max · Used for event promotion only.</small></label>
      </section>
      <section className={"form-section [padding:20px_0] [border-top:1px_solid_#d5cec0] [&_h4]:[margin:0_0_14px] [&_h4]:[color:#62553b] [&_h4]:[font:10px_var(--mono)] [&_h4]:[letter-spacing:.12em] [&_small]:[color:#70695e] [&_small]:[font-size:10px] [&_small]:[line-height:1.6] [&.fine-print]:[color:#70695e] [&.fine-print]:[font-size:10px] [&.fine-print]:[line-height:1.6] [&_a]:[color:#69542f] [&_a]:[font-size:11px]"}><h4>04 — Equipment Needs</h4>
        <fieldset className={choiceGroupClass}>
          <label><input type="checkbox" name="equipment" value="House Technics SL-1200 turntables" /><span>I'll use the house Technics SL-1200 turntables — vinyl only, 45s and 33s welcome.</span></label>
          <label><input type="checkbox" name="equipment" value="House mixer" /><span>I'll use the house mixer.</span></label>
          <label><input type="checkbox" name="equipment" value="Bringing own mixer" /><span>I'm bringing my own mixer — include make and model in notes.</span></label>
        </fieldset>
        <p className={"fine-print [font-size:10px]"}>If you use the house mixer, reconnect it exactly as found. Bring your own needles; replace the house needles before leaving. The setup you arrived to is the setup you leave behind.</p>
        <label>Other Equipment Notes<textarea name="equipmentNotes" rows="2" maxLength="500" /></label>
      </section>
      <section className={"form-section [padding:20px_0] [border-top:1px_solid_#d5cec0] [&_h4]:[margin:0_0_14px] [&_h4]:[color:#62553b] [&_h4]:[font:10px_var(--mono)] [&_h4]:[letter-spacing:.12em] [&_small]:[color:#70695e] [&_small]:[font-size:10px] [&_small]:[line-height:1.6] [&.fine-print]:[color:#70695e] [&.fine-print]:[font-size:10px] [&.fine-print]:[line-height:1.6] [&_a]:[color:#69542f] [&_a]:[font-size:11px]"}><h4>05 — Nights You're Interested In</h4>
        <p className={"fine-print [font-size:10px]"}>These are uptempo nights. We do not program hard rock, house, techno, country, or Christian and religious music.</p>
        <fieldset className={choiceGroupClass}>
          <label><input type="checkbox" name="nights" value="Fridays — uptempo soul, hip-hop, R&B, funk, reggae, disco" /><span>Fridays — Uptempo · Soul, Hip-Hop, R&amp;B, Funk, Reggae, Disco.</span></label>
          <label><input type="checkbox" name="nights" value="Saturdays — uptempo soul, hip-hop, R&B, funk, reggae, disco" /><span>Saturdays — Uptempo · Same vibe as Friday.</span></label>
          <label><input type="checkbox" name="nights" value="Sunday afternoons — jazz, soul, neo-soul, Brazilian" /><span>Sunday Afternoons — Uptempo with ease · Jazz, Soul, Neo-Soul, Brazilian.</span></label>
        </fieldset>
      </section>
      <section className={"form-section [padding:20px_0] [border-top:1px_solid_#d5cec0] [&_h4]:[margin:0_0_14px] [&_h4]:[color:#62553b] [&_h4]:[font:10px_var(--mono)] [&_h4]:[letter-spacing:.12em] [&_small]:[color:#70695e] [&_small]:[font-size:10px] [&_small]:[line-height:1.6] [&.fine-print]:[color:#70695e] [&.fine-print]:[font-size:10px] [&.fine-print]:[line-height:1.6] [&_a]:[color:#69542f] [&_a]:[font-size:11px]"}><h4>06 — Residency Interest</h4><label>Would you be interested in a residency?<select name="residency" required defaultValue=""><option value="">Choose one</option><option>Yes — I'm interested in a residency</option><option>No — one-time or occasional booking</option></select></label></section>
      <section className={"form-section [padding:20px_0] [border-top:1px_solid_#d5cec0] [&_h4]:[margin:0_0_14px] [&_h4]:[color:#62553b] [&_h4]:[font:10px_var(--mono)] [&_h4]:[letter-spacing:.12em] [&_small]:[color:#70695e] [&_small]:[font-size:10px] [&_small]:[line-height:1.6] [&.fine-print]:[color:#70695e] [&.fine-print]:[font-size:10px] [&.fine-print]:[line-height:1.6] [&_a]:[color:#69542f] [&_a]:[font-size:11px]"}><h4>07 — Links &amp; Affiliations</h4>
        <div className={"field-pair [display:grid] [grid-template-columns:1fr_1fr] [gap:16px] max-[640px]:[grid-template-columns:1fr] max-[640px]:[gap:18px]"}><label>Instagram<input name="instagram" type="url" placeholder="https://" /></label><label>TikTok<input name="tiktok" type="url" placeholder="https://" /></label></div>
        <label>Website / SoundCloud / Mixcloud<input name="website" type="url" placeholder="https://" /></label>
        <label>Crews, Collectives, Labels<input name="affiliations" maxLength="300" /></label>
        <label>Anything Else<textarea name="otherNotes" rows="3" maxLength="1000" /></label>
      </section>
      <section className={"form-section [padding:20px_0] [border-top:1px_solid_#d5cec0] [&_h4]:[margin:0_0_14px] [&_h4]:[color:#62553b] [&_h4]:[font:10px_var(--mono)] [&_h4]:[letter-spacing:.12em] [&_small]:[color:#70695e] [&_small]:[font-size:10px] [&_small]:[line-height:1.6] [&.fine-print]:[color:#70695e] [&.fine-print]:[font-size:10px] [&.fine-print]:[line-height:1.6] [&_a]:[color:#69542f] [&_a]:[font-size:11px]"}><h4>08 — Recording Consent</h4>
        <p className={"fine-print [font-size:10px]"}>Your set may be recorded for audio and video and used for promotion. Request removal any time at <a href="mailto:hello@vinylwinebar.com">hello@vinylwinebar.com</a>.</p>
        <label className={"check-label [&_input]:[width:auto] [&_input]:[min-height:0] [&_input]:[margin:3px_0_0] [&_input]:[accent-color:#786038] [display:flex] [align-items:flex-start] [gap:9px]"}><input name="recordingConsent" type="checkbox" required /> I understand and consent to the recording policy.</label>
      </section>
      <section className={"form-section [padding:20px_0] [border-top:1px_solid_#d5cec0] [&_h4]:[margin:0_0_14px] [&_h4]:[color:#62553b] [&_h4]:[font:10px_var(--mono)] [&_h4]:[letter-spacing:.12em] [&_small]:[color:#70695e] [&_small]:[font-size:10px] [&_small]:[line-height:1.6] [&.fine-print]:[color:#70695e] [&.fine-print]:[font-size:10px] [&.fine-print]:[line-height:1.6] [&_a]:[color:#69542f] [&_a]:[font-size:11px]"}><h4>09 — Payment Preference</h4>
        <label>Preferred hourly rate (typically a 3-hour set) <b>(Required)</b><input name="hourlyRate" type="number" min="1" step="1" required /></label>
        <p className={"fine-print [font-size:10px]"}>A W9 is required before your first payout. Payment may occasionally arrive the following day.</p>
        <label>Payment Preference <b>(Required)</b><select name="paymentPreference" required defaultValue=""><option value="">Choose one</option><option>Zelle</option><option>Paper Check — allow up to 3 business days</option></select></label>
        <label>Zelle ID<input name="zelleId" maxLength="160" /></label>
        <a href="https://sipspinsavor.com/wp-content/uploads/2026/05/W9-VINYL-WINE-BAR.pdf" target="_blank" rel="noreferrer">Download W9 ↗</a>
      </section>
    </>}
    {isContact ? <label><span>Comments <b>(Required)</b></span><small className="contact-comments-help text-[11px] italic leading-[1.5] text-[#81796e]">Please let us know what's on your mind. Have a question for us? Ask away.</small>
      <textarea name="message" rows="5" maxLength="600" required onChange={(event) => setMessageLength(event.target.value.length)} />
      <small className="contact-comments-count text-[10px] italic leading-[1.5] text-[#81796e]">{messageLength} of 600 max characters</small>
    </label> : !isReservation && !isClub && !isTour && !isSelector &&     <label>{isEvent ? "Tell us about your event" : <>Comments <b>(Required)</b></>}
      <textarea className={isEvent ? "!min-h-[220px]" : undefined} name="message" rows={isEvent ? 10 : 5} maxLength={isEvent ? 2000 : 600} required placeholder={isEvent ? "A little about what you're envisioning — vibe, format, any special requests." : "Please let us know what's on your mind."} />
    </label>}
    <button className={inquirySubmitClass} disabled={busy}>{busy ? "Sending…" : isClub ? "Submit & Join the Club" : isEvent || isReservation ? "Send Inquiry" : isTour ? "Submit & Join Waitlist" : isSelector ? "Submit Application" : "Submit"} {!isEvent && !isContact && <span aria-hidden="true">→</span>}</button>
    {status && <p className={"form-status [grid-column:1/-1] [margin:0] [color:#51462f] [font-size:13px] [line-height:1.5]"} role="status">{status}</p>}
  </form>;
}
