import Layout from "./Layout.jsx";
import Seo from "./Seo.jsx";
import { usePage } from "../hooks/usePage.js";

export default function StoryPage({ slug, children }) {
  const { page, error } = usePage(slug);
  const content = page.content;
  const isReservationsPage = slug === "events-and-reservations";
  const isContactPage = slug === "contact-us";
  const isReferenceHero = isReservationsPage || isContactPage;
  return <Layout>
    <Seo title={page.title} description={page.metaDescription} />
    <main className={`interior-page [min-height:55vh] ${isReservationsPage ? "[padding-bottom:161px]" : "[padding-bottom:90px]"} ${isReferenceHero ? "bg-[#f5f2ec]" : ""}`}>
      {error && <p className={"inline-notice [color:#70685e] [font-size:14px] [padding:12px] [background:#ece5d7]"} role="status">Displaying saved site content. The live content service is unavailable: {error}</p>}
      <section className={isReferenceHero
        ? "page-intro bg-[#0d0a05] text-[#f5f2ec] [max-width:none] [margin:0] [padding:120px_0_82px] [&_h1]:[margin:0_0_12px] [&_h1]:[font:400_clamp(37px,_4.7vw,_62px)/1.14_var(--serif)] [&_h1_em]:[font-weight:400] [&>div>p]:[max-width:700px] [&>div>p]:[margin:0] [&>div>p]:[color:#b6afa4] [&>div>p]:[font-size:13px] [&>div>p]:[line-height:1.75] [&_.section-kicker]:[margin-bottom:20px] max-[640px]:[padding:118px_0_55px]"
        : "page-intro [&_h1]:[margin:0_0_23px] [&_h1]:[font:400_clamp(37px,_4.7vw,_62px)/1.14_var(--serif)] [&_h1_em]:[font-weight:400] [max-width:900px] [margin:0_auto] [padding:96px_7vw_45px] [text-align:center] [&.section-kicker]:[margin-bottom:20px] [&_h1]:[margin-bottom:20px] [&>div>p]:[max-width:620px] [&>div>p]:[margin:0_auto] [&>div>p]:[color:#69635a] [&>div>p]:[font-size:15px] [&>div>p]:[line-height:1.85] max-[640px]:[padding-top:70px]"}>
        <div className={isContactPage ? "contact-layout mx-auto" : isReferenceHero ? "mx-auto w-[min(800px,86vw)]" : ""}>
          <div className={`section-kicker [font:400_10px_var(--mono)] [letter-spacing:.19em] [text-transform:uppercase] [margin-bottom:20px] [font-size:9px] ${isReferenceHero ? "text-[#a9874c]" : "text-[#887b64]"}`}>
            {isReferenceHero && <span className="mr-3 inline-block h-px w-6 align-middle bg-[#a9874c]" aria-hidden="true" />}
            {content.eyebrow}
          </div>
          <h1>{isReservationsPage ? <>Events &amp; <em>Reservations</em></> : isContactPage ? <>Get in <em>Touch</em></> : content.headline}</h1>
          <p>{content.intro}</p>
        </div>
      </section>
      {!isReservationsPage && content.image && <img className={"page-image [display:block] [width:min(1100px,_86vw)] [max-height:510px] [margin:15px_auto_55px] [object-fit:cover]"} src={content.image} alt="" />}
      {typeof children === "function" ? children(content) : children}
    </main>
  </Layout>;
}
