import { useState } from "react";
import InquiryForm from "../components/InquiryForm.jsx";
import Layout from "../components/Layout.jsx";
import Seo from "../components/Seo.jsx";
import { usePage } from "../hooks/usePage.js";
import { getVisibleWineTrips, wineTourStatusLabels } from "../wineTours.js";

export default function WineToursPage() {
  const { page, error } = usePage("wine-tours");
  const content = page.content;
  const intro = content.intro || "";
  const headline = (content.headline || "Vinyl Wine Tours").trim().split(/\s+/);
  const trips = getVisibleWineTrips(content.trips);
  const featuredTrip = trips[0] || null;
  const [selectedTripId, setSelectedTripId] = useState("");
  const defaultTourId = trips.some((trip) => trip.id === selectedTripId) ? selectedTripId : featuredTrip?.id;
  const itinerary = featuredTrip?.itinerary || [];
  const buttonClass = "inline-flex min-h-10 items-center justify-center gap-3 border border-[#a9762f] px-4 [font-family:var(--club-mono)] text-[9px] uppercase tracking-[.13em] text-[#f5f2ec] no-underline transition-colors hover:bg-[#ba7517] hover:text-[#171512]";
  const tourCtaClass = "button mb-10 inline-flex min-h-[46px] items-center justify-center gap-3 border border-[#8f5810] bg-[#8f5810] px-[30px] py-[15px] [font-family:var(--club-sans)] text-[14px] leading-[16px] uppercase tracking-[.13em] text-[#faeeda] no-underline transition-colors hover:bg-[#ba7517] hover:text-[#171512] max-[520px]:gap-2 max-[520px]:px-5";
  const tripAction = (trip) => {
    const label = trip.buttonText?.trim() || wineTourStatusLabels[trip.status] || "Join the Waitlist";
    const className = "button shrink-0 rounded-[4px] border border-[#5b411b] bg-[#2b2110] px-5 py-2.5 [font-family:var(--club-sans)] text-[14px] uppercase tracking-[.1em] text-[#ef9f27] no-underline transition-colors hover:border-[#ba7517] hover:bg-[#ba7517] hover:text-[#171512]";
    return trip.status === "sold-out"
      ? <span className={`${className} cursor-not-allowed opacity-60`} aria-disabled="true">{label}</span>
      : <a className={className} href={trip.buttonLink || "#inquire"} onClick={() => {
        if (trip.buttonLink === "#inquire") setSelectedTripId(trip.id);
      }}>{label}</a>;
  };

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
          <p className="mb-7 mt-0 max-w-[500px] text-[13px] font-light leading-[1.85] text-[#d4cfc5b8]">{intro}</p>
          <div className="flex flex-wrap gap-3">
            <a className={`${buttonClass} bg-[#8d5818]`} href={content.exploreButtonLink || "#tour-details"}>{content.exploreButtonText || "Explore Wine Tours"} <span aria-hidden="true">→</span></a>
            <a className="inline-flex min-h-10 items-center justify-center border border-[#5a4a31] px-4 [font-family:var(--club-mono)] text-[9px] uppercase tracking-[.13em] text-[#e2ddd3] no-underline transition-colors hover:border-[#ba7517] hover:text-[#e3b65d]" href={content.requestInfoButtonLink || "#inquire"}>{content.requestInfoButtonText || "Request info"}</a>
          </div>
        </div>
      </section>

      <section id="tour-details" className="relative bg-[#0d0a05] px-[7vw] pb-[100px] pt-5 max-[640px]:px-[6vw] max-[640px]:pb-[70px]">
        <div className="mx-auto grid max-w-[1180px] grid-cols-[.95fr_1.05fr] gap-[clamp(40px,6vw,86px)] max-[760px]:grid-cols-1 max-[760px]:gap-12">
          <div>
            <div className="mb-4 flex items-center gap-3 [font-family:var(--club-mono)] text-[9px] uppercase tracking-[.2em] text-[#c28a37]"><span className="h-px w-8 bg-[#a9762f]" />Vinyl Community</div>
            {featuredTrip ? <>
              <h2 className="mb-3 mt-0 [font-family:var(--serif-display)] text-[clamp(38px,4vw,54px)] font-normal leading-[1.05]">{featuredTrip.title}</h2>
              <p className="mb-3 mt-0 [font-family:var(--club-mono)] text-[12px] uppercase tracking-[.16em] text-[#a99d87]">{featuredTrip.dateLabel}</p>
              {featuredTrip.price && <p className="mb-6 mt-0 text-[14px] font-medium text-[#ef9f27]">{featuredTrip.price}</p>}
              <p className="mb-0 mt-0 whitespace-pre-line text-[14px] leading-[1.85] text-[#c5beb1]">{featuredTrip.description || "Trip details coming soon."}</p>
              {featuredTrip.highlights?.length > 0 && <div className="my-6 flex flex-wrap gap-2">
                {featuredTrip.highlights.map((value) => <span key={value} className="rounded-full border border-[#ba751755] bg-[#ba75171f] px-4 py-[7px] [font-family:var(--club-mono)] text-[12px] uppercase leading-none tracking-[.12em] text-[#ef9f27]">{value}</span>)}
              </div>}
              <a className={tourCtaClass} href={featuredTrip.infoButtonLink || "#inquire"} onClick={() => {
                if (featuredTrip.infoButtonLink === "#inquire") setSelectedTripId(featuredTrip.id);
              }}>{featuredTrip.infoButtonText || "Request Trip Information"} <span aria-hidden="true">→</span></a>
              <div className="relative mt-8 min-h-[260px] overflow-hidden rounded-[4px] border border-[#4c3b25] p-7 max-[640px]:min-h-0 max-[640px]:p-5">
                {featuredTrip.photo && <img className="absolute inset-0 h-full w-full object-cover" src={featuredTrip.photo} alt={featuredTrip.photoAlt || ""} loading="lazy" />}
                <div className="absolute inset-0 bg-gradient-to-r from-[#0d0a05eb] via-[#0d0a05b8] to-[#0d0a0533]" />
                <div className="relative">
                  <h3 className="mb-5 mt-0 [font-family:var(--club-mono)] text-[12px] uppercase tracking-[.2em] text-[#ef9f27]">What's Included</h3>
                  {featuredTrip.included?.length > 0
                    ? <ul className="m-0 grid list-none grid-cols-2 gap-x-6 gap-y-3 p-0 max-[520px]:grid-cols-1">
                      {featuredTrip.included.map((item) => <li key={item} className="flex gap-2 text-[14px] leading-[1.6] text-[#f0e9db]"><span className="shrink-0 text-[#ef9f27]" aria-hidden="true">—</span>{item}</li>)}
                    </ul>
                    : <p className="m-0 text-[14px] leading-[1.7] text-[#f0e9db]">Trip inclusions will be provided by Vinyl.</p>}
                </div>
              </div>
            </> : <p className="m-0 text-[14px] leading-[1.7] text-[#c5beb1]">No trips are currently published. Please check back soon.</p>}
          </div>

          <div className="pt-[62px] max-[760px]:pt-0">
            <div className="mb-4 [font-family:var(--club-mono)] text-[12px] uppercase tracking-[.18em] text-[#a9874c]">Itinerary</div>
            {featuredTrip && itinerary.length > 0
              ? <div className="overflow-x-auto rounded-[4px] border border-[#383126]">
                <table className="w-full table-fixed border-collapse text-left">
                  <caption className="sr-only">{featuredTrip.title} itinerary</caption>
                  <thead className="bg-[#171410] [font-family:var(--club-mono)] text-[12px] uppercase tracking-[.1em] text-[#a99d87]">
                    <tr>
                      <th scope="col" className="w-[30%] px-3 py-3 font-normal">Stop</th>
                      <th scope="col" className="px-3 py-3 font-normal">Dates</th>
                      <th scope="col" className="w-[16%] px-3 py-3 font-normal">Nights</th>
                    </tr>
                  </thead>
                  <tbody className="text-[14px] text-[#f0e9db]">
                    {itinerary.map((stop) => <tr key={stop.stop} className="border-t border-[#383126]">
                      <th scope="row" className="px-3 py-4 text-left font-medium text-[#ef9f27]">{stop.stop}</th>
                      <td className="px-3 py-4">{stop.dates}</td>
                      <td className="px-3 py-4">{stop.nights}</td>
                    </tr>)}
                  </tbody>
                </table>
              </div>
              : <p className="m-0 text-[14px] leading-[1.7] text-[#b8b1a4]">{featuredTrip ? "Itinerary details coming soon." : "No itinerary is available."}</p>}

            <div className="mt-9">
              <div className="mb-5 [font-family:var(--club-mono)] text-[11px] uppercase tracking-[.2em] text-[#a9874c]">Upcoming Trips</div>
              <div className="grid gap-3">
                {trips.map((trip) => <article key={trip.id} className="flex min-h-[108px] items-center justify-between gap-5 rounded-[4px] border border-[#302b22] bg-[#171410] px-7 py-6 max-[520px]:min-h-0 max-[520px]:items-start max-[520px]:gap-4 max-[520px]:px-5 max-[520px]:py-5 max-[520px]:flex-col">
                  <div className="min-w-0"><h3 className="mb-2 mt-0 [font-family:var(--serif-display)] text-[18px] font-normal italic leading-[1.25] text-[#f5f2ec]">{trip.title}</h3><p className="m-0 [font-family:var(--club-mono)] text-[12px] uppercase tracking-[.16em] text-[#b8b1a4]">{trip.dateLabel}</p>{trip.price && <p className="mb-0 mt-2 text-[14px] text-[#ef9f27]">{trip.price}</p>}</div>
                  {tripAction(trip)}
                </article>)}
                {!trips.length && <p className="m-0 text-[14px] leading-[1.7] text-[#b8b1a4]">No upcoming trips are currently published.</p>}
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
            <InquiryForm type="wine-tour" tourTrips={trips} defaultTourId={defaultTourId} />
          </div>
        </div>
      </section>
    </main>
  </Layout>;
}
