import { useEffect, useMemo, useRef, useState } from "react";
import { apiRequest } from "../api.js";
import Layout from "../components/Layout.jsx";
import Seo from "../components/Seo.jsx";
import { defaultGallerySections, image } from "../siteData.js";

export default function GalleryPage() {
  const [sections, setSections] = useState(defaultGallerySections);
  const [galleryError, setGalleryError] = useState("");
  const [activeSectionIndex, setActiveSectionIndex] = useState(0);
  const [activeIndex, setActiveIndex] = useState(null);
  const galleryTabs = useMemo(() => [
    { title: "All", images: sections.flatMap((section) => section.images) },
    ...sections
  ], [sections]);
  const activeImages = galleryTabs[activeSectionIndex]?.images || [];
  const lightboxOpen = activeIndex !== null;
  const lightboxRef = useRef(null);
  const closeButtonRef = useRef(null);
  const triggerRef = useRef(null);
  const tabRefs = useRef([]);
  const activeImage = lightboxOpen ? activeImages[activeIndex] : null;

  useEffect(() => {
    let mounted = true;
    apiRequest("/public/pages/gallery").then((page) => {
      const savedSections = page?.content?.gallerySections;
      if (!Array.isArray(savedSections) || savedSections.length !== defaultGallerySections.length ||
          savedSections.some((section) => !Array.isArray(section.images))) {
        throw new Error("Gallery content is not configured correctly.");
      }
      if (mounted) {
        setSections(savedSections);
        setActiveIndex(null);
      }
    }).catch(() => {
      if (mounted) setGalleryError("The latest gallery could not be loaded. Showing the saved site gallery instead.");
    });
    return () => { mounted = false; };
  }, []);

  const selectSection = (index) => {
    setActiveSectionIndex(index);
    setActiveIndex(null);
  };

  const handleTabKeyDown = (event, index) => {
    let nextIndex = null;
    if (event.key === "ArrowRight") nextIndex = (index + 1) % galleryTabs.length;
    if (event.key === "ArrowLeft") nextIndex = (index - 1 + galleryTabs.length) % galleryTabs.length;
    if (event.key === "Home") nextIndex = 0;
    if (event.key === "End") nextIndex = galleryTabs.length - 1;
    if (nextIndex === null) return;
    event.preventDefault();
    selectSection(nextIndex);
    tabRefs.current[nextIndex]?.focus();
  };

  useEffect(() => {
    if (!lightboxOpen) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setActiveIndex(null);
      } else if (event.key === "ArrowLeft") {
        setActiveIndex((current) => current === null ? current : (current - 1 + activeImages.length) % activeImages.length);
      } else if (event.key === "ArrowRight") {
        setActiveIndex((current) => current === null ? current : (current + 1) % activeImages.length);
      } else if (event.key === "Tab") {
        const buttons = lightboxRef.current?.querySelectorAll("button:not(:disabled)");
        if (!buttons?.length) return;
        const firstButton = buttons[0];
        const lastButton = buttons[buttons.length - 1];
        if (event.shiftKey && document.activeElement === firstButton) {
          event.preventDefault();
          lastButton.focus();
        } else if (!event.shiftKey && document.activeElement === lastButton) {
          event.preventDefault();
          firstButton.focus();
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
      triggerRef.current?.focus();
    };
  }, [lightboxOpen, activeImages]);

  return <Layout>
    <Seo title="Gallery · Vinyl Wine Bar & Shop" description="A look inside Vinyl Wine Bar & Shop in Alameda: good wine, vinyl records, and time well spent." />
    <main className="bg-[#f5f2ec]">
      <section className="relative isolate flex h-[min(43vw,520px)] min-h-[320px] items-center justify-center overflow-hidden bg-[#171512] px-[7vw] pt-[90px] text-center text-[#f5f2ec] max-[640px]:h-[70vw]">
        <img className="absolute inset-0 -z-10 h-full w-full object-cover object-center opacity-60" src={image.hero} alt="" />
        <div className="absolute inset-0 -z-10 bg-black/45" />
        <h1 className="[font:400_clamp(48px,_7vw,_86px)/1.1_var(--serif)] uppercase tracking-[.08em]">Gallery</h1>
      </section>
      <section className="mx-auto max-w-[1440px] px-[5vw] py-[68px] max-[640px]:px-[7vw] max-[640px]:py-[48px]">
        <div className="mb-8 text-center">
          <p className="mb-3 font-mono text-[9px] tracking-[.2em] text-[#887b64]">VINYL WINE BAR &amp; SHOP</p>
          <h2 className="[font:400_clamp(32px,_4vw,_48px)/1.15_var(--serif)] text-[#25211a]">Good wine. Good music. Good company.</h2>
        </div>
        {galleryError && <p className="mb-6 text-center text-xs text-[#8a4c38]" role="alert">{galleryError}</p>}
        <div className="mx-auto mb-10 grid w-[min(100%,_520px)] grid-cols-3 gap-1 rounded-[7px] border border-[#d8d0c4] bg-[#eae5da] p-1.5 shadow-[0_5px_18px_rgba(37,33,26,0.07)] max-[500px]:w-full" role="tablist" aria-label="Gallery collections">
          {galleryTabs.map((section, index) => {
            const selected = activeSectionIndex === index;
            return <button
              className={`inline-flex min-h-[52px] items-center justify-center gap-2.5 whitespace-nowrap rounded-[4px] px-3 font-mono text-[10px] tracking-[.13em] transition-all duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ba7517] max-[500px]:min-h-[46px] max-[500px]:gap-0.5 max-[500px]:px-1 max-[500px]:text-[8px] max-[500px]:tracking-[.04em] ${selected ? "bg-[#171512] text-[#f5f2ec] shadow-[0_3px_9px_rgba(23,21,18,0.18)]" : "text-[#756d61] hover:bg-[#f5f2ec] hover:text-[#25211a]"}`}
              id={`gallery-tab-${index}`}
              type="button"
              role="tab"
              key={section.title}
              ref={(element) => { tabRefs.current[index] = element; }}
              aria-selected={selected}
              aria-controls={`gallery-panel-${index}`}
              aria-label={`${section.title}, ${section.images.length} photos`}
              tabIndex={selected ? 0 : -1}
              onClick={() => selectSection(index)}
              onKeyDown={(event) => handleTabKeyDown(event, index)}
            >
              {section.title}<span className={`inline-grid h-[23px] min-w-[23px] place-items-center rounded-full px-1 text-[9px] tracking-normal max-[500px]:h-5 max-[500px]:min-w-5 max-[500px]:px-0.5 max-[500px]:text-[8px] ${selected ? "bg-[#ef9f27]/15 text-[#ef9f27]" : "bg-[#ddd6c9] text-[#776c5d]"}`}>{String(section.images.length).padStart(2, "0")}</span>
            </button>;
          })}
        </div>
        {galleryTabs.map((section, sectionIndex) => {
          const selected = activeSectionIndex === sectionIndex;
          return <section
            id={`gallery-panel-${sectionIndex}`}
            key={section.title}
            role="tabpanel"
            aria-labelledby={`gallery-tab-${sectionIndex}`}
            tabIndex={selected ? 0 : -1}
            hidden={!selected}
            className="focus-visible:outline-none"
          >
            <div className="columns-1 gap-3 sm:columns-2 lg:columns-3 lg:gap-4">
              {section.images.map(({ id, src, alt }, index) => <button
                className="group relative mb-3 block w-full cursor-zoom-in break-inside-avoid overflow-hidden border-0 bg-[#e6e1d7] p-0 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ba7517] lg:mb-4"
                type="button"
                key={id}
                onClick={(event) => {
                  triggerRef.current = event.currentTarget;
                  setActiveIndex(index);
                }}
                aria-label={`Open image ${index + 1} of ${section.images.length}: ${alt}`}
              >
                <img className="block h-auto w-full object-cover motion-safe:transition-transform motion-safe:duration-1000 motion-safe:ease-out motion-safe:group-hover:translate-x-1 motion-safe:group-hover:-translate-y-1 motion-safe:group-hover:scale-[1.08]" src={src} alt={alt} loading="lazy" referrerPolicy="no-referrer" />
                <span className="pointer-events-none absolute inset-0 bg-black/0 transition-colors duration-300 group-hover:bg-black/15 group-focus-visible:bg-black/15" />
                <span className="pointer-events-none absolute left-1/2 top-1/2 grid h-11 w-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-white/75 text-white opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100 motion-reduce:transition-none" aria-hidden="true">
                  <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path d="M12 5v14M5 12h14" />
                  </svg>
                </span>
              </button>)}
            </div>
          </section>;
        })}
      </section>
      <section className="bg-[#eae5da] px-[7vw] py-[68px] text-center max-[640px]:py-[52px]">
        <p className="mb-3 font-mono text-[9px] tracking-[.2em] text-[#887b64]">BRING VINYL HOME</p>
        <h2 className="mb-6 [font:400_clamp(32px,_4vw,_48px)/1.15_var(--serif)] text-[#25211a]">Explore the wine shop</h2>
        <a className="inline-flex min-h-[50px] items-center justify-center gap-5 border border-[#25211a] bg-[#25211a] px-6 font-mono text-[12px] font-medium tracking-[.14em] !text-white no-underline transition-colors hover:border-[#ba7517] hover:bg-[#ba7517] hover:!text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ba7517]" href="https://wine.sipspinsavor.com/" target="_blank" rel="noreferrer">
          SHOP WINE <span aria-hidden="true">↗</span>
        </a>
      </section>
    </main>
    {activeImage && <div
      ref={lightboxRef}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 p-[6vw]"
      role="dialog"
      aria-modal="true"
      aria-label="Gallery image viewer"
      onClick={(event) => {
        if (event.target === event.currentTarget) setActiveIndex(null);
      }}
    >
      <button
        ref={closeButtonRef}
        className="absolute right-4 top-4 z-10 grid h-11 w-11 place-items-center border border-white/40 bg-black/30 text-white transition-colors hover:bg-white/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        type="button"
        onClick={() => setActiveIndex(null)}
        aria-label="Close image viewer"
      >
        <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
          <path d="m6 6 12 12M18 6 6 18" />
        </svg>
      </button>
      <button
        className="absolute left-2 top-1/2 z-10 grid h-16 w-12 -translate-y-1/2 place-items-center border-0 bg-transparent text-white/70 transition-colors hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-white max-[640px]:left-0 max-[640px]:w-10"
        type="button"
        onClick={() => setActiveIndex((current) => current === null ? 0 : (current - 1 + activeImages.length) % activeImages.length)}
        aria-label="Previous image"
        aria-keyshortcuts="ArrowLeft"
      >
        <svg className="h-12 w-12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <path d="m15 18-6-6 6-6" />
        </svg>
      </button>
      <figure className="relative m-0 flex max-h-[84vh] max-w-[min(78vw,1100px)] items-center justify-center" onClick={(event) => event.stopPropagation()}>
        <img className="max-h-[84vh] max-w-full object-contain" src={activeImage.src} alt={activeImage.alt} referrerPolicy="no-referrer" />
        <figcaption className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-5 bg-[#14120f]/80 px-5 py-4 font-mono text-[10px] tracking-[.08em] text-[#f5f2ec] max-[640px]:px-3 max-[640px]:py-3">
          <span>{activeImage.alt}</span>
          <span className="shrink-0">{activeIndex + 1} / {activeImages.length}</span>
        </figcaption>
      </figure>
      <button
        className="absolute right-2 top-1/2 z-10 grid h-16 w-12 -translate-y-1/2 place-items-center border-0 bg-transparent text-white/70 transition-colors hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-white max-[640px]:right-0 max-[640px]:w-10"
        type="button"
        onClick={() => setActiveIndex((current) => current === null ? 0 : (current + 1) % activeImages.length)}
        aria-label="Next image"
        aria-keyshortcuts="ArrowRight"
      >
        <svg className="h-12 w-12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <path d="m9 18 6-6-6-6" />
        </svg>
      </button>
    </div>}
  </Layout>;
}
