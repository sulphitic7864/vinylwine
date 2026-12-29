import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { request } from "../api.js";
import { GalleryModal, GalleryUploadIcon } from "../components/GalleryModal.jsx";
import { reportError } from "../utils/reportError.js";

function galleryPreviewSource(src) {
  if (!src.startsWith("https://sipspinsavor.com/wp-content/uploads/")) return src;
  const url = new URL(src);
  url.searchParams.set("adminPreview", "1");
  return url.href;
}

const gallerySelectClass = "w-full appearance-none rounded-sm border border-[#d1c4aa] bg-[#fcfaf5] px-3 py-2.5 pr-9 text-xs font-medium text-[#514b40] shadow-sm transition focus:border-[#ba944b] focus:outline-none focus:ring-2 focus:ring-[#ba944b]/20";
const galleryUploadLabelClass = "group grid cursor-pointer justify-items-center gap-2 rounded-sm border border-dashed border-[#cdbb92] bg-[#faf7ef] p-2 text-center transition-colors hover:border-[#ba944b] hover:bg-[#f3eddf] focus-within:border-[#ba944b] focus-within:ring-2 focus-within:ring-[#ba944b]/20";
const galleryFileInputClass = "w-full max-w-full cursor-pointer text-[9px] font-normal text-[#514b40] file:cursor-pointer file:rounded-sm file:border-0 file:bg-[#e8dfcb] file:px-2 file:py-1 file:text-[9px] file:font-semibold file:text-[#514b40] hover:file:bg-[#ded1b5]";

function gallerySectionLabel(title) {
  return title === "Club Atmosphere" ? "Vinyl Vibes" : title;
}

