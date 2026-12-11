import { Link } from "react-router-dom";
import InquiryForm from "../components/InquiryForm.jsx";
import StoryPage from "../components/StoryPage.jsx";

export default function EventsAndReservationsPage() {
  return <StoryPage slug="events-and-reservations">
    <section className="mx-auto mb-[60px] mt-[80px] w-[min(800px,86vw)] border-b border-[#e1ddd5] pb-10 [&_h2]:mb-[18px] [&_h2]:mt-0 [&_h2]:[font-family:var(--serif-display)] [&_h2]:text-[clamp(34px,4vw,48px)] [&_h2]:font-normal [&_h2]:leading-[1.12] [&_p]:m-0 [&_p]:max-w-[700px] [&_p]:text-[13px] [&_p]:leading-[1.85] [&_p]:text-[#686258] max-[640px]:mt-[60px] max-[640px]:pb-8">
      <div className="mb-5 [font-family:var(--club-mono)] text-[9px] uppercase tracking-[.19em] text-[#887b64]"><span className="mr-3 inline-block h-px w-6 align-middle bg-[#c8c0b2]" aria-hidden="true" />Reservations</div>
      <h2>Book Your <em>Table</em></h2>
      <p>Given our limited seating, Reservations are reserved for Wine Club Members Only. We kindly request that parties of 4 or more reserve their tables in advance. Whether you're celebrating a special occasion or planning a night out with friends, we'd love to have you.</p>
    </section>
    <section id="private" className="mx-auto w-[min(800px,86vw)] [&_h2]:mb-[18px] [&_h2]:mt-0 [&_h2]:[font-family:var(--serif-display)] [&_h2]:text-[clamp(34px,4vw,48px)] [&_h2]:font-normal [&_h2]:leading-[1.12] [&>p]:mb-0 [&>p]:mt-0 [&>p]:max-w-[700px] [&>p]:text-[13px] [&>p]:leading-[1.85] [&>p]:text-[#686258]">
      <div className="mb-5 [font-family:var(--club-mono)] text-[9px] uppercase tracking-[.19em] text-[#887b64]"><span className="mr-3 inline-block h-px w-6 align-middle bg-[#c8c0b2]" aria-hidden="true" />Private Events</div>
      <h2>Host Your <em>Gathering</em></h2>
      <p>Whether you're planning a corporate gathering, birthday celebration, or an intimate night with friends. Vinyl offers a music-filled setting with curated wine selections, small bites, and an extensive vinyl collection.</p>
      <div className="mt-[27px] border-t border-[#d8d4ca] pt-8 [&_form]:gap-5 [&_form]:pt-[29px] [&_form_h3]:mb-[38px] [&_form_h3]:leading-none [&_form_label]:[font-family:var(--club-mono)] [&_form_label]:text-[9px] [&_form_label]:font-light [&_form_label]:uppercase [&_form_label]:tracking-[.07em] [&_form_label]:gap-[2px] [&_form_input]:min-h-[46px] [&_form_input]:h-[46px] [&_form_select]:min-h-[46px] [&_form_textarea]:min-h-[211px] [&_form_button]:mt-[14px] [&_form_button]:min-h-[45px] [&_form_button]:w-full [&_form_button]:justify-self-stretch">
        <InquiryForm type="private-event" />
      </div>
    </section>
    <div className="mx-auto mt-10 w-[min(800px,86vw)] border-t border-[#d8d4ca] pt-6">
      <Link className="[font-family:var(--club-mono)] text-[9px] uppercase tracking-[.15em] text-[#887b64] no-underline transition-colors hover:text-[#8d5818]" to="/">← Back to Home</Link>
    </div>
  </StoryPage>;
}
