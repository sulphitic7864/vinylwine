import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { image } from "../siteData.js";
import { getNavigation } from "../utils/navigation.js";
import { usePage } from "../hooks/usePage.js";

export default function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(() => window.scrollY > 24);
  const location = useLocation();
  const isOverlayPage = location.pathname === "/" || /^\/(wine-club|wine-tours|gallery|events-and-reservations|contact-us)\/?$/.test(location.pathname);
  const { page } = usePage("home");
  const links = getNavigation(page.content.navigation);
  useEffect(() => {
    const updateScrollState = () => setScrolled(window.scrollY > 24);
    updateScrollState();
    window.addEventListener("scroll", updateScrollState, { passive: true });
    return () => window.removeEventListener("scroll", updateScrollState);
  }, [location.pathname]);

  const linkClass = "text-inherit no-underline font-mono text-[10px] tracking-[.16em] transition-colors hover:!text-[#ef9f27] focus-visible:!text-[#ef9f27] max-[900px]:border-b max-[900px]:border-[#38342e] max-[900px]:py-[18px]";
  return <header className={`${isOverlayPage ? "fixed" : "sticky"} inset-x-0 top-0 z-50 grid h-[90px] grid-cols-[1fr_auto_1fr] items-center px-[5vw] text-[#f5f2eb] transition-[background-color,box-shadow] duration-300 max-[900px]:h-[76px] max-[900px]:grid-cols-[1fr_auto] max-[900px]:px-[6vw] max-[640px]:h-[110px] ${isOverlayPage && !scrolled ? "bg-transparent max-[640px]:!bg-[#14120f]" : "bg-[#14120f] shadow-[0_8px_24px_rgba(0,0,0,0.12)]"}`}>
    <Link className="justify-self-start" to="/" aria-label="Vinyl Wine Bar & Shop home"><img className="block h-[52px] w-[144px] object-contain max-[900px]:h-[46px] max-[900px]:w-[122px] max-[640px]:h-[44px] max-[640px]:w-[154px]" src={image.logo} alt="Vinyl" /></Link>
    <button className="hidden h-11 w-11 cursor-pointer place-items-center border-0 bg-transparent p-0 text-inherit max-[900px]:grid" type="button" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} onClick={() => setOpen(!open)}>
      <svg className="h-8 w-9" viewBox="0 0 36 32" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        {open ? <path d="m7 7 22 18M29 7 7 25" /> : <><path d="M1 4h34" /><path d="M1 16h34" /><path d="M1 28h34" /></>}
      </svg>
    </button>
    <nav className={`absolute inset-x-0 top-full hidden flex-col gap-0 bg-[#14120f] px-[6vw] pb-5 pt-[9px] min-[901px]:left-1/2 min-[901px]:right-auto min-[901px]:top-1/2 min-[901px]:w-max min-[901px]:-translate-x-1/2 min-[901px]:-translate-y-1/2 min-[901px]:flex-row min-[901px]:items-center min-[901px]:gap-[clamp(18px,3.2vw,52px)] min-[901px]:bg-transparent min-[901px]:p-0 ${open ? "max-[900px]:flex" : "max-[900px]:hidden"} min-[901px]:flex [&_a:hover]:[color:#ef9f27] [&_a:focus-visible]:[color:#ef9f27]`} aria-label="Main navigation">
      {links.map(([label, href]) => href.startsWith("https://") ? <a className={linkClass} key={href} href={href} target="_blank" rel="noreferrer" onClick={() => setOpen(false)}>{label}</a> : <Link className={linkClass} key={href} to={href} onClick={() => setOpen(false)}>{label}</Link>)}
      <Link className="mt-[13px] border border-[#827a6e] px-[15px] py-[15px] text-center font-mono text-[10px] tracking-[.16em] text-inherit no-underline transition-colors hover:border-[#ef9f27] hover:!text-[#ef9f27] focus-visible:border-[#ef9f27] focus-visible:!text-[#ef9f27] max-[900px]:border-b max-[900px]:border-[#38342e] max-[900px]:hover:border-[#ef9f27] max-[900px]:focus-visible:border-[#ef9f27] max-[900px]:py-[18px] min-[901px]:hidden" to="/#events" onClick={() => setOpen(false)}>WHAT'S ON</Link>
    </nav>
    <Link className="col-start-3 justify-self-end border border-[#827a6e] px-[21px] py-[15px] font-mono text-[10px] font-medium tracking-[.16em] text-inherit no-underline transition-colors hover:border-[#ef9f27] hover:!text-[#ef9f27] focus-visible:border-[#ef9f27] focus-visible:!text-[#ef9f27] max-[900px]:hidden" to="/#events">WHAT'S ON</Link>
  </header>;
}
