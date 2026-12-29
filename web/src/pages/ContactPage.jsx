import ContactSocialIcon from "../components/ContactSocialIcon.jsx";
import InquiryForm from "../components/InquiryForm.jsx";
import Seo from "../components/Seo.jsx";
import StoryPage from "../components/StoryPage.jsx";
import { getContactSocialLinks } from "../utils/socialLinks.js";

export default function ContactPage() {
  return <StoryPage slug="contact-us">{(content) => {
    const socialLinks = getContactSocialLinks(content);
    const contactEmail = typeof content.contactEmail === "string" ? content.contactEmail.trim() : "";
    const contactPhone = typeof content.contactPhone === "string" ? content.contactPhone.trim() : "";
    return <section className="contact-layout mx-auto mt-[80px] grid w-[min(960px,86vw)] grid-cols-[280px_minmax(0,1fr)] items-start gap-[80px] max-[1000px]:grid-cols-[250px_minmax(0,1fr)] max-[1000px]:gap-[50px] max-[760px]:grid-cols-1 max-[760px]:gap-10">
    <div className="contact-details flex flex-col gap-[30px] [&_article]:grid [&_article]:gap-0 [&_article]:bg-transparent [&_article]:p-0 [&_article>span]:mb-[13px] [&_article>span]:[color:#84785f] [&_article>span]:[font:10px_var(--mono)] [&_article>span]:[letter-spacing:.13em] [&_article>span]:[text-transform:uppercase] [&_article_p]:m-0 [&_article_p]:[font-family:var(--serif-display)] [&_article_p]:[color:#514c43] [&_article_p]:text-[14px] [&_article_p]:leading-[1.8] [&_article_a]:[font-family:var(--serif-display)] [&_article_a]:[color:#514c43] [&_article_a]:text-[14px] [&_article_a]:leading-[1.8] [&_article_a]:no-underline max-[760px]:gap-6">
      <article><span>Location</span><p>2350 Saratoga St #166<br />Alameda, CA 94501</p></article>
      <article><span>Hours</span><p>Mon: CLOSED<br />Tue - Thu: 5pm - 9pm<br />Fri: 4pm - 11pm<br />Sat: 2pm - 11pm<br />Sun: 1pm - 9pm</p></article>
      {contactEmail && <article><span>Email</span><a className="transition-colors hover:!text-[#ba7517] focus-visible:!text-[#ba7517]" href={`mailto:${contactEmail}`}>{contactEmail}</a></article>}
      {contactPhone && <article><span>Phone</span><a className="transition-colors hover:!text-[#ba7517] focus-visible:!text-[#ba7517]" href={`tel:${contactPhone.replace(/[^\d+]/g, "")}`}>{contactPhone}</a></article>}
      {socialLinks.length > 0 && <article><span>Follow</span><div className="flex items-center gap-2.5">
        {socialLinks.map(({ platform, label, href }) => <a key={platform} className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#d8d0c4] bg-[#faf8f3] text-[#514c43] shadow-[0_2px_8px_rgba(28,24,17,0.08)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#ba7517] hover:bg-[#ba7517] hover:!text-[#171512] hover:shadow-[0_6px_14px_rgba(186,117,23,0.24)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ba7517]" href={href} target="_blank" rel="noopener noreferrer" aria-label={label} title={label}>
          <ContactSocialIcon platform={platform} />
        </a>)}
      </div></article>}
    </div>
    <div className="contact-inquiry [&_form]:gap-[18px] [&_form_h3]:mb-0 [&_form_h3]:mt-0 [&_form_h3]:border-b [&_form_h3]:border-[#e1ddd5] [&_form_h3]:pb-[13px] [&_form_h3]:[font-family:var(--club-mono)] [&_form_h3]:text-[9px] [&_form_h3]:font-normal [&_form_h3]:uppercase [&_form_h3]:tracking-[.2em] [&_form_h3]:text-[#887b64] [&_form_label]:gap-[6px] [&_form_label]:[font-family:var(--club-mono)] [&_form_label]:text-[9px] [&_form_label]:font-light [&_form_label]:uppercase [&_form_label]:tracking-[.07em] [&_form_label.contact-subfield]:gap-2 [&_form_label.contact-subfield]:[font-family:var(--club-sans)] [&_form_label.contact-subfield]:text-[9px] [&_form_label.contact-subfield]:font-normal [&_form_label.contact-subfield]:normal-case [&_form_label.contact-subfield]:tracking-normal [&_form_input]:h-[46px] [&_form_textarea]:min-h-[211px] [&_form_button]:min-h-[45px] [&_form_button]:w-full [&_form_button]:justify-self-stretch [&_form_.contact-comments-help]:normal-case [&_form_.contact-comments-count]:normal-case">
      <InquiryForm />
    </div>
    </section>;
  }}</StoryPage>;
}
