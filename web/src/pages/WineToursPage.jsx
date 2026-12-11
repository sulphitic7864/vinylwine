import InquiryForm from "../components/InquiryForm.jsx";
import Layout from "../components/Layout.jsx";
import Seo from "../components/Seo.jsx";
import { image } from "../siteData.js";
import { usePage } from "../hooks/usePage.js";

export default function WineToursPage() {
  const { page, error } = usePage("wine-tours");
  const content = page.content;
  const headline = (content.headline || "Vinyl Wine Tours").trim().split(/\s+/);
  const itinerary = [
    ["Paris", "1 night", "A gentle start: arrive, settle in, and share a beautiful welcome dinner in the city that makes every glass feel right."],
    ["Champagne", "2 nights · Reims & Épernay", "Intimate visits to legendary Champagne houses and smaller, exceptional producers — far beyond the usual cellar tours."],
    ["Cognac", "1 night", "A special detour most wine trips overlook: personal time with producers and a closer look at the art of distillation and aging."],
    ["Bordeaux", "3 nights", "Plenty of unhurried time in one of the world's finest wine regions, with carefully chosen château visits, outstanding tastings, and memorable meals."]
  ];
  const included = [
    "5-star boutique accommodations", "All meals, daily breakfast to dinner",
    "Wine & Champagne with meals", "Private tastings at world-class producers",
    "Exclusive access not open to the public", "Private driver pickup at airport",
    "Dedicated French-speaking driver throughout", "All tasting fees & reservations",
    "Seamless luggage handling", "Surprise touches along the way"
  ];
  const upcoming = [
    ["France — Paris, Loire, Cognac & Bordeaux", "September 1–8, 2026", "Reserve now"],
    ["Lombardy & Piedmont, Italy", "2027 · Details coming soon", "Join the waitlist"],
    ["Loire, Cognac & Bordeaux", "September 1–7, 2027 · 7 days", "Join the waitlist"],
    ["Côtes du Rhône, Avignon & Provence", "April 12–19, 2027 · 8 days", "Join the waitlist"]
  ];
  const buttonClass = "inline-flex min-h-10 items-center justify-center gap-3 border border-[#a9762f] px-4 [font-family:var(--club-mono)] text-[9px] uppercase tracking-[.13em] text-[#f5f2ec] no-underline transition-colors hover:bg-[#ba7517] hover:text-[#171512]";
  const tourCtaClass = "mb-10 inline-flex min-h-[46px] items-center justify-center gap-3 border border-[#8f5810] bg-[#8f5810] px-[30px] py-[15px] [font-family:var(--club-mono)] text-[12px] leading-[16px] uppercase tracking-[.13em] text-[#faeeda] no-underline transition-colors hover:bg-[#ba7517] hover:text-[#171512] max-[520px]:gap-2 max-[520px]:px-5 max-[520px]:text-[10px]";

  return <Layout>
    <Seo title={page.title} description={page.metaDescription} />
    <main className="bg-[#0d0a05] [font-family:var(--club-sans)] text-[#f5f2ec]">
      {error && <p className="m-0 bg-[#211a0d] px-[7vw] py-3 text-xs text-[#d3b36c]" role="status">Displaying saved tour content. The live content service is unavailable: {error}</p>}
      <section className="relative isolate flex min-h-[510px] items-center overflow-hidden bg-[#0d0a05] px-[7vw] pb-16 pt-[100px] max-[640px]:min-h-[490px] max-[640px]:px-[7vw] max-[640px]:pt-[90px]">
        <svg className="pointer-events-none absolute -right-2 -top-[150px] h-[720px] w-[720px] opacity-20 max-[640px]:-right-[390px] max-[640px]:h-[650px] max-[640px]:w-[650px]" viewBox="0 0 720 720" aria-hidden="true">
          <circle cx="360" cy="360" r="340" fill="none" stroke="#98713a" strokeOpacity=".36" />
          <circle cx="360" cy="360" r="260" fill="none" stroke="#98713a" strokeOpacity=".42" />
          <circle cx="360" cy="360" r="180" fill="none" stroke="#98713a" strokeOpacity=".5" />
          <circle cx="360" cy="360" r="100" fill="none" stroke="#98713a" strokeOpacity=".6" />
          <circle cx="360" cy="360" r="4" fill="#ba7517" />
        </svg>
        <div className="relative z-10 max-w-[560px]">
          <div className="mb-5 flex items-center gap-3 [font-family:var(--club-mono)] text-[9px] uppercase tracking-[.2em] text-[#c28a37]"><span className="h-px w-8 bg-[#a9762f]" />WINE TOURS</div>
          <h1 className="mb-5 mt-0 [font-family:var(--serif-display)] text-[clamp(48px,6vw,76px)] font-normal leading-[1.02]">{headline[0]} <em className="font-normal">{headline.slice(1).join(" ") || "Wine Tours"}</em></h1>
          <p className="mb-7 mt-0 max-w-[500px] text-[13px] font-light leading-[1.85] text-[#d4cfc5b8]">{content.intro}</p>
          <div className="flex flex-wrap gap-3">
            <a className={`${buttonClass} bg-[#8d5818]`} href="#tour-details">Explore France 2026 <span aria-hidden="true">→</span></a>
            <a className="inline-flex min-h-10 items-center justify-center border border-[#5a4a31] px-4 [font-family:var(--club-mono)] text-[9px] uppercase tracking-[.13em] text-[#e2ddd3] no-underline transition-colors hover:border-[#ba7517] hover:text-[#e3b65d]" href="#inquire">Request info</a>
          </div>
        </div>
      </section>

      <section id="tour-details" className="relative bg-[#0d0a05] px-[7vw] pb-[100px] pt-5 max-[640px]:px-[6vw] max-[640px]:pb-[70px]">
        <div className="mx-auto grid max-w-[1180px] grid-cols-[.95fr_1.05fr] gap-[clamp(40px,6vw,86px)] max-[760px]:grid-cols-1 max-[760px]:gap-12">
          <div>
            <div className="mb-4 flex items-center gap-3 [font-family:var(--club-mono)] text-[9px] uppercase tracking-[.2em] text-[#c28a37]"><span className="h-px w-8 bg-[#a9762f]" />Vinyl Community</div>
            <h2 className="mb-3 mt-0 [font-family:var(--serif-display)] text-[clamp(38px,4vw,54px)] font-normal leading-[1.05]">Inaugural <em className="font-normal text-[#ef9f27]">France</em> Wine Tour</h2>
            <p className="mb-7 mt-0 [font-family:var(--club-mono)] text-[9px] uppercase tracking-[.16em] text-[#a99d87]">September 1 – 8, 2026&nbsp; · &nbsp;8 Days&nbsp; · &nbsp;4 Regions</p>
            <p className="mb-4 mt-0 text-[12px] leading-[1.85] text-[#c5beb1]">This isn't a typical group tour. It's Vinyl in France. The ease, the quality, the people who make it feel right, now set against some of the world's greatest wine regions. Private tastings, exceptional meals, 5-star boutique stays, and seamless logistics so you can simply show up and enjoy.</p>
            <p className="mb-0 mt-0 text-[12px] leading-[1.85] text-[#c5beb1]">You'll be guided the whole way by our in-house Sommelier and Founder Chamaine. Along the way we'll be joined by a few special industry friends who open doors most people never get to walk through.</p>
            <div className="my-6 flex flex-wrap gap-2">
              {["Immersive", "Curated", "Intentional", "5-Star", "All-Inclusive"].map((value) => <span key={value} className="rounded-full border border-[#ba751755] bg-[#ba75171f] px-4 py-[7px] [font-family:var(--club-mono)] text-[10px] uppercase leading-none tracking-[.12em] text-[#ef9f27]">{value}</span>)}
            </div>
            <a className={tourCtaClass} href="#inquire">Request trip information <span aria-hidden="true">→</span></a>
            <div className="relative mt-8 min-h-[360px] overflow-hidden rounded-[18px] border border-[#4c3b25] bg-cover bg-center p-9 max-[640px]:min-h-0 max-[640px]:p-5" style={{ backgroundImage: `linear-gradient(110deg, rgba(13,10,5,.88), rgba(13,10,5,.66)), url("${image.bubbles}")` }}>
              <div className="relative">
                <h3 className="mb-5 mt-0 [font-family:var(--club-mono)] text-[11px] uppercase tracking-[.2em] text-[#ef9f27]">What's Included</h3>
                <ul className="m-0 grid list-none grid-cols-2 gap-x-6 gap-y-4 p-0 max-[520px]:grid-cols-1">
                  {included.map((item) => <li key={item} className="flex gap-2 text-[13px] leading-[1.6] text-[#f0e9db]"><span className="shrink-0 text-[#ef9f27]" aria-hidden="true">—</span>{item}</li>)}
                </ul>
              </div>
            </div>
          </div>

          <div className="pt-[62px] max-[760px]:pt-0">
            <div className="mb-4 [font-family:var(--club-mono)] text-[9px] uppercase tracking-[.18em] text-[#a9874c]">September 2026 · Itinerary</div>
            <div className="border-t border-[#383126]">
              {itinerary.map(([place, nights, detail]) => <article key={place} className="grid grid-cols-[118px_minmax(0,1fr)] gap-5 border-b border-[#383126] py-5 max-[520px]:grid-cols-1 max-[520px]:gap-2">
                <div><h3 className="mb-2 mt-0 [font-family:var(--serif-display)] text-[20px] font-normal text-[#ef9f27]">{place}</h3><span className="[font-family:var(--club-mono)] text-[8px] uppercase tracking-[.12em] text-[#8e8067]">{nights}</span></div>
                <p className="m-0 text-[10px] leading-[1.7] text-[#b8b1a4]">{detail}</p>
              </article>)}
            </div>

            <div className="mt-9">
              <div className="mb-5 [font-family:var(--club-mono)] text-[11px] uppercase tracking-[.2em] text-[#a9874c]">Upcoming Trips</div>
              <div className="grid gap-3">
                {upcoming.map(([title, date, action]) => <article key={title} className="flex min-h-[108px] items-center justify-between gap-5 rounded-xl border border-[#302b22] bg-[#171410] px-7 py-6 max-[520px]:min-h-0 max-[520px]:items-start max-[520px]:gap-4 max-[520px]:px-5 max-[520px]:py-5 max-[520px]:flex-col">
                  <div className="min-w-0"><h3 className="mb-2 mt-0 [font-family:var(--serif-display)] text-[16px] font-normal italic leading-[1.25] text-[#f5f2ec]">{title}</h3><p className="m-0 [font-family:var(--club-mono)] text-[10px] uppercase tracking-[.16em] text-[#81796e]">{date}</p></div>
                  <a className="shrink-0 rounded-full border border-[#5b411b] bg-[#2b2110] px-5 py-2.5 [font-family:var(--club-mono)] text-[10px] uppercase tracking-[.1em] text-[#ef9f27] no-underline transition-colors hover:border-[#ba7517] hover:bg-[#ba7517] hover:text-[#171512]" href="#inquire">{action}</a>
                </article>)}
              </div>
              <p className="mb-0 mt-5 text-[12px] italic leading-[1.7] text-[#81796e]">We travel in small groups, on purpose. Members get first access — always.</p>
            </div>
          </div>
        </div>
      </section>

      <section id="inquire" className="bg-[#f5f2ec] px-[7vw] py-[90px] text-[#211f1a] max-[760px]:px-[6vw] max-[760px]:py-[65px]">
        <div className="mx-auto grid max-w-[1300px] grid-cols-[.95fr_1.05fr] items-start gap-[clamp(40px,7vw,80px)] max-[850px]:grid-cols-1 max-[850px]:gap-8">
          <div className="pt-2">
            <div className="mb-5 [font-family:var(--club-mono)] text-[11px] uppercase tracking-[.19em] text-[#887b64]">Tours Inquiry</div>
            <h2 className="mb-5 mt-0 [font-family:var(--serif-display)] text-[clamp(38px,4vw,52px)] font-normal leading-[1.08]">Request <em className="font-normal">Information</em></h2>
            <p className="mb-6 mt-0 max-w-[600px] text-[15px] leading-[1.9] text-[#686258]">Fill out the form below and we'll have you set up in no time. Let us know which trip or region you are interested in, and our team will get in touch with you shortly.</p>
            <p className="m-0 [font-family:var(--club-mono)] text-[10px] uppercase leading-[1.9] tracking-[.15em] text-[#898173]">Limited capacity on all tours<br />Priority access for Wine Club members</p>
          </div>
          <div className="[&_form]:border-0 [&_form]:pt-6 [&_form_h3]:mb-5 [&_form_h3]:mt-0 [&_form_h3]:[font-family:var(--serif-display)] [&_form_h3]:text-[19px] [&_form_h3]:font-normal [&_form_label]:[font-family:var(--club-mono)] [&_form_label]:text-[9px] [&_form_label]:font-light [&_form_label]:uppercase [&_form_label]:tracking-[.07em] [&_form_fieldset_label]:[font-family:var(--club-sans)] [&_form_fieldset_label]:normal-case [&_form_fieldset_label]:tracking-normal [&_form_fieldset_label>span]:text-[12px] [&_form_input]:min-h-[38px] [&_form_select]:min-h-[38px] [&_form_textarea]:min-h-[115px] [&_form_button]:w-full [&_form_button]:justify-self-stretch [&_form_button]:bg-[#171512]">
            <InquiryForm type="wine-tour" />
          </div>
        </div>
      </section>
    </main>
  </Layout>;
}
