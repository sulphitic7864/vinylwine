import { Link } from "react-router-dom";
import InquiryForm from "../components/InquiryForm.jsx";
import Layout from "../components/Layout.jsx";
import Seo from "../components/Seo.jsx";
import { usePage } from "../hooks/usePage.js";
import { image } from "../siteData.js";
import { getVisibleWineTrips } from "../wineTours.js";

export default function WineClubPage() {
  const { page, error } = usePage("wine-club");
  const { page: toursPage, error: toursError } = usePage("wine-tours");
  const { content } = page;
  const tourTrips = getVisibleWineTrips(toursPage.content?.trips);
  const pageError = error || toursError;
  const headlineWords = content.headline.split(/\s+/);
  const firstHeadlineWord = headlineWords.shift();
  const lastHeadlineWord = headlineWords.pop();
  const remainingHeadline = headlineWords.join(" ");
  const kicker = "mb-5 [font-family:var(--club-mono)] text-[10px] font-normal uppercase tracking-[.17em] text-[#c28a37]";
  const button = "button inline-flex min-h-[44px] items-center justify-center gap-6 rounded-[4px] border px-5 [font-family:var(--club-sans)] text-[14px] font-medium uppercase tracking-[.13em] no-underline transition-colors";
  const tierData = [
    {
      label: "The Novice",
      headline: "Every great collection starts somewhere.",
      price: "$69",
      intro: "Welcome to yours. Two handpicked bottles a month, a complimentary tasting, and a seat at a bar that feels like it was made for you.",
      features: [
        ["2 Bottles Every Month", "A handpicked duo, chosen to introduce and inspire."],
        ["1 Complimentary Tasting Every Month"],
        ["5% Off Glasses & Bottle Purchases", "$15 Corkage Fee Waived"],
        ["Detailed Wine Notes & Music Pairing"],
        ["Monthly Pickup Party Access"]
      ]
    },
    {
      label: "Most Popular — The Nostalgist",
      headline: "You're not just a member. You're part of Vinyl.",
      price: "$149",
      intro: "Three bottles, two tastings, and insider access that makes Vinyl your kind of place. For those who believe every bottle tells a story — and every month adds a chapter.",
      features: [
        ["3 Bottles Every Month", "Premium wines selected for depth and character."],
        ["2 Complimentary Tastings Every Month"],
        ["10% Off Glasses & Bottle Purchases", "$15 Corkage Fee Waived"],
        ["Detailed Wine Notes & Music Pairing"],
        ["Priority Invitations to Private Events", "Early access to limited-capacity, members-only gatherings."],
        ["Priority Invitations to Winemaker Dinners"],
        ["Monthly Pickup Party Access"]
      ]
    }
  ];

  return <Layout>
    <Seo title={page.title} description={page.metaDescription} />
    <main className="bg-[#0d0a05] [font-family:var(--club-sans)] text-[#f5f2ec]">
      {pageError && <p className="m-0 bg-[#ece5d7] p-3 text-sm text-[#70685e]" role="status">Displaying saved site content. The live content service is unavailable: {pageError}</p>}
      <section className="relative flex min-h-[min(700px,50vw)] items-start overflow-hidden bg-[#0d0a05] max-[640px]:min-h-[580px]" aria-labelledby="wine-club-title">
        <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 1440 700" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <circle cx="1100" cy="350" r="380" fill="none" stroke="#98713a" strokeOpacity=".27" />
          <circle cx="1100" cy="350" r="290" fill="none" stroke="#98713a" strokeOpacity=".38" />
          <circle cx="1100" cy="350" r="200" fill="none" stroke="#98713a" strokeOpacity=".48" />
          <circle cx="1100" cy="350" r="110" fill="none" stroke="#98713a" strokeOpacity=".58" />
          <circle cx="1100" cy="350" r="38" fill="none" stroke="#98713a" strokeOpacity=".68" />
          <circle cx="1100" cy="350" r="3" fill="#c28a37" />
        </svg>
        <div className="relative z-10 ml-[4.8vw] w-[min(520px,90vw)] pb-[72px] pt-[140px] max-[640px]:ml-0 max-[640px]:w-full max-[640px]:px-[7vw] max-[640px]:pb-16 max-[640px]:pt-[118px]">
          <div className="mb-5 flex w-full items-center gap-[14px] [font-family:var(--club-mono)] text-[10px] font-light uppercase leading-[normal] tracking-[.22em] text-[#fac775a6] [&::before]:[content:''] [&::before]:[width:28px] [&::before]:[height:.5px] [&::before]:[flex:none] [&::before]:[background:#fac77580]">{content.eyebrow.replace(/^vinyl\s+/i, "")}</div>
          <h1 id="wine-club-title" className="m-0 [font-family:var(--serif-display)] text-[clamp(44px,5.6vw,56px)] font-light leading-[.98] tracking-[-.035em]">
            {firstHeadlineWord}<br />{remainingHeadline}{remainingHeadline ? " " : ""}<em className="font-light">{lastHeadlineWord}</em>
          </h1>
          <p className="mt-5 max-w-[480px] text-[15px] font-light leading-[1.8] text-[#f5f2ecb8]">{content.intro}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <a className={`${button} border-[#a9762f] bg-[#8d5818] text-[#fbf2df] hover:bg-[#a56a1c]`} href="#join">Join the Club <span aria-hidden="true">→</span></a>
            <a className={`${button} border-[#f5f2ec55] bg-transparent text-[#f5f2ec] hover:border-[#c28a37] hover:text-[#e6bd77]`} href="#tiers">Compare Tiers</a>
          </div>
        </div>
      </section>
      <section className="grid grid-cols-4 border-y border-[#d9d2c5] bg-[#ede9e0] text-[#1d1b17] max-[900px]:grid-cols-2" aria-label="Wine Club benefits">
        {[
          ["Ships Monthly", <>Small &amp; micro <em>producers</em></>],
          ["No Corkage", <>$15 fee <em>waived</em> at the bar</>],
          ["Access", <>Private events &amp; <em>winemaker nights</em></>],
          ["Pause Anytime", <>No lock-in. <em>Always flexible</em>.</>]
        ].map(([label, detail], index) => <article key={label} className={`flex min-h-[112px] flex-col justify-center border-r border-[#d8d2c8] px-8 py-4 last:border-r-0 max-[900px]:min-h-[105px] max-[900px]:px-6 max-[900px]:py-4 max-[640px]:px-4 ${index < 2 ? "max-[900px]:border-b" : ""} ${index % 2 === 1 ? "max-[900px]:border-r-0" : ""}`}>
          <span className="mb-2 [font-family:var(--club-mono)] text-[14px] uppercase tracking-[.13em] text-[#84602f]">{label}</span>
          <strong className="text-[15px] font-medium leading-[1.55] [&_em]:[font-family:var(--serif-display)] [&_em]:font-normal max-[640px]:text-[14px]">{detail}</strong>
        </article>)}
      </section>
      <section id="tiers" className="px-[4.8vw] pb-[88px] pt-[94px] max-[640px]:px-[6vw] max-[640px]:pb-16 max-[640px]:pt-[65px]">
        <div className="mx-auto w-[min(1100px,90.4vw)] max-[640px]:w-full">
          <div className={kicker}>Membership Tiers</div>
          <h2 className="mb-4 mt-0 [font-family:var(--serif-display)] text-[clamp(34px,4vw,48px)] font-normal leading-tight">Find Your Pour</h2>
          <p className="mb-8 mt-0 max-w-[700px] text-[13px] font-light leading-[1.85] text-[#f5f2ec99]">Both tiers offer curated bottles from small and micro producers with a deep emphasis on Old World wines. Choose the depth that's right for you.</p>
          <div className="grid grid-cols-2 gap-[2px] overflow-hidden rounded-[12px] border border-[#d9d4ca] bg-[#d9d4ca] max-[760px]:grid-cols-1">
            {tierData.map((tier, index) => <article key={tier.label} className={`flex flex-col p-[clamp(28px,4.7vw,48px)] ${index === 0 ? "bg-[#f5f2ec] text-[#211f1a]" : "bg-[#0d0a05] text-[#f5f2ec]"}`}>
              <div className={index === 1 ? "mb-5 inline-block w-fit rounded-full bg-[#ba751733] px-3 py-1 [font-family:var(--club-mono)] text-[10px] font-light uppercase leading-[normal] tracking-[.14em] text-[#ef9f27]" : "mb-5 inline-block w-fit rounded-full bg-[#faeeda] px-3 py-1 [font-family:var(--club-mono)] text-[10px] font-light uppercase leading-[normal] tracking-[.14em] text-[#633806]"}>{tier.label}</div>
              <h3 className="mb-4 mt-0 min-h-[66px] max-w-[360px] [font-family:var(--serif-display)] text-[25px] font-normal leading-[1.28]">{tier.headline}</h3>
              <div className="[font-family:var(--serif-display)] text-[36px] leading-none">{tier.price} <small className={`[font-family:var(--club-mono)] text-[14px] ${index === 0 ? "text-[#5C5850]" : "text-[#f5f2ec80]"}`}>/ month</small></div>
              <p className={`mb-5 mt-4 border-b pb-5 text-[12px] font-light leading-[1.8] ${index === 0 ? "border-[#ded9cf] text-[#6a645a]" : "border-[#f5f2ec24] text-[#f5f2ec99]"}`}>{tier.intro}</p>
              <ul className={`mb-7 mt-0 flex-1 list-none p-0 [&_li]:relative [&_li]:border-b [&_li]:py-[11px] [&_li]:pl-5 [&_li]:text-[11px] [&_li]:leading-[1.5] [&_li]:before:absolute [&_li]:before:left-0 [&_li]:before:content-['—'] ${index === 0 ? "[&_li]:border-[#ebe7de] [&_li]:text-[#504b42] [&_li]:before:text-[#b28b49]" : "[&_li]:border-[#f5f2ec1f] [&_li]:text-[#f5f2ecb8] [&_li]:before:text-[#c28a37]"}`}>
                {tier.features.map(([title, detail]) => <li key={title}>
                  <span>{title}</span>
                  {detail && <span className={detail === "$15 Corkage Fee Waived"
                    ? `mt-[5px] inline-flex items-center rounded-full px-[10px] py-1 [font-family:var(--club-mono)] text-[14px] font-light uppercase leading-[1.55] tracking-[.12em] ${index === 0 ? "bg-[#faeeda] text-[#5C5850]" : "bg-[#ba751726] text-[#ef9f27]"}`
                    : `mt-1 block text-[14px] leading-[1.6] ${index === 0 ? "text-[#5C5850]" : "text-[#f5f2ec80]"}`}>{detail}</span>}
                </li>)}
              </ul>
              <a className={`${button} w-full border-[#8c642b] bg-[#8d5818] text-[#fbf2df]! hover:bg-[#a56a1c]`} href="#join">Join {index === 0 ? "The Novice" : "The Nostalgist"} <span aria-hidden="true">→</span></a>
              {index === 0 && <a className={`${button} mt-3 w-full border-[#8c642b] bg-transparent text-[#633806] hover:bg-[#faeeda]`} href="https://wine.sipspinsavor.com/" target="_blank" rel="noreferrer">Purchase Wine</a>}
            </article>)}
          </div>
        </div>
      </section>
      <section className="mx-auto grid min-h-[528px] w-[min(1100px,90.4vw)] grid-cols-2 overflow-hidden rounded-[12px] bg-[#171512] max-[760px]:grid-cols-1 max-[760px]:rounded-none max-[760px]:w-full">
        <div className="relative min-h-[528px] overflow-hidden max-[760px]:min-h-[300px]">
          <img className="absolute inset-0 h-full w-full object-cover object-center" src={image.bubbles} alt="A sparkling wine being poured" loading="lazy" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0d0a05dd] via-[#0d0a0540] to-transparent" />
          <div className="absolute bottom-8 left-9 z-10">
            <h2 className="m-0 [font-family:var(--serif-display)] text-[28px] font-light leading-[normal]">Bubbles <em className="text-[#ef9f27]">Drop</em></h2>
            <p className="mb-0 mt-2 [font-family:var(--club-mono)] text-[9px] uppercase tracking-[.14em] text-[#f5f2ecb0]">Champagne &amp; Sparkling Wine</p>
          </div>
        </div>
        <div className="flex flex-col justify-center px-[clamp(30px,5vw,58px)] py-12">
          <div className="mb-5 flex items-center gap-[14px] [font-family:var(--club-mono)] text-[10px] font-light uppercase leading-[normal] tracking-[.2em] text-[#fac775a6] [&::before]:[content:''] [&::before]:h-[.5px] [&::before]:w-5 [&::before]:shrink-0 [&::before]:bg-[#fac77580]">Add-On · Any Tier</div>
          <h3 className="mb-4 mt-0 [font-family:var(--serif-display)] text-[clamp(27px,3vw,36px)] font-normal leading-[1.15]">Not an afterthought. A <em>considered pour</em>.</h3>
          <p className="mb-3 mt-0 text-[12px] font-light leading-[1.8] text-[#f5f2ecb0]">Each month our sommelier selects a single Champagne or sparkling wine from a grower, cooperative, or small house we believe in. These are bottles with a point of view.</p>
          <p className="mb-7 mt-0 text-[12px] font-light leading-[1.8] text-[#f5f2ec80]">Grower Champagnes. Pét-nats from unexpected places. Blanc de blancs that belong on a turntable. We curate with the same rigor as the main club — we're just adding more carbonation.</p>
          <div className="mb-6 flex items-end gap-3">
            <span className="[font-family:var(--serif-display)] text-[42px] leading-none">$73</span>
            <span className="pb-1 [font-family:var(--club-mono)] text-[9px] text-[#f5f2ec80]">/ month · add to any membership</span>
          </div>
          <a className={`${button} w-fit border-[#a9762f] bg-transparent text-[#e7c68e] hover:bg-[#8d5818]`} href="#join">Add Bubbles Drop <span aria-hidden="true">→</span></a>
        </div>
      </section>
      <section className="relative flex min-h-[430px] items-center justify-center overflow-hidden px-[6vw] py-24 text-center">
        <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 1440 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <circle cx="720" cy="300" r="280" fill="none" stroke="#98713a" strokeOpacity=".23" />
          <circle cx="720" cy="300" r="200" fill="none" stroke="#98713a" strokeOpacity=".32" />
          <circle cx="720" cy="300" r="120" fill="none" stroke="#98713a" strokeOpacity=".43" />
        </svg>
        <div className="relative z-10 max-w-[650px]">
          <div className="mb-5 flex items-center justify-center gap-[14px] [font-family:var(--club-mono)] text-[10px] font-light uppercase leading-[normal] tracking-[.22em] text-[#fac77599] [&::before]:[content:''] [&::before]:h-[.5px] [&::before]:w-6 [&::before]:shrink-0 [&::before]:bg-[#fac77580] [&::after]:[content:''] [&::after]:h-[.5px] [&::after]:w-6 [&::after]:shrink-0 [&::after]:bg-[#fac77580]">Vinyl Community</div>
          <h2 className="mb-6 mt-0 [font-family:var(--serif-display)] text-[clamp(36px,4vw,48px)] font-light leading-[1.1]">Vinyl <em className="text-[#ef9f27]">Wine Tours</em></h2>
          <p className="mx-auto mb-7 mt-0 max-w-[590px] text-[14px] font-light leading-[1.8] text-[#f5f2ecbf]">Immersive, curated, 5-star travel through the world's greatest wine regions. Private tastings, exceptional meals, and insider access led by our Sommelier and Founder Chamaine.</p>
          <Link className={`${button} border-[#a9762f] bg-[#8d5818] text-[#fbf2df] hover:bg-[#a56a1c]`} to="/wine-tours/">Explore Wine Tours <span aria-hidden="true">→</span></Link>
        </div>
      </section>
      <section id="join" className="relative isolate overflow-hidden bg-[#f5f2ec] px-[4.8vw] py-[95px] text-[#211f1a] max-[760px]:px-[6vw] max-[760px]:py-[65px]">
        <svg className="pointer-events-none absolute -right-24 -top-32 h-[520px] w-[520px] opacity-[0.08]" viewBox="0 0 520 520" aria-hidden="true">
          <circle cx="260" cy="260" r="248" fill="none" stroke="#c49b58" />
          <circle cx="260" cy="260" r="208" fill="none" stroke="#c49b58" />
          <circle cx="260" cy="260" r="168" fill="none" stroke="#c49b58" />
        </svg>
        <div className="relative mx-auto grid w-[min(1100px,90.4vw)] grid-cols-[.85fr_1.15fr] items-start gap-[clamp(40px,7vw,80px)] max-[760px]:w-full max-[760px]:grid-cols-1 max-[760px]:gap-8">
          <div className="pt-8 max-[760px]:pt-0">
            <div className="mb-6 inline-flex w-fit items-center rounded-md border border-[#ecddc6] bg-[#faeed9] px-4 py-2 [font-family:var(--club-mono)] text-[10px] uppercase tracking-[.2em] text-[#8d5818]">A seat at our table</div>
            <h2 className="mb-6 mt-0 max-w-[480px] [font-family:var(--serif-display)] text-[clamp(40px,5vw,58px)] font-normal leading-[1.04]">Make room for <em className="text-[#8d5818]">great wine.</em></h2>
            <p className="mb-0 mt-0 max-w-[420px] text-[14px] leading-[1.9] text-[#686258]">Join the Vinyl Wine Club for thoughtful bottles, member-only moments, and a little more to look forward to each month. Choose your tier, add the Bubbles Drop, and tell us about the wine trips that interest you.</p>
            <div className="mt-9 grid gap-3 max-[760px]:grid-cols-2 max-[520px]:grid-cols-1">
              <div className="flex items-center gap-3 border-l border-[#a9874c] bg-white/70 px-4 py-3"><span className="font-mono text-[14px] text-[#8d5818]">01</span><span className="text-[14px] text-[#514a3c]">Curated monthly selections</span></div>
              <div className="flex items-center gap-3 border-l border-[#a9874c] bg-white/70 px-4 py-3"><span className="font-mono text-[14px] text-[#8d5818]">02</span><span className="text-[14px] text-[#514a3c]">Member-only tastings &amp; events</span></div>
              <div className="flex items-center gap-3 border-l border-[#a9874c] bg-white/70 px-4 py-3"><span className="font-mono text-[14px] text-[#8d5818]">03</span><span className="text-[14px] text-[#514a3c]">Pause or cancel anytime</span></div>
            </div>
          </div>
          <div className="border border-[#ded8cc] bg-[#fffdf8] p-[clamp(24px,4vw,44px)] text-[#211f1a] shadow-[0_20px_55px_rgba(33,31,26,0.08)]">
            <div className="mb-6 flex items-center justify-between gap-4 border-b border-[#d8d4ca] pb-4 [font-family:var(--club-mono)] text-[9px] uppercase tracking-[.16em] text-[#84602f]"><span>Membership request</span><span className="text-[12px] text-[#5C5850]">Let’s get started</span></div>
            <div className="[&_form]:border-0 [&_form]:pt-0 [&_form_h3]:mb-5 [&_form_h3]:mt-0 [&_form_h3]:[font-family:var(--serif-display)] [&_form_h3]:text-[21px] [&_form_h3]:font-normal [&_form_label]:[font-family:var(--club-mono)] [&_form_label]:text-[9px] [&_form_label]:font-light [&_form_label]:uppercase [&_form_label]:tracking-[.07em] [&_form_input]:min-h-[38px] [&_form_select]:min-h-[38px] [&_form_textarea]:min-h-[115px] [&_form_button]:w-full [&_form_button]:justify-self-stretch [&_form_button]:bg-[#171512]">
              <InquiryForm type="wine-club" tourTrips={tourTrips} />
            </div>
          </div>
        </div>
      </section>
    </main>
  </Layout>;
}
