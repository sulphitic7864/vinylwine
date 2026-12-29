import { useCallback, useEffect, useState } from "react";
import { request } from "../api.js";
import { AdminModal } from "../components/AdminModal.jsx";
import { reportError } from "../utils/reportError.js";

const statusLabels = {
  reserve: "Reserve Now",
  waitlist: "Join the Waitlist",
  "sold-out": "Sold Out"
};
const labelClass = "grid gap-1.5 text-[11px] font-semibold capitalize text-[#514b40]";
const inputClass = "w-full normal-case rounded-sm border border-[#d1c4aa] bg-[#fcfaf5] px-3 py-2.5 text-xs font-normal text-[#39362f] shadow-sm focus:border-[#ba944b] focus:outline-none focus:ring-2 focus:ring-[#ba944b]/20";
const smallButtonClass = "min-h-8 cursor-pointer rounded-sm border border-[#ddd5c5] bg-white px-2.5 text-[10px] font-semibold text-[#53462b] transition hover:bg-[#f5f1e8] disabled:cursor-not-allowed disabled:opacity-40";

function createTrip() {
  return {
    id: `trip-${crypto.randomUUID()}`,
    title: "New wine trip",
    dateLabel: "Dates to be announced",
    description: "",
    itinerary: [],
    highlights: [],
    included: [],
    price: "",
    photo: "",
    photoAlt: "",
    status: "waitlist",
    buttonText: statusLabels.waitlist,
    buttonLink: "#inquire",
    infoButtonText: "Request Trip Information",
    infoButtonLink: "#inquire",
    visible: false
  };
}

function linesToList(value) {
  return value.split(/\r?\n/).map((item) => item.trim()).filter(Boolean);
}

function copyTrip(trip) {
  return {
    ...trip,
    itinerary: trip.itinerary.map((stop) => ({ ...stop })),
    highlights: [...trip.highlights],
    included: [...trip.included]
  };
}

