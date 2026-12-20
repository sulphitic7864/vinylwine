import { Link } from "react-router-dom";
import { image } from "../siteData.js";
import { getNavigation, parseNavigation } from "../utils/navigation.js";
import { usePage } from "../hooks/usePage.js";

export default function Footer() {
  const purchaseWineHref = "https://wine.sipspinsavor.com/";
  const { page } = usePage("home");
  const primaryLinks = getNavigation(page.content.navigation)
    .filter(([, href]) => !["/events-and-reservations", "/contact-us"].includes(href.replace(/\/$/, "")))
    .map(([label, href]) => {
      const path = href.replace(/\/$/, "");
      const title = path === "/wine-club" ? "Wine Club" : path === "/wine-tours" ? "Wine Tours" : path === "/gallery" ? "Gallery" : label;
      return [title, href];
    });
  const footerLinks = parseNavigation(page.content.footerNavigation, [["Selector Registration", "/selector-registration/"]])
    .filter(([, href]) => !primaryLinks.some(([, primaryHref]) => primaryHref === href));
  const links = [...primaryLinks, ...footerLinks].filter(([, href]) => href !== purchaseWineHref);
  const footerLinkClass = "transition-colors hover:!text-[#ef9f27] focus-visible:!text-[#ef9f27]";
  return <footer className={"site-footer [font-family:var(--club-sans)] [&_a]:[transition:color_.2s] [padding:36px_8vw_22px] [display:grid] [grid-template-columns:1.6fr_1fr_1fr] [gap:26px] [background:#171512] [color:#e6e0d5] [&_p]:[margin:0] [&_p]:[color:#b6afa4] [&_p]:[font-size:12px] [&_p]:[line-height:1.6] [&_.footer-brand_.tagline]:[margin:8px_0_10px] [&_h2]:[margin:4px_0_12px] [&_h2]:[color:#a69b88] [&_h2]:[font:9px_var(--club-mono)] [&_h2]:[letter-spacing:.17em] [&_h2]:[text-transform:uppercase] [&>_div:not(.footer-brand):not(.footer-bottom)_a]:[display:block] [&>_div:not(.footer-brand):not(.footer-bottom)_a]:[width:fit-content] [&>_div:not(.footer-brand):not(.footer-bottom)_a]:[margin:8px_0] [&>_div:not(.footer-brand):not(.footer-bottom)_a]:[color:#e6e0d5] [&>_div:not(.footer-brand):not(.footer-bottom)_a]:[font-size:12px] [&>_div:not(.footer-brand):not(.footer-bottom)_a]:[line-height:1.5] [&>_div:not(.footer-brand):not(.footer-bottom)_a]:[text-decoration:none] max-[900px]:[padding-right:7vw] max-[900px]:[padding-left:7vw] max-[900px]:[gap:22px] max-[640px]:[grid-template-columns:1fr_1fr] max-[640px]:[gap:20px_16px] max-[640px]:[padding:30px_7vw_16px] max-[640px]:[&>_div:not(.footer-brand):not(.footer-bottom)_a]:[margin:7px_0]"}>
    <div className={"footer-brand [&_img]:[width:130px] [&_img]:[height:48px] [&_img]:[object-fit:contain] max-[640px]:[grid-column:1/-1]"}>
      <Link to="/" aria-label="Vinyl home"><img src={image.logo} alt="Vinyl Wine Bar & Shop" /></Link>
      <p className={"tagline [display:inline-block] [color:#8b6d38] [font:italic_20px_var(--serif-display)]"}>Sip. Spin. Savor.</p>
      <p className="[font-family:var(--club-sans)]">2350 Saratoga St #166<br />Alameda, CA 94501<br />Plenty of FREE Street Parking</p>
    </div>
    <div><h2>Navigate</h2><Link className={footerLinkClass} to="/#events">Upcoming Events</Link><Link className={footerLinkClass} to="/#private">Private Events</Link>{links.map(([label, href]) => /^https?:\/\//i.test(href) ? <a className={footerLinkClass} key={href} href={href} target="_blank" rel="noreferrer">{label}</a> : <Link className={footerLinkClass} key={href} to={href}>{label}</Link>)}<a className={footerLinkClass} href={purchaseWineHref} target="_blank" rel="noreferrer">Purchase Wine</a></div>
    <div><h2>Follow</h2><a className={footerLinkClass} href="https://www.instagram.com/vinylwinebar" target="_blank" rel="noreferrer">Instagram</a><a className={footerLinkClass} href="https://www.facebook.com/vinylwinebar" target="_blank" rel="noreferrer">Facebook</a><a className={footerLinkClass} href="https://www.threads.com/@vinylwinebar" target="_blank" rel="noreferrer">Threads</a></div>
    <div className={"footer-bottom [grid-column:1/-1] [display:flex] [justify-content:space-between] [padding-top:14px] [border-top:1px_solid_#38342e] [color:#9c9589] [font:9px_var(--club-mono)] [&_a]:[color:inherit] [&_a]:[text-decoration:none] max-[640px]:[gap:12px] max-[640px]:[align-items:flex-start] max-[640px]:[flex-direction:column]"}><span>© {new Date().getFullYear()} Vinyl Wine Bar &amp; Shop · Alameda, CA</span><span>Designed by <a className={footerLinkClass} href="http://wellington-studio.com" target="_blank" rel="noreferrer">Wellington Studio</a></span></div>
  </footer>;
}