export default function Gallery({ notify, onChange }) {
  const [sections, setSections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [uploadingId, setUploadingId] = useState("");
  const [error, setError] = useState("");
  const [newImage, setNewImage] = useState(null);
  const [newImageError, setNewImageError] = useState("");
  const [uploadingNewImage, setUploadingNewImage] = useState(false);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [movement, setMovement] = useState(null);
  const [activeSectionTitle, setActiveSectionTitle] = useState("");
  const [imageSearch, setImageSearch] = useState("");
  const movementTimer = useRef(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const result = await request("/admin/gallery");
      if (!Array.isArray(result)) throw new Error("The gallery response was invalid.");
      setSections(result);
      setError("");
    } catch (cause) {
      reportError(notify, setError, cause.message);
    } finally {
      setLoading(false);
    }
  }, [notify]);
  useEffect(() => { refresh(); }, [refresh]);
  useEffect(() => () => window.clearTimeout(movementTimer.current), []);

  function updateImage(sectionTitle, imageId, updates) {
    setSections((current) => current.map((section) => section.title === sectionTitle
      ? { ...section, images: section.images.map((image) => image.id === imageId ? { ...image, ...updates } : image) }
      : section));
  }

  function addImage(sectionTitle) {
    setImageSearch("");
    setNewImage({ id: crypto.randomUUID(), src: "", alt: "", section: sectionTitle });
    setNewImageError("");
  }

  function saveNewImage(event) {
    event.preventDefault();
    if (!newImage?.src.trim() || !newImage.alt.trim()) {
      const message = "Add an image URL and descriptive alt text.";
      setNewImageError(message);
      notify(message, "error");
      return;
    }
    const { id, src, alt, section: sectionTitle } = newImage;
    setSections((current) => current.map((section) => section.title === sectionTitle
      ? { ...section, images: [...section.images, { id, src: src.trim(), alt: alt.trim() }] }
      : section));
    setImageSearch("");
    setNewImage(null);
    notify("Image added to the draft. Save the gallery to publish it.");
  }

  async function uploadNewImage(file) {
    const data = new FormData();
    data.append("image", file);
    setUploadingNewImage(true);
    setNewImageError("");
    try {
      const result = await request("/admin/upload", { method: "POST", body: data });
      setNewImage((current) => current ? { ...current, src: result.url } : current);
      notify("Image uploaded. Save the gallery to publish it.");
    } catch (cause) {
      setNewImageError(cause.message);
      notify(cause.message, "error");
    } finally {
      setUploadingNewImage(false);
    }
  }

  function moveImage(sectionTitle, imageId, destination) {
    if (sectionTitle === destination) return;
    setSections((current) => {
      const source = current.find((section) => section.title === sectionTitle);
      const image = source?.images.find((item) => item.id === imageId);
      if (!image) return current;
      return current.map((section) => {
        if (section.title === sectionTitle) return { ...section, images: section.images.filter((item) => item.id !== imageId) };
        if (section.title === destination) return { ...section, images: [...section.images, image] };
        return section;
      });
    });
  }

  function reorderImage(sectionTitle, index, offset) {
    const section = sections.find((item) => item.title === sectionTitle);
    const image = section?.images[index];
    if (!image) return;
    window.clearTimeout(movementTimer.current);
    setMovement({ id: image.id, direction: offset < 0 ? "up" : "down" });
    movementTimer.current = window.setTimeout(() => setMovement(null), 650);
    setSections((current) => current.map((section) => {
      if (section.title !== sectionTitle) return section;
      const nextIndex = index + offset;
      if (nextIndex < 0 || nextIndex >= section.images.length) return section;
      const images = [...section.images];
      [images[index], images[nextIndex]] = [images[nextIndex], images[index]];
      return { ...section, images };
    }));
  }

  function confirmRemoveImage() {
    if (!pendingDelete) return;
    const { sectionTitle, image } = pendingDelete;
    setSections((current) => current.map((section) => section.title === sectionTitle
      ? { ...section, images: section.images.filter((item) => item.id !== image.id) }
      : section));
    setPendingDelete(null);
    notify("Image removed from the draft. Save the gallery to publish the change.");
  }

  async function uploadImage(sectionTitle, imageId, file) {
    const data = new FormData();
    data.append("image", file);
    setUploadingId(imageId);
    setError("");
    try {
      const result = await request("/admin/upload", { method: "POST", body: data });
      updateImage(sectionTitle, imageId, { src: result.url });
      notify("Image uploaded. Save the gallery to publish it.");
    } catch (cause) {
      reportError(notify, setError, cause.message);
    } finally {
      setUploadingId("");
    }
  }

  async function save(event) {
    event.preventDefault();
    if (sections.some((section) => section.images.some((image) => !image.src.trim() || !image.alt.trim()))) {
      reportError(notify, setError, "Every gallery image needs an image URL and descriptive alt text before saving.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await request("/admin/gallery", { method: "PUT", body: JSON.stringify({ gallerySections: sections }) });
      notify("Gallery saved and published.");
      await refresh();
      onChange();
    } catch (cause) {
      reportError(notify, setError, cause.message);
    } finally {
      setBusy(false);
    }
  }

  const imageCount = sections.reduce((total, section) => total + section.images.length, 0);
  const activeSectionIndex = Math.max(sections.findIndex((section) => section.title === activeSectionTitle), 0);
  const activeSection = sections[activeSectionIndex];
  const searchTerm = imageSearch.trim().toLowerCase();
  const filteredImages = activeSection
    ? activeSection.images
      .map((image, index) => ({ image, index }))
      .filter(({ image }) => `${image.alt} ${image.src}`.toLowerCase().includes(searchTerm))
    : [];

  function handleTabKeyDown(event, index) {
    let nextIndex;
    if (event.key === "ArrowRight") nextIndex = (index + 1) % sections.length;
    else if (event.key === "ArrowLeft") nextIndex = (index - 1 + sections.length) % sections.length;
    else if (event.key === "Home") nextIndex = 0;
    else if (event.key === "End") nextIndex = sections.length - 1;
    else return;

    event.preventDefault();
    setActiveSectionTitle(sections[nextIndex].title);
    setImageSearch("");
    document.getElementById(`gallery-tab-${nextIndex}`)?.focus();
  }

  return <div className="border border-line bg-white p-[25px] max-[600px]:p-4">
    <div className="mb-5 flex items-center justify-between gap-4 border-b border-[#eee9df] pb-4 max-[600px]:items-start">
      <div><p className="mb-[7px] font-mono text-[9px] uppercase tracking-[0.16em] text-[#9b875c]">SITE PHOTOGRAPHY</p><h2 className="m-0 font-display text-[25px] font-normal">Gallery images</h2><p className="mt-2 text-xs text-[#77736a]">{imageCount} images · Add, edit, reorder, move, or remove photos.</p></div>
      <button className="min-h-9 cursor-pointer border border-[#ddd9d0] bg-white px-3 text-[10px] font-semibold capitalize text-[#39362f]" type="button" onClick={refresh} disabled={loading}>Refresh</button>
    </div>
    <p className="mb-5 text-[11px] leading-[1.7] text-[#77736a]">Upload JPG, PNG, or WebP images up to 5 MB, or add an image URL. Changes appear on the website after saving.</p>
    {error && <p className="mb-4 text-xs leading-relaxed text-[#a8392b]" role="alert">{error}</p>}
    {loading ? <p className="p-8 text-center text-xs text-[#77736a]">Loading gallery…</p> : <form onSubmit={save} className="grid gap-5">
      {sections.length > 1 && <div className="sticky top-0 z-10 -mx-4 flex gap-2 overflow-x-auto border-b border-[#eee9df] bg-white/95 px-4 py-3 backdrop-blur max-[600px]:-mx-3 max-[600px]:px-3" role="tablist" aria-label="Gallery collections">
        {sections.map((section, index) => <button
          key={section.title}
          id={`gallery-tab-${index}`}
          className={index === activeSectionIndex
            ? "min-h-10 shrink-0 cursor-pointer rounded-sm border border-[#211f1a] bg-[#211f1a] px-4 text-[11px] font-semibold text-white"
            : "min-h-10 shrink-0 cursor-pointer rounded-sm border border-[#d6d0c4] bg-white px-4 text-[11px] font-semibold text-[#514b40] transition-colors hover:bg-[#f5f0e5]"}
          type="button"
          role="tab"
          aria-selected={index === activeSectionIndex}
          aria-controls="gallery-panel"
          aria-label={`${gallerySectionLabel(section.title)}, ${section.images.length} images`}
          tabIndex={index === activeSectionIndex ? 0 : -1}
          onClick={() => { setActiveSectionTitle(section.title); setImageSearch(""); }}
          onKeyDown={(event) => handleTabKeyDown(event, index)}
        >{gallerySectionLabel(section.title)}<span className="ml-1 font-normal text-[#9b875c]" aria-hidden="true">{section.images.length}</span></button>)}
      </div>}
      {activeSection && <section key={activeSection.title} id="gallery-panel" role="tabpanel" aria-labelledby={`gallery-tab-${activeSectionIndex}`} tabIndex={0} className="rounded-sm border border-[#d9cdb6] bg-[#f5f0e5] p-4 max-[600px]:p-3">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-[#e9e4da] pb-3 max-[600px]:items-start">
          <div><h3 className="m-0 font-display text-xl font-normal text-[#39362f]">{gallerySectionLabel(activeSection.title)}</h3><span className="mt-1 block font-mono text-[9px] text-[#8b8170]">{activeSection.images.length} images</span></div>
          <div className="flex min-w-0 items-center gap-2 max-[600px]:w-full">
            <label className="sr-only" htmlFor="gallery-image-search">Search images by alt text or image URL</label>
            <input
              id="gallery-image-search"
              className="h-9 w-[220px] min-w-0 rounded-sm border border-[#d1c4aa] bg-white px-3 text-xs font-normal text-[#514b40] placeholder:text-[#817b70] focus:border-[#ba944b] focus:outline-none focus:ring-2 focus:ring-[#ba944b]/20 max-[600px]:w-0 max-[600px]:flex-1"
              type="search"
              value={imageSearch}
              onChange={(event) => setImageSearch(event.target.value)}
              onKeyDown={(event) => { if (event.key === "Enter") event.preventDefault(); }}
              placeholder="Search images"
            />
            <button className="min-h-9 shrink-0 cursor-pointer border border-[#cdbb92] bg-white px-3 text-[10px] font-semibold capitalize text-[#5b4b2c] transition-colors hover:bg-[#f3eddf]" type="button" onClick={() => addImage(activeSection.title)}>+ Add image</button>
          </div>
        </div>
        <div className="grid gap-3">
          {filteredImages.map(({ image, index }) => {
            const isMoving = movement?.id === image.id;
            const movementClass = isMoving
              ? movement.direction === "up"
                ? "-translate-y-1 scale-[1.01] ring-2 ring-[#ba944b]"
                : "translate-y-1 scale-[1.01] ring-2 ring-[#ba944b]"
              : "";
            return <article key={image.id} className={`grid grid-cols-[150px_minmax(0,1fr)] gap-4 overflow-visible rounded-md border border-[#d1c4aa] border-t-2 border-t-[#c3a265] bg-white p-3 shadow-[0_4px_14px_rgba(57,54,47,0.1)] transition-all duration-300 ease-out hover:shadow-[0_8px_22px_rgba(57,54,47,0.15)] max-[700px]:grid-cols-1 ${movementClass}`}>
              <div className="grid content-start gap-2">
                <div className="relative">
                  {image.src
                    ? <img className="h-[120px] w-full rounded-sm border border-[#d9d0c2] bg-[#eeeae1] object-cover shadow-sm max-[700px]:h-[180px]" src={galleryPreviewSource(image.src)} alt={image.alt} referrerPolicy="no-referrer" />
                    : <div className="grid h-[120px] place-items-center bg-[#eeeae1] text-[10px] text-[#77736a] max-[700px]:h-[180px]">Image preview</div>}
                  {isMoving && <span className="absolute right-2 top-2 rounded-sm bg-[#211f1a]/90 px-2 py-1 font-mono text-[9px] uppercase tracking-[.08em] text-[#f5f2eb]" aria-live="polite">
                    Moved {movement.direction === "up" ? "Up ↑" : "Down ↓"}
                  </span>}
                </div>
                <label className={`${galleryUploadLabelClass} ${uploadingId === image.id ? "cursor-wait opacity-70" : ""}`}>
                  <span className="text-[9px] font-semibold capitalize tracking-[.04em] text-[#635433]">{uploadingId === image.id ? "Uploading image…" : "Upload replacement image"}</span>
                  <GalleryUploadIcon />
                  <input className={galleryFileInputClass} type="file" accept="image/jpeg,image/png,image/webp" disabled={uploadingId === image.id} onChange={(event) => {
                    const file = event.target.files?.[0];
                    if (file) uploadImage(activeSection.title, image.id, file);
                    event.target.value = "";
                  }} />
                </label>
              </div>
              <div className="grid min-w-0 content-start gap-3">
              <label className="grid gap-1.5 text-[10px] font-semibold text-[#514b40]">Image URL
                <input className="w-full text-xs font-normal" type="url" value={image.src} onChange={(event) => updateImage(activeSection.title, image.id, { src: event.target.value })} placeholder="https://example.com/image.jpg" />
              </label>
              <label className="grid gap-1.5 text-[10px] font-semibold text-[#514b40]">Alt text
                <input className="w-full text-xs font-normal" value={image.alt} maxLength="300" onChange={(event) => updateImage(activeSection.title, image.id, { alt: event.target.value })} placeholder="Describe this image" />
              </label>
              <label className="grid gap-1.5 text-[10px] font-semibold text-[#514b40]">Collection
                <div className="relative">
                  <select className={gallerySelectClass} value={activeSection.title} onChange={(event) => moveImage(activeSection.title, image.id, event.target.value)}>{sections.map(({ title }) => <option key={title} value={title}>{gallerySectionLabel(title)}</option>)}</select>
                  <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#9b875c]" aria-hidden="true">⌄</span>
                </div>
              </label>
              <div className="flex flex-wrap items-center gap-3 border-t border-[#eee9df] pt-2">
                <button className="cursor-pointer border-0 bg-transparent p-1 text-[10px] capitalize text-[#53462b] disabled:cursor-not-allowed disabled:opacity-40" type="button" aria-label={`Move ${image.alt || "image"} up`} disabled={index === 0} onClick={() => reorderImage(activeSection.title, index, -1)}>Move up ↑</button>
                <button className="cursor-pointer border-0 bg-transparent p-1 text-[10px] capitalize text-[#53462b] disabled:cursor-not-allowed disabled:opacity-40" type="button" aria-label={`Move ${image.alt || "image"} down`} disabled={index === activeSection.images.length - 1} onClick={() => reorderImage(activeSection.title, index, 1)}>Move down ↓</button>
                <button className="cursor-pointer border-0 bg-transparent p-1 text-[10px] capitalize text-[#a8392b]" type="button" onClick={() => setPendingDelete({ sectionTitle: activeSection.title, image })}>Remove image</button>
              </div>
              </div>
            </article>;
          })}
          {!activeSection.images.length
            ? <p className="m-0 py-5 text-center text-xs text-[#77736a]">No images in this collection. Add one to get started.</p>
            : !filteredImages.length && <p className="m-0 py-5 text-center text-xs text-[#77736a]">No images match “{imageSearch}”.</p>}
        </div>
      </section>}
      <div className="flex items-center gap-3"><button className="min-h-10 cursor-pointer border border-transparent bg-ink px-4 text-[11px] font-semibold capitalize text-white disabled:cursor-wait disabled:opacity-60" disabled={busy || Boolean(uploadingId)}>{busy ? "Saving…" : "Save gallery"}</button>{busy && <span className="text-[10px] text-[#77736a]">Publishing your changes…</span>}</div>
    </form>}
    {newImage && <GalleryModal title="Add Gallery Image" onClose={() => setNewImage(null)}>
      <form className="grid gap-4 p-6 max-[500px]:p-4" onSubmit={saveNewImage}>
        <p className="m-0 text-[11px] leading-[1.7] text-[#77736a]">Add a photo and its details. It will be published when you save the gallery.</p>
        <div className="grid grid-cols-[150px_minmax(0,1fr)] items-start gap-4 max-[600px]:grid-cols-1">
          <div className="grid content-start gap-2">
            <div className="relative">
              {newImage.src
                ? <img className="h-[120px] w-full rounded-sm border border-[#d9d0c2] bg-[#eeeae1] object-cover shadow-sm max-[600px]:h-[180px]" src={galleryPreviewSource(newImage.src)} alt={newImage.alt || "New gallery image preview"} referrerPolicy="no-referrer" />
                : <div className="grid h-[120px] place-items-center rounded-sm border border-[#d9d0c2] bg-[#eeeae1] text-[10px] text-[#77736a] max-[600px]:h-[180px]">Image preview</div>}
            </div>
            <label className={`${galleryUploadLabelClass} ${uploadingNewImage ? "cursor-wait opacity-70" : ""}`}>
              <span className="text-[9px] font-semibold capitalize tracking-[.04em] text-[#635433]">{uploadingNewImage ? "Uploading image…" : "Upload image"}</span>
              <GalleryUploadIcon />
              <input className={galleryFileInputClass} type="file" accept="image/jpeg,image/png,image/webp" disabled={uploadingNewImage} onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) uploadNewImage(file);
                event.target.value = "";
              }} />
            </label>
            <span className="text-center text-[9px] text-[#857a66]">JPG, PNG, or WebP · 5 MB max</span>
          </div>
          <div className="grid min-w-0 content-start gap-3">
            <label className="grid gap-1.5 text-[10px] font-semibold text-[#514b40]">Image URL
              <input data-autofocus className="w-full text-xs font-normal" type="url" required value={newImage.src} onChange={(event) => setNewImage({ ...newImage, src: event.target.value })} placeholder="https://example.com/image.jpg" />
            </label>
            <label className="grid gap-1.5 text-[10px] font-semibold text-[#514b40]">Alt Text
              <input className="w-full text-xs font-normal" required maxLength="300" value={newImage.alt} onChange={(event) => setNewImage({ ...newImage, alt: event.target.value })} placeholder="Describe this image" />
            </label>
            <label className="grid gap-1.5 text-[10px] font-semibold text-[#514b40]">Collection
              <div className="relative">
                <select className={gallerySelectClass} value={newImage.section} onChange={(event) => setNewImage({ ...newImage, section: event.target.value })}>{sections.map(({ title }) => <option key={title} value={title}>{gallerySectionLabel(title)}</option>)}</select>
                <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#9b875c]" aria-hidden="true">⌄</span>
              </div>
            </label>
          </div>
        </div>
        {newImageError && <p className="m-0 text-xs text-[#a8392b]" role="alert">{newImageError}</p>}
        {uploadingNewImage && <p className="m-0 text-xs text-[#77736a]" role="status">Uploading image…</p>}
        <div className="mt-2 flex justify-end gap-2.5 border-t border-[#e1d8c6] pt-4">
          <button className="min-h-10 cursor-pointer border border-[#d5c9b2] bg-white px-4 text-[10px] font-semibold capitalize text-[#514b40] hover:bg-[#eee8da]" type="button" onClick={() => setNewImage(null)} disabled={uploadingNewImage}>Cancel</button>
          <button className="min-h-10 cursor-pointer border border-transparent bg-[#211f1a] px-4 text-[10px] font-semibold capitalize text-white hover:bg-[#4a4030] disabled:cursor-wait disabled:opacity-60" disabled={uploadingNewImage}>{uploadingNewImage ? "Uploading…" : "Add Image"}</button>
        </div>
      </form>
    </GalleryModal>}
    {pendingDelete && <GalleryModal title="Remove Gallery Image?" onClose={() => setPendingDelete(null)}>
      <div className="grid gap-5 p-6 max-[500px]:p-4">
        <div className="flex items-center gap-4">
          {pendingDelete.image.src && <img className="h-20 w-24 shrink-0 rounded-sm border border-[#d9d0c2] bg-[#eeeae1] object-cover" src={galleryPreviewSource(pendingDelete.image.src)} alt="" referrerPolicy="no-referrer" />}
          <p className="m-0 text-xs leading-[1.7] text-[#514b40]">{pendingDelete.image.alt || "This image"} will be removed from {gallerySectionLabel(pendingDelete.sectionTitle)}.</p>
        </div>
        <p className="m-0 text-[11px] leading-[1.7] text-[#77736a]">This removes the image from the draft. Save the gallery to publish the change.</p>
        <div className="flex justify-end gap-2.5 border-t border-[#e1d8c6] pt-4">
          <button className="min-h-10 cursor-pointer border border-[#d5c9b2] bg-white px-4 text-[10px] font-semibold capitalize text-[#514b40] hover:bg-[#eee8da]" type="button" onClick={() => setPendingDelete(null)}>Cancel</button>
          <button className="min-h-10 cursor-pointer border border-transparent bg-[#913d31] px-4 text-[10px] font-semibold capitalize text-white hover:bg-[#742f26]" type="button" onClick={confirmRemoveImage}>Remove Image</button>
        </div>
      </div>
    </GalleryModal>}
  </div>;
}