export default function Trips({ notify, onChange }) {
  const [page, setPage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [uploadingTripId, setUploadingTripId] = useState("");
  const [error, setError] = useState("");
  const [editingTrip, setEditingTrip] = useState(null);
  const [isNewTrip, setIsNewTrip] = useState(false);
  const [pendingRemoveTrip, setPendingRemoveTrip] = useState(null);
  const [confirmPublish, setConfirmPublish] = useState(false);
  const trips = Array.isArray(page?.content?.trips) ? page.content.trips : [];
  const visibleCount = trips.filter((trip) => trip.visible).length;

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const pages = await request("/admin/pages");
      const toursPage = pages.find((item) => item.slug === "wine-tours");
      if (!toursPage || !Array.isArray(toursPage.content?.trips)) {
        throw new Error("Wine tour content is unavailable. Refresh the page or contact an administrator.");
      }
      setPage(toursPage);
      setError("");
    } catch (cause) {
      reportError(notify, setError, cause.message);
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => { refresh(); }, [refresh]);

  function updateTrip(tripId, updates) {
    setPage((current) => ({
      ...current,
      content: {
        ...current.content,
        trips: current.content.trips.map((trip) => trip.id === tripId ? { ...trip, ...updates } : trip)
      }
    }));
  }

  function updateEditingTrip(updates) {
    setEditingTrip((current) => current ? { ...current, ...updates } : current);
  }

  function updateEditingStop(stopIndex, updates) {
    setEditingTrip((current) => current ? {
      ...current,
      itinerary: current.itinerary.map((stop, index) => index === stopIndex ? { ...stop, ...updates } : stop)
    } : current);
  }

  function addTrip() {
    setEditingTrip(createTrip());
    setIsNewTrip(true);
    setError("");
  }

  function editTrip(trip) {
    setEditingTrip(copyTrip(trip));
    setIsNewTrip(false);
    setError("");
  }

  function saveTripDraft(event) {
    event.preventDefault();
    if (!editingTrip) return;
    if (isNewTrip) {
      setPage((current) => ({
        ...current,
        content: { ...current.content, trips: [...current.content.trips, editingTrip] }
      }));
      notify("Trip added as a hidden draft. Publish to make it live.");
    } else {
      updateTrip(editingTrip.id, editingTrip);
      notify("Trip changes saved to the draft. Publish to make them live.");
    }
    setEditingTrip(null);
    setIsNewTrip(false);
  }

  function reorderTrip(index, offset) {
    const destination = index + offset;
    if (destination < 0 || destination >= trips.length) return;
    const orderedTrips = [...trips];
    [orderedTrips[index], orderedTrips[destination]] = [orderedTrips[destination], orderedTrips[index]];
    setPage((current) => ({ ...current, content: { ...current.content, trips: orderedTrips } }));
  }

  function removeTrip(trip) {
    setPendingRemoveTrip(trip);
  }

  function confirmRemoveTrip() {
    if (!pendingRemoveTrip) return;
    setPage((current) => ({
      ...current,
      content: { ...current.content, trips: current.content.trips.filter((item) => item.id !== pendingRemoveTrip.id) }
    }));
    notify("Trip removed from the draft. Publish to make the change live.");
    setPendingRemoveTrip(null);
  }

  async function uploadPhoto(tripId, file) {
    const data = new FormData();
    data.append("image", file);
    setUploadingTripId(tripId);
    setError("");
    try {
      const result = await request("/admin/upload", { method: "POST", body: data });
      updateEditingTrip({ photo: result.url });
      notify("Photo uploaded. Save the trip draft, then publish it.");
    } catch (cause) {
      reportError(notify, setError, cause.message);
    } finally {
      setUploadingTripId("");
    }
  }

  async function publish() {
    if (!page) return;
    setBusy(true);
    setError("");
    try {
      await request("/admin/pages/wine-tours", {
        method: "PUT",
        body: JSON.stringify({
          title: page.title,
          metaDescription: page.metaDescription,
          content: page.content
        })
      });
      notify("Wine tours saved and published.");
      setConfirmPublish(false);
      await refresh();
      onChange();
    } catch (cause) {
      reportError(notify, setError, cause.message);
    } finally {
      setBusy(false);
    }
  }

  return <div className="overflow-hidden rounded-sm border border-[#e3dccd] bg-white shadow-[0_6px_20px_rgba(54,47,35,0.05)]">
    <div className="flex items-center justify-between gap-4 border-b border-[#ebe5d9] bg-[#fbf9f4] px-6 py-5 max-[600px]:items-start max-[600px]:px-4">
      <div>
        <p className="mb-[7px] font-mono text-[9px] uppercase tracking-[0.16em] text-[#9b875c]">WINE TOURS</p>
        <h2 className="m-0 font-display text-[25px] font-normal capitalize text-[#302b22]">Trip manager</h2>
        <p className="mt-1 text-[11px] text-[#77736a]">{visibleCount} visible · {trips.length} total · Edit once to update the page and interest forms.</p>
      </div>
      <div className="flex shrink-0 gap-2">
        <button className={smallButtonClass} type="button" onClick={refresh} disabled={loading || busy}>Refresh</button>
        <button className="min-h-9 cursor-pointer rounded-sm border border-[#25211a] bg-[#25211a] px-3 text-[10px] font-semibold capitalize text-white transition hover:bg-[#4a4030] disabled:cursor-wait disabled:opacity-50" type="button" onClick={addTrip} disabled={!page || trips.length >= 50 || busy}>+ Add trip</button>
      </div>
    </div>
    <div className="border-b border-[#eee9df] px-6 py-4 max-[600px]:px-4">
      <p className="m-0 text-[12px] leading-[1.7] text-[#625d53]">Edit trip details, stops, inclusions, pricing, photos, and buttons below. Reorder trips with the arrows. Hidden trips stay in this editor but disappear from the website and both interest forms. Sold Out trips remain listed and their booking button is disabled.</p>
    </div>
    {error && !editingTrip && !confirmPublish && <p className="mx-6 mt-4 text-xs leading-relaxed text-[#a8392b] max-[600px]:mx-4" role="alert">{error}</p>}
    {loading ? <p className="p-8 text-center text-xs text-[#77736a]">Loading trips…</p> : <div className="grid gap-4 p-5 max-[600px]:p-3">
      {trips.map((trip, index) => <article key={trip.id} className="rounded-sm border border-[#d9cdb6] bg-[#fcfbf8] p-4 max-[600px]:p-3">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="min-w-0">
            <h3 className="m-0 font-display text-[18px] text-[#302b22]">{trip.title || "Untitled trip"}</h3>
            <p className="mb-0 mt-1 text-[11px] text-[#77736a]">{trip.dateLabel}</p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <span className={`inline-block rounded-full px-2 py-1 font-mono text-[9px] uppercase tracking-[.04em] ${trip.visible ? "bg-[#e8f4eb] text-[#356b45]" : "bg-[#f0eee8] text-[#766f62]"}`}>{trip.visible ? "Visible" : "Hidden"}</span>
              <span className="rounded-full bg-[#f0eee8] px-2 py-1 font-mono text-[9px] uppercase tracking-[.04em] text-[#766f62]">{statusLabels[trip.status] || "Status not set"}</span>
            </div>
          </div>
          <div className="flex shrink-0 flex-wrap gap-1.5">
            <button className={smallButtonClass} type="button" aria-label={`Move ${trip.title} up`} disabled={index === 0 || busy} onClick={() => reorderTrip(index, -1)}>↑</button>
            <button className={smallButtonClass} type="button" aria-label={`Move ${trip.title} down`} disabled={index === trips.length - 1 || busy} onClick={() => reorderTrip(index, 1)}>↓</button>
            <button className={smallButtonClass} type="button" onClick={() => editTrip(trip)} disabled={busy}>Edit</button>
            <button className={smallButtonClass} type="button" aria-label={`${trip.visible ? "Hide" : "Show"} ${trip.title}`} disabled={busy} onClick={() => updateTrip(trip.id, { visible: !trip.visible })}>{trip.visible ? "Hide" : "Show"}</button>
            <button className={`${smallButtonClass} text-[#a8392b]`} type="button" disabled={busy} onClick={() => removeTrip(trip)}>Remove</button>
          </div>
        </div>
      </article>)}
      {!trips.length && <div className="grid justify-items-center gap-2 border border-dashed border-[#d9cdb6] px-5 py-12 text-center">
        <p className="m-0 text-[12px] font-medium text-[#514b40]">No trips have been added.</p>
        <p className="m-0 max-w-[360px] text-[11px] leading-relaxed text-[#77736a]">Add a trip to publish its details and make it available in the Wine Tours and Wine Club interest forms.</p>
      </div>}
      <div className="flex flex-wrap items-center gap-3 border-t border-[#ebe5d9] pt-4">
        <button className="min-h-10 cursor-pointer rounded-sm border border-transparent bg-ink px-4 text-[11px] font-semibold capitalize text-white disabled:cursor-wait disabled:opacity-60" type="button" onClick={() => { setError(""); setConfirmPublish(true); }} disabled={busy || loading || Boolean(uploadingTripId)}>Publish Changes</button>
        <span className="text-[10px] leading-relaxed text-[#77736a]">Draft changes appear on the website after publishing.</span>
      </div>
    </div>}
    {editingTrip && <AdminModal
      title={isNewTrip ? "Add Wine Trip" : "Edit Wine Trip"}
      onClose={() => {
        if (!uploadingTripId) {
          setEditingTrip(null);
          setIsNewTrip(false);
          setError("");
        }
      }}
      closeOnBackdrop={false}
      wide
      footer={<div className="flex justify-end gap-2.5">
        <button className="min-h-10 cursor-pointer rounded-sm border border-[#d5c9b2] bg-white px-4 text-[10px] font-semibold uppercase tracking-[0.06em] text-[#514b40] transition hover:bg-[#eee8da] disabled:cursor-wait disabled:opacity-60" type="button" onClick={() => { setEditingTrip(null); setIsNewTrip(false); setError(""); }} disabled={Boolean(uploadingTripId)}>Cancel</button>
        <button className="min-h-10 cursor-pointer rounded-sm border border-transparent bg-[#211f1a] px-4 text-[10px] font-semibold uppercase tracking-[0.06em] text-white transition hover:bg-[#4a4030] disabled:cursor-wait disabled:opacity-60" type="submit" form="wine-trip-editor-form" disabled={Boolean(uploadingTripId)}>{isNewTrip ? "Add to Draft" : "Save to Draft"}</button>
      </div>}
    >
      <form className="grid gap-4 p-6 max-[700px]:p-4" id="wine-trip-editor-form" onSubmit={saveTripDraft}>
        <p className="m-0 text-[11px] leading-[1.7] text-[#77736a]">Edit the trip details, image, itinerary, inclusions, and booking actions. Save to draft here, then publish to update the website and interest forms.</p>
        <div className="grid grid-cols-2 gap-3 max-[700px]:grid-cols-1">
          <label className={labelClass}>Trip title
            <input data-autofocus className={inputClass} value={editingTrip.title} maxLength="200" required onChange={(event) => updateEditingTrip({ title: event.target.value })} />
          </label>
          <label className={labelClass}>Dates and trip summary
            <input className={inputClass} value={editingTrip.dateLabel} maxLength="200" required onChange={(event) => updateEditingTrip({ dateLabel: event.target.value })} placeholder="Dates, nights, regions" />
          </label>
          <label className={labelClass}>Price / package price
            <input className={inputClass} value={editingTrip.price} maxLength="120" onChange={(event) => updateEditingTrip({ price: event.target.value })} placeholder="Leave blank until confirmed" />
          </label>
        </div>
        <label className={labelClass}>Description
          <textarea className={inputClass} value={editingTrip.description} maxLength="4000" rows="5" onChange={(event) => updateEditingTrip({ description: event.target.value })} />
        </label>
        <section className="grid gap-3">
          <div className="flex items-center justify-between gap-3">
            <h3 className="m-0 text-[12px] font-semibold text-[#39362f]">Itinerary Stops</h3>
            <button className={smallButtonClass} type="button" onClick={() => updateEditingTrip({ itinerary: [...editingTrip.itinerary, { stop: "", dates: "", nights: "" }] })} disabled={editingTrip.itinerary.length >= 30}>+ Add Stop</button>
          </div>
          {editingTrip.itinerary.map((stop, stopIndex) => <div key={`${editingTrip.id}-stop-${stopIndex}`} className="grid grid-cols-[1fr_1.2fr_90px_auto] items-end gap-2 rounded-sm border border-[#eee9df] bg-white p-3 max-[800px]:grid-cols-1">
            <label className={labelClass}>Stop
              <input className={inputClass} value={stop.stop} maxLength="120" required onChange={(event) => updateEditingStop(stopIndex, { stop: event.target.value })} />
            </label>
            <label className={labelClass}>Dates
              <input className={inputClass} value={stop.dates} maxLength="160" required onChange={(event) => updateEditingStop(stopIndex, { dates: event.target.value })} />
            </label>
            <label className={labelClass}>Nights
              <input className={inputClass} type="number" min="0" max="99" value={stop.nights} required onChange={(event) => updateEditingStop(stopIndex, { nights: event.target.value })} />
            </label>
            <button className={`${smallButtonClass} text-[#a8392b]`} type="button" onClick={() => updateEditingTrip({ itinerary: editingTrip.itinerary.filter((_, itemIndex) => itemIndex !== stopIndex) })}>Remove</button>
          </div>)}
        </section>
        <label className={labelClass}>Trip Highlights (One per line)
          <textarea className={inputClass} value={editingTrip.highlights.join("\n")} rows="3" onChange={(event) => updateEditingTrip({ highlights: linesToList(event.target.value) })} />
        </label>
        <label className={labelClass}>What’s Included (One item per line)
          <textarea className={inputClass} value={editingTrip.included.join("\n")} rows="4" onChange={(event) => updateEditingTrip({ included: linesToList(event.target.value) })} />
        </label>
        <section className="grid grid-cols-[minmax(0,1fr)_180px] items-start gap-3 max-[700px]:grid-cols-1">
          <div className="grid gap-3">
            <label className={labelClass}>Photo URL
              <input className={inputClass} type="url" value={editingTrip.photo} maxLength="2048" onChange={(event) => updateEditingTrip({ photo: event.target.value })} placeholder="Upload a photo or paste an HTTPS URL" />
            </label>
            <label className={labelClass}>Photo Alt Text
              <input className={inputClass} value={editingTrip.photoAlt} maxLength="300" onChange={(event) => updateEditingTrip({ photoAlt: event.target.value })} placeholder="Describe the photo" />
            </label>
            <label className="grid gap-1.5 text-[10px] font-semibold capitalize text-[#514b40]">Upload JPG, PNG, or WebP (5 MB max)
              <input className="w-full cursor-pointer normal-case text-[10px] text-[#514b40] file:cursor-pointer file:rounded-sm file:border-0 file:bg-[#e8dfcb] file:px-2 file:py-1 file:text-[10px] file:font-semibold" type="file" accept="image/jpeg,image/png,image/webp" disabled={uploadingTripId === editingTrip.id} onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) uploadPhoto(editingTrip.id, file);
                event.target.value = "";
              }} />
            </label>
          </div>
          <div className="grid gap-2">
            {editingTrip.photo
              ? <img className="h-[120px] w-full rounded-sm border border-[#d9d0c2] bg-[#eeeae1] object-cover" src={editingTrip.photo} alt={editingTrip.photoAlt || "Trip photo preview"} />
              : <div className="grid h-[120px] place-items-center rounded-sm border border-dashed border-[#d9d0c2] bg-[#f7f5ef] text-[10px] text-[#77736a]">Photo Preview</div>}
            {uploadingTripId === editingTrip.id && <span className="text-[10px] text-[#77736a]" role="status">Uploading photo…</span>}
          </div>
        </section>
        <section className="grid gap-3 border-t border-[#e9e4da] pt-4">
          <h3 className="m-0 text-[12px] font-semibold text-[#39362f]">Availability and Trip Button</h3>
          <div className="grid grid-cols-2 gap-3 max-[700px]:grid-cols-1">
            <label className={labelClass}>Availability
              <select className={inputClass} value={editingTrip.status} onChange={(event) => updateEditingTrip({ status: event.target.value, buttonText: statusLabels[event.target.value] })}>
                {Object.entries(statusLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
            </label>
            <label className={labelClass}>Button Text
              <input className={inputClass} value={editingTrip.buttonText} maxLength="100" required onChange={(event) => updateEditingTrip({ buttonText: event.target.value })} />
            </label>
            <label className={`${labelClass} col-span-2 max-[700px]:col-span-1`}>Button Link
              <input className={inputClass} value={editingTrip.buttonLink} maxLength="1000" required onChange={(event) => updateEditingTrip({ buttonLink: event.target.value })} placeholder="#inquire or https://..." />
            </label>
          </div>
          <h3 className="mb-0 mt-2 text-[12px] font-semibold text-[#39362f]">Trip Information Button</h3>
          <div className="grid grid-cols-2 gap-3 max-[700px]:grid-cols-1">
            <label className={labelClass}>Button Text
              <input className={inputClass} value={editingTrip.infoButtonText} maxLength="100" required onChange={(event) => updateEditingTrip({ infoButtonText: event.target.value })} />
            </label>
            <label className={labelClass}>Button Link
              <input className={inputClass} value={editingTrip.infoButtonLink} maxLength="1000" required onChange={(event) => updateEditingTrip({ infoButtonLink: event.target.value })} placeholder="#inquire or https://..." />
            </label>
          </div>
        </section>
        {error && <p className="m-0 text-xs leading-relaxed text-[#a8392b]" role="alert">{error}</p>}
      </form>
    </AdminModal>}
    {pendingRemoveTrip && <AdminModal title="Remove Wine Trip?" onClose={() => setPendingRemoveTrip(null)}>
      <div className="grid gap-5 p-6 max-[500px]:p-4">
        <p className="m-0 text-xs leading-[1.7] text-[#514b40]">Remove <strong>{pendingRemoveTrip.title}</strong> from the trip draft?</p>
        <p className="m-0 text-[11px] leading-[1.7] text-[#77736a]">The change will not appear on the website or inquiry forms until you publish it.</p>
        <div className="flex justify-end gap-2.5 border-t border-[#e1d8c6] pt-4">
          <button className="min-h-10 cursor-pointer rounded-sm border border-[#d5c9b2] bg-white px-4 text-[10px] font-semibold uppercase tracking-[0.06em] text-[#514b40] transition hover:bg-[#eee8da]" type="button" onClick={() => setPendingRemoveTrip(null)}>Cancel</button>
          <button className="min-h-10 cursor-pointer rounded-sm border border-transparent bg-[#913d31] px-4 text-[10px] font-semibold uppercase tracking-[0.06em] text-white transition hover:bg-[#742f26]" type="button" onClick={confirmRemoveTrip}>Remove Trip</button>
        </div>
      </div>
    </AdminModal>}
    {confirmPublish && <AdminModal title="Publish Wine Tour Changes?" onClose={() => { if (!busy) setConfirmPublish(false); }} footer={
      <div className="flex justify-end gap-2.5">
        <button className="min-h-10 cursor-pointer rounded-sm border border-[#d5c9b2] bg-white px-4 text-[10px] font-semibold uppercase tracking-[0.06em] text-[#514b40] transition hover:bg-[#eee8da] disabled:cursor-wait disabled:opacity-60" type="button" onClick={() => setConfirmPublish(false)} disabled={busy}>Cancel</button>
        <button className="min-h-10 cursor-pointer rounded-sm border border-transparent bg-[#211f1a] px-4 text-[10px] font-semibold uppercase tracking-[0.06em] text-white transition hover:bg-[#4a4030] disabled:cursor-wait disabled:opacity-60" type="button" onClick={publish} disabled={busy}>{busy ? "Publishing…" : "Publish Changes"}</button>
      </div>
    }>
      <div className="grid gap-4 p-6 max-[500px]:p-4">
        <p className="m-0 text-xs leading-[1.7] text-[#514b40]">Publish these trip changes now?</p>
        <p className="m-0 text-[11px] leading-[1.7] text-[#77736a]">This will update the Wine Tours page and the trip options on both inquiry forms.</p>
        {error && <p className="m-0 text-xs leading-relaxed text-[#a8392b]" role="alert">{error}</p>}
      </div>
    </AdminModal>}
  </div>;
}
