import { useCallback, useEffect, useMemo, useState } from "react";
import { request } from "../api.js";
import { reportError } from "../utils/reportError.js";

export default function Pages({ notify, onChange }) {
  const [pages, setPages] = useState([]);
  const [selected, setSelected] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const refresh = useCallback(async () => {
    try {
      const rows = await request("/admin/pages");
      setPages(rows);
      if (selected) setSelected(rows.find((page) => page.slug === selected.slug) || selected);
    } catch (cause) { reportError(notify, setError, cause.message); }
  }, [selected, notify]);
  useEffect(() => { refresh(); }, []);
  const content = selected?.content || {};
  function updateContent(key, value) { setSelected((current) => ({ ...current, content: { ...current.content, [key]: value } })); }
  async function save(event) {
    event.preventDefault();
    if (!selected) return;
    setBusy(true);
    setError("");
    try {
      await request(`/admin/pages/${encodeURIComponent(selected.slug)}`, {
        method: "PUT",
        body: JSON.stringify({ title: selected.title, metaDescription: selected.metaDescription, content: selected.content })
      });
      notify("Page changes saved.");
      await refresh();
      onChange();
    } catch (cause) { reportError(notify, setError, cause.message); }
    finally { setBusy(false); }
  }
  async function uploadImage(file) {
    const data = new FormData();
    data.append("image", file);
    try {
      const result = await request("/admin/upload", { method: "POST", body: data });
      const imageKey = Object.prototype.hasOwnProperty.call(content, "heroImage") ? "heroImage" : "image";
      updateContent(imageKey, result.url);
      notify("Image uploaded. Save the page to publish it.");
    } catch (cause) { reportError(notify, setError, cause.message); }
  }
  async function deletePage() {
    if (!selected || ["home", "wine-tours"].includes(selected.slug) || !window.confirm(`Delete “${selected.title}”? This cannot be undone.`)) return;
    try {
      await request(`/admin/pages/${encodeURIComponent(selected.slug)}`, { method: "DELETE" });
      setSelected(null);
      notify("Page deleted.");
      await refresh();
      onChange();
    } catch (cause) { reportError(notify, setError, cause.message); }
  }
  const imageField = useMemo(() => Object.keys(content).find((key) => /image/i.test(key)), [content]);

  return <div className="grid grid-cols-[minmax(210px,0.7fr)_minmax(0,1.7fr)] items-start gap-[18px] max-[900px]:grid-cols-1">
    <div className="border border-[#ded8cc] bg-[#fbfaf7] px-3 py-[19px] max-[900px]:flex max-[900px]:flex-wrap max-[900px]:gap-[5px] max-[600px]:p-4"><div className="mb-5 flex items-center justify-between gap-[15px] border-b border-[#e9e4da] pb-4 max-[900px]:w-full max-[900px]:px-[7px]"><div><p className="mb-[7px] font-mono text-[9px] uppercase tracking-[0.16em] text-[#9b875c]">SITE CONTENT</p><h2 className="m-0 font-display text-[25px] font-normal">All pages</h2></div><span className="font-mono text-[9px] text-[#8b8170]">{pages.length} total</span></div>
      {pages.map((page) => <button key={page.slug} aria-pressed={selected?.slug === page.slug} className={selected?.slug === page.slug ? "my-1 grid w-full cursor-pointer gap-[5px] border-0 border-l-[3px] border-l-[#ba944b] bg-[#f2ead8] p-3 text-left transition-colors max-[900px]:w-auto max-[900px]:min-w-[135px]" : "my-1 grid w-full cursor-pointer gap-[5px] border-0 border-l-[3px] border-l-transparent bg-transparent p-3 text-left transition-colors hover:border-l-[#ba944b] hover:bg-[#f5f2eb] max-[900px]:w-auto max-[900px]:min-w-[135px]"} onClick={() => { setSelected(page); setError(""); }}><span className="text-[11px] font-semibold">{page.title}</span><small className="font-mono text-[9px] text-[#888277]">/{page.slug === "home" ? "" : `${page.slug}/`}</small></button>)}
      <button className="mx-[6px] my-3 min-h-10 w-[calc(100%_-_12px)] cursor-pointer rounded-sm border border-[#cdbb92] bg-[#fffdf8] px-4 text-[11px] font-semibold text-[#5b4b2c] transition-colors hover:bg-[#f3eddf] max-[900px]:w-auto" onClick={() => { setSelected({ slug: "", title: "", metaDescription: "", content: { headline: "", intro: "" } }); setError(""); }}>+ Add a page</button>
    </div>
    <div className="flex min-w-0 min-h-[560px] flex-col border border-[#ded8cc] bg-white p-[25px] max-[900px]:min-h-[420px] max-[600px]:min-h-[340px] max-[600px]:p-4"><div className="mb-5 flex items-center justify-between gap-[15px] border-b border-[#eee9df] pb-4"><div><p className="mb-[7px] font-mono text-[9px] uppercase tracking-[0.16em] text-[#9b875c]">PAGE EDITOR</p><h2 className="m-0 font-display text-[25px] font-normal">{selected ? selected.title || "New page" : "Choose a page"}</h2></div></div>
      {!selected ? <div className="grid flex-1 content-center justify-items-center gap-3 px-5 py-10 text-center">
        <span className="grid h-12 w-12 place-items-center border border-[#e7dfce] bg-[#f8f5ed] font-mono text-lg text-[#9b875c]" aria-hidden="true">▤</span>
        <p className="m-0 max-w-[300px] text-[12px] leading-[1.8] text-[#77736a]">Select a page from the list to edit its website content, or add a page to get started.</p>
      </div> : <form onSubmit={save} className="grid gap-0">
        {selected.slug === "" && <label className="my-[15px] grid gap-2 text-[11px] font-semibold">URL slug<input value={selected.slug} onChange={(event) => setSelected({ ...selected, slug: event.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-") })} placeholder="our-story" required pattern="[a-z0-9-]+" /></label>}
        <label className="my-[15px] grid gap-2 text-[11px] font-semibold">Page title<input value={selected.title} onChange={(event) => setSelected({ ...selected, title: event.target.value })} maxLength="200" required /></label>
        <label className="my-[15px] grid gap-2 text-[11px] font-semibold">Search description<textarea value={selected.metaDescription || ""} onChange={(event) => setSelected({ ...selected, metaDescription: event.target.value })} maxLength="320" rows="2" /></label>
        {Object.entries(content).filter(([key]) => selected.slug !== "wine-tours" || key !== "trips").map(([key, value]) => <label className="my-[15px] grid gap-2 text-[11px] font-semibold" key={key}>{key === "navigation" || key === "footerNavigation" ? `${key === "navigation" ? "Main menu" : "Footer menu"} links (one per line: Label|/path)` : key.replace(/([A-Z])/g, " $1").replace(/^./, (letter) => letter.toUpperCase())}
          {/intro|text|heading|headline|description|navigation/i.test(key) ? <textarea value={typeof value === "string" ? value : JSON.stringify(value)} onChange={(event) => updateContent(key, event.target.value)} rows={key.toLowerCase().includes("text") || key.toLowerCase().includes("intro") || key.toLowerCase().includes("navigation") ? 4 : 2} /> : <input type={key === "contactEmail" ? "email" : key === "contactPhone" ? "tel" : undefined} value={typeof value === "string" ? value : JSON.stringify(value)} onChange={(event) => updateContent(key, event.target.value)} />}
        </label>)}
        {imageField && <label className="my-[15px] grid gap-2 border border-dashed border-[#c9c4b8] bg-[#faf9f6] p-[14px] text-[10px] font-semibold text-[#797367]">Replace page image (JPG, PNG, WebP · 5 MB max)<input className="border-0 bg-transparent py-[5px]" type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => event.target.files?.[0] && uploadImage(event.target.files[0])} /></label>}
        {error && <p className="text-xs leading-relaxed text-[#a8392b]" role="alert">{error}</p>}
        <div className="mt-5 flex items-center gap-2.5"><button className="min-h-10 cursor-pointer rounded-sm border border-transparent bg-ink px-4 text-[11px] font-semibold text-white disabled:cursor-wait disabled:opacity-60" disabled={busy}>{busy ? "Saving…" : "Save page"}</button>{selected.slug && !["home", "wine-tours"].includes(selected.slug) && <button className="min-h-10 cursor-pointer rounded-sm border border-[#efd0c9] bg-white px-4 text-[11px] font-semibold text-[#9b3b2a]" type="button" onClick={deletePage}>Delete page</button>}</div>
      </form>}
    </div>
  </div>;
}
