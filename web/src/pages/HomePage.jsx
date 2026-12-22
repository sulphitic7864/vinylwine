import { Link } from "react-router-dom";
import ContactSocialIcon from "../components/ContactSocialIcon.jsx";
import EventList from "../components/EventList.jsx";
import InquiryForm from "../components/InquiryForm.jsx";
import Layout from "../components/Layout.jsx";
import LocalBusinessData from "../components/LocalBusinessData.jsx";
import Newsletter from "../components/Newsletter.jsx";
import Seo from "../components/Seo.jsx";
import { getContactSocialLinks } from "../utils/socialLinks.js";
import { hours, image } from "../siteData.js";
import { usePage } from "../hooks/usePage.js";

export default function HomePage() {
  const { page, error } = usePage("home");
  const content = page.content;
  const aboutHeading = content.aboutHeading.split(/(Ordinary)/i).map((part, index) =>
    part.toLowerCase() === "ordinary" ? <em key={index} className="font-normal">{part}</em> : part
  );
  return <Layout>
    <Seo title={page.title} description={page.metaDescription} />
    <LocalBusinessData />
    <main>
      {error && <p className={"inline-notice [color:#70685e] [font-size:14px] [padding:12px] [background:#ece5d7]"} role="status">Displaying saved site content. The live content service is unavailable: {error}</p>}
      <section className={"home-hero [position:relative] [min-height:min(720px,_calc(100svh_-_88px))] [display:flex] [align-items:center] [color:#f5f2ec8c] [background-color:#211b15] [background-size:cover] [background-position:center] [&_h1]:[margin:27px_0_25px] [&_h1]:[font:400_clamp(58px,_8.2vw,_112px)/.93_var(--serif)] [&_h1_em]:[display:block] [&_h1_em]:[font-weight:400] [&_h1_span]:[display:block] [&_h1_span]:[margin-top:12px] [&_h1_span]:[font:400_clamp(14px,_1.65vw,_20px)_var(--mono)] [&_h1_span]:[letter-spacing:.2em] [&_h1_span]:[text-transform:uppercase] max-[900px]:[min-height:640px] max-[640px]:[min-height:100svh] max-[640px]:[background-position:58%_center] max-[640px]:[color:#f5f2ec] max-[640px]:[&_h1]:[font-size:clamp(54px,_13vw,_76px)] max-[640px]:[&_h1]:[margin:20px_0_16px] max-[640px]:[&_h1_span]:[font-size:14px]"} style={{ backgroundImage: `linear-gradient(90deg, rgba(15,13,11,.84), rgba(15,13,11,.42)), url("${content.heroImage || image.hero}")` }}>
        <div className="pointer-events-none absolute inset-0 z-0 hidden bg-black/20 max-[640px]:block" aria-hidden="true" />
        <div className="pointer-events-none absolute right-[8vw] top-[39%] z-[1] aspect-square w-[clamp(100px,18vw,220px)] -translate-y-1/2 max-[900px]:right-[6vw] max-[640px]:left-1/2 max-[640px]:right-auto max-[640px]:top-[89%] max-[640px]:w-[clamp(125px,30vw,175px)] max-[640px]:-translate-x-1/2 max-[640px]:opacity-50" aria-hidden="true">
          <svg className="absolute inset-0 h-full w-full animate-[spin_8s_linear_infinite] motion-reduce:animate-none" viewBox="0 0 280 280">
            <defs>
              <radialGradient id="vinyl-record-fill" cx="42%" cy="35%" r="70%">
                <stop offset="0" stopColor="#17130c" />
                <stop offset="1" stopColor="#050505" />
              </radialGradient>
            </defs>
            <circle cx="140" cy="140" r="126" fill="url(#vinyl-record-fill)" stroke="#bd963f" strokeOpacity=".8" strokeWidth="1.5" />
            <g fill="none" stroke="#c6a04b">
              <circle cx="140" cy="140" r="121" strokeOpacity=".75" />
              <circle cx="140" cy="140" r="117" strokeOpacity=".38" />
              <circle cx="140" cy="140" r="113" strokeOpacity=".72" />
              <circle cx="140" cy="140" r="109" strokeOpacity=".36" />
              <circle cx="140" cy="140" r="105" strokeOpacity=".68" />
              <circle cx="140" cy="140" r="101" strokeOpacity=".34" />
              <circle cx="140" cy="140" r="97" strokeOpacity=".65" />
              <circle cx="140" cy="140" r="93" strokeOpacity=".32" />
              <circle cx="140" cy="140" r="89" strokeOpacity=".62" />
              <circle cx="140" cy="140" r="85" strokeOpacity=".3" />
              <circle cx="140" cy="140" r="81" strokeOpacity=".6" />
              <circle cx="140" cy="140" r="77" strokeOpacity=".28" />
              <circle cx="140" cy="140" r="73" strokeOpacity=".58" />
              <circle cx="140" cy="140" r="69" strokeOpacity=".27" />
              <circle cx="140" cy="140" r="65" strokeOpacity=".55" />
              <circle cx="140" cy="140" r="61" strokeOpacity=".26" />
              <circle cx="140" cy="140" r="57" strokeOpacity=".52" />
              <circle cx="140" cy="140" r="53" strokeOpacity=".25" />
              <circle cx="140" cy="140" r="49" strokeOpacity=".5" />
            </g>
            <path d="M57 91a106 106 0 0 1 64-54" fill="none" stroke="#e1be61" strokeLinecap="round" strokeOpacity=".38" strokeWidth="2" />
            <circle cx="140" cy="140" r="43" fill="#090807" stroke="#c5a04d" strokeWidth="1.5" />
            <circle cx="140" cy="140" r="35" fill="none" stroke="#7d622a" strokeOpacity=".8" />
            <circle cx="140" cy="140" r="7" fill="#c49a43" />
            <circle cx="140" cy="140" r="2.5" fill="#090807" />
          </svg>
          <svg className="absolute inset-0 h-full w-full" viewBox="0 0 280 280">
            <circle cx="178" cy="29" r="8" fill="#17130c" stroke="#d1ad5d" strokeWidth="2" />
            <circle cx="178" cy="29" r="2.5" fill="#d1ad5d" />
            <path d="M176 36 145 116" fill="none" stroke="#d1ad5d" strokeLinecap="round" strokeWidth="2.5" />
            <path d="m145 116-5 12 7-1 5-10" fill="#b08b3d" stroke="#d1ad5d" strokeLinejoin="round" strokeWidth="1" />
          </svg>
        </div>
        <div className={"hero-content [width:min(680px,_87vw)] [padding:74px_0_90px] [margin-left:9vw] [&>_p]:[max-width:560px] [&>_p]:[margin:0_0_23px] [&>_p]:[color:#e6e1d8] [&>_p]:[font-size:15px] [&>_p]:[line-height:1.8] max-[900px]:[margin-left:7vw] max-[640px]:[position:relative] max-[640px]:z-[2] max-[640px]:[margin:0_auto] max-[640px]:w-[88vw] max-[640px]:[padding:28px_0_132px] max-[640px]:[&>_p]:[font-size:13px] max-[640px]:[&>_p]:[margin-bottom:14px]"} >
          <span className={"hero-location [font:400_10px_var(--mono)] [letter-spacing:.19em] [text-transform:uppercase] [color:#e6d5b6]"}>{content.eyebrow}</span>
          <h1><em className="[color:#ef9f27]">{content.headline}</em><span>{content.subheadline}</span></h1>
          <p>{content.intro}</p>
          <span className={"hero-note [font:400_10px_var(--mono)] [letter-spacing:.19em] [text-transform:uppercase] [display:block] [margin-top:16px] [color:#ddd1bc] [font-size:9px]"}>LO-FI LISTENING WINE BAR · ALAMEDA, CALIFORNIA</span>
          <span className={"parking-note [font:400_10px_var(--mono)] [letter-spacing:.12em] [text-transform:uppercase] [display:inline-flex] [align-items:center] [gap:9px] [margin-top:10px] [padding:6px_15px_6px_8px] [border:1px_solid_rgba(239,159,39,.24)] [border-radius:999px] [background:rgba(186,117,23,.1)] [color:#ef9f27] [line-height:1] max-[380px]:[font-size:9px]"}><span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[#d68c16] font-sans text-[10px] font-bold leading-none text-[#171512]" aria-hidden="true">P</span><span>PLENTY OF FREE STREET PARKING</span></span>
          <div className={"hero-actions [display:flex] [gap:12px] [flex-wrap:wrap] [margin-top:32px] max-[640px]:w-full max-[640px]:flex-col max-[640px]:[gap:14px] max-[640px]:[margin-top:16px]"}><a className={"button [min-height:48px] [display:inline-flex] [align-items:center] [justify-content:center] [gap:24px] [padding:0_21px] [border:1px_solid_transparent] [text-decoration:none] [font:500_10px_var(--mono)] [letter-spacing:.12em] [text-transform:uppercase] [cursor:pointer] [transition:background_.2s,_color_.2s,_border-color_.2s] [&_span]:[font-size:15px] [&:disabled]:[opacity:.6] [&:disabled]:[cursor:wait] [background:#8f5810] [color:#faeeda] [&:hover]:[background:#a66a1e] max-[640px]:w-full max-[640px]:min-h-[57px] max-[640px]:rounded-[7px] max-[640px]:text-[13px] max-[640px]:tracking-[.15em]"} href="#events">Upcoming Events <span className="max-[640px]:hidden" aria-hidden="true">↓</span></a><a className={"button [min-height:48px] [display:inline-flex] [align-items:center] [justify-content:center] [gap:24px] [padding:0_21px] [border:1px_solid_rgba(245,242,236,.5)] [text-decoration:none] [font:500_10px_var(--mono)] [letter-spacing:.12em] [text-transform:uppercase] [cursor:pointer] [transition:background_.2s,_color_.2s,_border-color_.2s] [&_span]:[font-size:15px] [&:disabled]:[opacity:.6] [&:disabled]:[cursor:wait] [color:#f5f2ec] [&:hover]:[background:rgba(245,242,236,.1)] max-[640px]:w-full max-[640px]:min-h-[57px] max-[640px]:rounded-[7px] max-[640px]:text-[13px] max-[640px]:tracking-[.15em]"} href="#private">Host an Event <span className="max-[640px]:hidden" aria-hidden="true">↗</span></a></div>
        </div>
        <span className={"scroll-cue [font:400_10px_var(--mono)] [letter-spacing:.19em] [text-transform:uppercase] [position:absolute] [right:5vw] [bottom:30px] [color:#ded4c4] [font-size:9px] max-[640px]:left-1/2 max-[640px]:right-auto max-[640px]:bottom-[25px] max-[640px]:z-[2] max-[640px]:-translate-x-1/2 max-[640px]:text-center max-[640px]:before:absolute max-[640px]:before:bottom-full max-[640px]:before:left-1/2 max-[640px]:before:mb-5 max-[640px]:before:h-10 max-[640px]:before:w-px max-[640px]:before:-translate-x-1/2 max-[640px]:before:bg-[#e6d5b6]/40 max-[640px]:before:content-['']"}><span className="max-[640px]:hidden">SCROLL TO SETTLE IN ↓</span><span className="hidden max-[640px]:inline">SCROLL</span></span>
      </section>
      <section className={"quick-facts [padding:0] [display:grid] [grid-template-columns:repeat(4,_1fr)] [gap:0] [background:#1a1208] [border-top:.5px_solid_rgba(245,242,236,.1)] [border-bottom:.5px_solid_rgba(245,242,236,.1)] [color:#f5f2ec] [&_div]:[min-height:88px] [&_div]:[padding:34px_2.5vw] [&_div]:[border-left:.5px_solid_rgba(245,242,236,.1)] [&>_div:last-child]:[border-right:.5px_solid_rgba(245,242,236,.1)] [&_span]:[display:block] [&_strong]:[display:block] [&_em]:[display:block] [&_span]:[margin-bottom:12px] [&_span]:[color:#fac77599] [&_span]:[font:10px_var(--mono)] [&_span]:[letter-spacing:.13em] [&_span]:[text-transform:uppercase] [&_strong]:[font-size:12px] [&_strong]:[font-weight:500] [&_strong]:[line-height:1.8] [&_em]:[margin-top:5px] [&_em]:[color:#ef9f27] [&_em]:[font:italic_14px_var(--serif-display)] max-[900px]:[grid-template-columns:1fr_1fr] max-[900px]:[&_div]:[padding:30px_3vw] max-[900px]:[&_div:nth-child(even)]:[border-right:.5px_solid_rgba(245,242,236,.1)] max-[900px]:[&_div:nth-child(n+3)]:[border-top:.5px_solid_rgba(245,242,236,.1)] max-[640px]:[grid-template-columns:1fr] max-[640px]:[&_div]:[min-height:0] max-[640px]:[&_div]:[padding:18px_16px] max-[640px]:[&_div]:[border-left:0] max-[640px]:[&_div]:[border-top:0] max-[640px]:[&_div:nth-child(n+2)]:[border-top:.5px_solid_rgba(245,242,236,.1)] max-[640px]:[&>_div:last-child]:[border-right:0] max-[640px]:[&_span]:[margin-bottom:7px] max-[640px]:[&_strong]:[font-size:12px]"} aria-label="At a glance">
        <div><span>Find Us</span><strong>2350 Saratoga St #166<br />Alameda, CA 94501</strong><em>Alameda Point</em></div>
        <div><span>Parking</span><strong>Plenty of FREE<br />Street Parking</strong></div>
        <div><span>The System</span><strong>Kenwood KL-10000Z<br />Technics SL-1200</strong></div>
        <div><span>Reservations</span><strong>Wine Club<br />Members Only</strong></div>
      </section>
      <section className={"story-section [position:relative] [isolation:isolate] [overflow:hidden] [padding:82px_3.8vw] [display:grid] [grid-template-columns:1fr_1fr] [align-items:stretch] [gap:0] [background:#0d0a05] [color:#f5f2ec] max-[900px]:[grid-template-columns:1fr] max-[900px]:[padding:72px_7vw] max-[640px]:[padding:58px_7vw]"}>
        <div className={"story-copy [position:relative] [isolation:isolate] [overflow:hidden] [z-index:1] [padding:16px_5.3vw_16px_0] [&_h2]:[margin:0_0_26px] [&_h2]:[font:400_clamp(42px,_4.7vw,_68px)/1.14_var(--serif)] [&_p]:[color:rgba(245,242,236,.65)] [&_p]:[font-size:18px] [&_p]:[line-height:2.1] [&_p+p]:[margin-top:30px] [&_.tagline]:[display:inline-block] [&_.tagline]:[margin-top:24px] [&_.tagline]:[color:#ef9f27] [&_.tagline]:[font:italic_24px_var(--serif)] max-[900px]:[padding:16px_0_48px]"}>
          <img className="pointer-events-none absolute inset-0 z-0 h-full w-full object-cover object-top opacity-[.12]" src={image.system} alt="" aria-hidden="true" loading="lazy" />
          <div className="pointer-events-none absolute inset-0 z-[1] bg-[rgba(13,10,5,.7)]" aria-hidden="true" />
          <div className="relative z-[2]">
            <div className="section-kicker mb-5 text-[9px] uppercase tracking-[.19em] text-[#c28a37] before:mr-5 before:inline-block before:h-px before:w-[42px] before:align-middle before:bg-[#a9874c] before:content-['']">OUR PHILOSOPHY</div>
            <h2>{aboutHeading}</h2>
            <p>{content.aboutText}</p>
            <p>We are a vinyl listening wine bar. We have original Kenwood “Kabuki” style speakers imported directly from Japan. This is where wine and music collide.</p>
            <span className="tagline">Sip. Spin. Savor.</span>
          </div>
        </div>
        <div className={"hours-card [position:relative] [z-index:1] [border-left:1px_solid_rgba(245,242,236,.12)] [padding:78px_0_16px_4.4vw] [&_table]:[width:100%] [&_table]:[border-collapse:collapse] [&_table]:[margin-top:28px] [&_tr]:[border-bottom:1px_solid_rgba(245,242,236,.12)] [&_tr:last-child]:[border-bottom:0] [&_th]:[padding:14px_0] [&_th]:[text-align:left] [&_th]:[font-weight:400] [&_th]:[font-size:12px] [&_th]:[letter-spacing:.08em] [&_td]:[padding:14px_0] [&_td]:[font-size:15px] [&_td]:[font-weight:400] [&_td]:[text-align:right] [&>_a]:[display:inline-block] [&>_a]:[margin-top:24px] [&>_a]:[font:10px_var(--mono)] [&>_a]:[letter-spacing:.08em] [&>_a]:[text-decoration:none] [&>_a]:[color:#ef9f27] [&>_a:hover]:[color:#f5f2ec] max-[900px]:[border-left:0] max-[900px]:[border-top:1px_solid_rgba(245,242,236,.12)] max-[900px]:[padding:42px_0_16px] max-[640px]:[padding-top:32px]"}>
          <div className={"section-kicker [font:400_10px_var(--mono)] [letter-spacing:.19em] [text-transform:uppercase] [margin-bottom:20px] [color:#c28a37] [font-size:9px]"}>HOURS</div>
          <table>
            <thead><tr><th scope="col">DAY</th><th scope="col" className="!text-right">HOURS</th></tr></thead>
            <tbody className="[color:rgba(245,242,236,.65)]">{hours.map(([day, time]) => <tr key={day}><th scope="row" className="uppercase">{day}</th><td>{time}</td></tr>)}</tbody>
          </table>
          <div className="mt-6 flex items-center justify-center gap-4 font-mono text-[10px] tracking-[.08em]">
            <a className="!text-[#ef9f27] no-underline transition-colors hover:!text-[#f5f2ec] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ef9f27]" href="https://maps.google.com/?q=2350+Saratoga+St+Alameda+CA+94501" target="_blank" rel="noreferrer">Get directions ↗</a>
            <span className="text-[rgba(239,159,39,.55)]" aria-hidden="true">|</span>
            <a className="!text-[#ef9f27] no-underline transition-colors hover:!text-[#f5f2ec] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ef9f27]" href="https://wine.sipspinsavor.com/" target="_blank" rel="noreferrer">SHOP WINE ↗</a>
          </div>
        </div>
      </section>
      <section className={"image-triptych [display:grid] [grid-template-columns:repeat(3,_1fr)] [&>_div]:[position:relative] [&>_div]:[height:clamp(220px,_32vw,_420px)] [&>_div]:[overflow:hidden] [&>_div]:[background:#2b261f] [&_img]:[width:100%] [&_img]:[height:100%] [&_img]:[object-fit:cover] [&_img]:[opacity:.76] [&_img]:[transition:transform_.6s] [&>_div:hover_img]:[transform:scale(1.035)] [&>_div::after]:[position:absolute] [&>_div::after]:[inset:45%_0_0] [&>_div::after]:[content:\"\"] [&>_div::after]:[background:linear-gradient(transparent,_rgba(0,0,0,.52))] [&_span]:[position:absolute] [&_span]:[z-index:1] [&_span]:[bottom:25px] [&_span]:[left:28px] [&_span]:[color:#f5f2ec8c] [&_span]:[font:10px_var(--mono)] [&_span]:[letter-spacing:.17em] [&_span]:[text-transform:uppercase] max-[640px]:[grid-template-columns:1fr] max-[640px]:[&>_div]:[height:275px]"}>
        {[[image.crowd, "The Crowd", "Guests at Vinyl Wine Bar"], [image.wines, "The Selection", "Small producer wines at Vinyl"], [image.pour, "The Pour", "Wine service at Vinyl"]].map(([src, label, alt]) => <div key={label}><img src={src} alt={alt} loading="lazy" /><span>{label}</span></div>)}
      </section>
      <EventList />
      <Newsletter />
      <section className={"private-inquiry-section [background:#f5f2ec] [padding:100px_48px] max-[900px]:[padding:72px_7vw] max-[640px]:[padding:55px_7vw]"} id="private">
        <div className={"private-inquiry-grid [width:min(1300px,_100%)] [margin:0_auto] [display:grid] [grid-template-columns:1fr_1fr] [gap:60px] max-[900px]:[grid-template-columns:1fr] max-[900px]:[gap:44px]"}>
          <div className="private-inquiry-left">
            <div className="private-img-wrapper relative h-[560px] overflow-hidden rounded-2xl max-[900px]:h-[430px] max-[640px]:h-[310px]">
              <img className="h-full w-full object-cover" src={image.privateEvent} alt="Vinyl Wine Bar private events" loading="lazy" />
              <div className={"private-img-overlay absolute inset-0 [background:linear-gradient(to_top,_rgba(13,10,5,.7)_0%,_rgba(13,10,5,.1)_50%,_transparent_100%)]"} aria-hidden="true" />
              <div className="private-img-caption absolute bottom-7 left-7 right-7 text-[#f5f2ec]">
                <p className="mb-2 [font:300_10px_var(--mono)] uppercase tracking-[.2em] text-[rgba(245,242,236,.55)]">Private Events</p>
                <p className="[font:300_20px/1.25_var(--serif)]">“An intimate room built for the moments that matter.”</p>
              </div>
            </div>
            <div className="private-details-wrap mt-8">
              <div className="private-details-overline mb-[10px] flex items-center gap-3 [font:300_10px_var(--mono)] uppercase tracking-[.14em] text-[#5f5d57]">
                <span className="overline-line h-px w-5 bg-[#5f5d57]" aria-hidden="true" />
                Host Your Next Event
              </div>
              <h2 className="[margin:0_0_14px] [font:300_clamp(37px,_3.65vw,_52px)/1.14_var(--serif)] text-[#1c1b18]">The Room is <em className="font-normal">Yours</em></h2>
              <p className="max-w-[620px] text-[14px] leading-[1.8] text-[#6b6860]">Winemaker dinners, corporate gatherings, milestone celebrations. The Kabuki system, the wine program, and the room, all yours.</p>
            </div>
          </div>
          <div className={"private-inquiry-right [padding-top:8px] [&_form]:[gap:20px] [&_h3]:[margin:0_0_24px] [&_h3]:[font:300_20px_var(--serif)] [&_label]:[font:300_10px_var(--mono)] [&_label]:[letter-spacing:.1em] [&_label]:[color:#5f5d57] [&_label_b]:[color:#a8a59f] [&_label_b]:[font-size:9px] [&_input]:[background:#fffdfa] [&_select]:[background:#fffdfa] [&_textarea]:[background:#fffdfa] [&_button]:[width:100%] [&_button]:[border-radius:4px] [&_button]:[min-height:50px] [&_button]:[background:#1c1b18] [&_button]:[color:#f5f2ec] [&_button:hover]:[background:#ba7517] [&_button:hover]:[color:#171512] max-[900px]:[padding-top:0]"}>
            <InquiryForm type="private-event" />
          </div>
        </div>
      </section>
    </main>
  </Layout>;
}
