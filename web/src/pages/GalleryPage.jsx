import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../api.js";
import Layout from "../components/Layout.jsx";
import Seo from "../components/Seo.jsx";
import { defaultGallerySections, galleryCollections, image } from "../siteData.js";

const emptyImages = [];

export default function GalleryPage({ collectionSlug }) {
  const [sections, setSections] = useState(defaultGallerySections);
  const [galleryError, setGalleryError] = useState("");
  const [activeIndex, setActiveIndex] = useState(null);
  const collection = galleryCollections.find(({ slug }) => slug === collectionSlug);
  const activeSection = collection && sections.find(({ title }) => title === collection.sectionTitle);
  const activeImages = activeSection?.images || emptyImages;
  const lightboxOpen = activeIndex !== null;
  const lightboxRef = useRef(null);
  const closeButtonRef = useRef(null);
  const triggerRef = useRef(null);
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

  useEffect(() => {
    setActiveIndex(null);
  }, [collectionSlug]);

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

  const pageTitle = collection ? `${collection.title} · Gallery | Vinyl Wine Bar & Shop` : "Gallery · Vinyl Wine Bar & Shop";
  const pageDescription = collection?.description || "Explore the Wine Tour Photos and Club Atmosphere galleries at Vinyl Wine Bar & Shop in Alameda.";

  return <Layout>
    <Seo title={pageTitle} description={pageDescription} />
    <main className="bg-[#f5f2ec]">
      <section className="relative isolate flex h-[min(43vw,520px)] min-h-[320px] items-center justify-center overflow-hidden bg-[#171512] px-[7vw] pt-[90px] text-center text-[#f5f2ec] max-[640px]:h-[70vw]">
        <img className="absolute inset-0 -z-10 h-full w-full object-cover object-center opacity-60" src={activeSection?.images[0]?.src || image.hero} alt="" />
        <div className="absolute inset-0 -z-10 bg-black/45" />
        <div>
          <p className="mb-3 font-mono text-[9px] tracking-[.22em] text-[#e7c999]">{collection ? "GALLERY COLLECTION" : "VINYL WINE BAR & SHOP"}</p>
          <h1 className="[font:400_clamp(42px,_7vw,_86px)/1.1_var(--serif)] uppercase tracking-[.08em] max-[640px]:[font-size:clamp(34px,_10vw,_52px)]">{collection?.title || "Gallery"}</h1>
        </div>
      </section>
      <section className="mx-auto max-w-[1440px] px-[5vw] py-[68px] max-[640px]:px-[7vw] max-[640px]:py-[48px]">
        {galleryError && <p className="mb-6 text-center text-xs text-[#8a4c38]" role="alert">{galleryError}</p>}
        {!collection && <>
          <div className="mb-10 text-center">
            <p className="mb-3 font-mono text-[9px] tracking-[.2em] text-[#887b64]">GOOD WINE. GOOD MUSIC. GOOD COMPANY.</p>
            <h2 className="mb-4 [font:400_clamp(32px,_4vw,_48px)/1.15_var(--serif)] text-[#25211a]">Explore the Gallery</h2>
            <p className="mx-auto max-w-[620px] text-[14px] leading-[1.8] text-[#756d61]">Choose a collection to explore Wine Tour Photos or the Club Atmosphere at Vinyl.</p>
          </div>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 md:gap-7">
            {galleryCollections.map((item) => {
              const section = sections.find(({ title }) => title === item.sectionTitle);
              const cover = section?.images[0];
              return <Link className="group relative block min-h-[340px] overflow-hidden bg-[#171512] text-[#f5f2ec] no-underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ba7517] max-[640px]:min-h-[290px]" key={item.slug} to={`/gallery/${item.slug}/`}>
                <img className="absolute inset-0 h-full w-full object-cover opacity-65 transition-transform duration-700 group-hover:scale-[1.04]" src={cover?.src || image.hero} alt={cover?.alt || ""} loading="lazy" referrerPolicy="no-referrer" />
                <span className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-black/10" />
                <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-5 p-7 max-[640px]:p-5">
                  <span>
                    <span className="mb-2 block font-mono text-[9px] tracking-[.2em] text-[#e7c999]">GALLERY COLLECTION</span>
                    <span className="block [font:400_clamp(27px,_3vw,_38px)/1.15_var(--serif)]">{item.title}</span>
                    <span className="mt-2 block font-mono text-[9px] tracking-[.12em] text-white/75">{String(section?.images.length || 0).padStart(2, "0")} PHOTOS</span>
                  </span>
                  <span className="mb-1 shrink-0 font-mono text-[20px] text-[#ef9f27]" aria-hidden="true">↗</span>
                </span>
              </Link>;
            })}
          </div>
        </>}
        {collection && <>
          <div className="mb-7">
            <Link className="inline-flex items-center gap-2 font-mono text-[9px] tracking-[.16em] text-[#756d61] no-underline transition-colors hover:text-[#ba7517] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ba7517]" to="/gallery/">
              <span aria-hidden="true">←</span> ALL GALLERIES
            </Link>
          </div>
          <div className="mb-9 text-center">
            <p className="mb-3 font-mono text-[9px] tracking-[.2em] text-[#887b64]">GALLERY COLLECTION</p>
            <h2 className="mb-4 [font:400_clamp(32px,_4vw,_48px)/1.15_var(--serif)] text-[#25211a]">{collection.title}</h2>
            <p className="mx-auto max-w-[620px] text-[14px] leading-[1.8] text-[#756d61]">{collection.description}</p>
          </div>
          {activeSection ? <div className="columns-1 gap-3 sm:columns-2 lg:columns-3 lg:gap-4">
            {activeSection.images.map(({ id, src, alt }, index) => <button
              className="group relative mb-3 block w-full cursor-zoom-in break-inside-avoid overflow-hidden border-0 bg-[#e6e1d7] p-0 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ba7517] lg:mb-4"
              type="button"
              key={id}
              onClick={(event) => {
                triggerRef.current = event.currentTarget;
                setActiveIndex(index);
              }}
              aria-label={`Open image ${index + 1} of ${activeSection.images.length}: ${alt}`}
            >
              <img className="block h-auto w-full object-cover motion-safe:transition-transform motion-safe:duration-1000 motion-safe:ease-out motion-safe:group-hover:translate-x-1 motion-safe:group-hover:-translate-y-1 motion-safe:group-hover:scale-[1.08]" src={src} alt={alt} loading="lazy" referrerPolicy="no-referrer" />
              <span className="pointer-events-none absolute inset-0 bg-black/0 transition-colors duration-300 group-hover:bg-black/15 group-focus-visible:bg-black/15" />
              <span className="pointer-events-none absolute left-1/2 top-1/2 grid h-11 w-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-white/75 text-white opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100 motion-reduce:transition-none" aria-hidden="true">
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d="M12 5v14M5 12h14" />
                </svg>
              </span>
            </button>)}
          </div> : <p className="text-center text-sm text-[#8a4c38]" role="alert">This gallery collection is not available right now.</p>}
        </>}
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
