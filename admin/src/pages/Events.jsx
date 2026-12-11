import { useCallback, useEffect, useMemo, useState } from "react";
import { request } from "../api.js";
import { GalleryModal } from "../components/GalleryModal.jsx";
import { RecordsPagination, RecordsTableIcon, RecordsToolbar, downloadCsv } from "../components/RecordsTable.jsx";
import { reportError } from "../utils/reportError.js";

const emptyEvent = { slug: "", title: "", startAt: "", endAt: "", category: "Selector Series", description: "", bookingUrl: "", published: true };

export default function Events({ notify, onChange }) {
  const [events, setEvents] = useState([]);
  const [editing, setEditing] = useState(null);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [sort, setSort] = useState(null);
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState({ category: "all", status: "all" });
  const [density, setDensity] = useState("standard");
  const [visibleColumns, setVisibleColumns] = useState({ title: true, startAt: true, category: true, published: true });
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [page, setPage] = useState(0);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const columns = [
    { heading: "Event", key: "title" },
    { heading: "Date", key: "startAt" },
    { heading: "Category", key: "category" },
    { heading: "Status", key: "published" }
  ];
  const refresh = useCallback(async () => {
    try { setEvents(await request("/admin/events")); } catch (cause) { reportError(notify, setError, cause.message); }
  }, [notify]);
  useEffect(() => { refresh(); }, [refresh]);
  function venueDateInput(value) {
    if (!value) return "";
    const parts = Object.fromEntries(new Intl.DateTimeFormat("en-US", {
      timeZone: "America/Los_Angeles",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23"
    }).formatToParts(new Date(value)).map((part) => [part.type, part.value]));
    return `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}`;
  }
  function editEvent(event) {
    setEditing(event ? { ...event, startAt: venueDateInput(event.startAt), endAt: venueDateInput(event.endAt) } : { ...emptyEvent });
    setError("");
  }
  function toggleSort(key) {
    setSort((current) => current?.key === key
      ? { key, direction: current.direction === "asc" ? "desc" : "asc" }
      : { key, direction: "asc" });
  }
  const sortedEvents = useMemo(() => {
    if (!sort) return events;
    const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: "base" });
    return [...events].sort((left, right) => {
      const leftValue = left[sort.key];
      const rightValue = right[sort.key];
      const comparison = sort.key === "startAt"
        ? new Date(leftValue).getTime() - new Date(rightValue).getTime()
        : typeof leftValue === "boolean"
          ? Number(leftValue) - Number(rightValue)
          : collator.compare(String(leftValue ?? ""), String(rightValue ?? ""));
      return sort.direction === "asc" ? comparison : -comparison;
    });
  }, [events, sort]);
  const categories = useMemo(() => [...new Set(events.map((event) => event.category).filter(Boolean))]
    .sort(new Intl.Collator(undefined, { sensitivity: "base" }).compare), [events]);
  const filteredEvents = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    return sortedEvents.filter((event) => {
      const matchesCategory = filters.category === "all" || event.category === filters.category;
      const matchesStatus = filters.status === "all" || (filters.status === "published" ? event.published : !event.published);
      const searchable = [event.title, event.slug, event.category, event.published ? "published" : "draft", new Date(event.startAt).toLocaleDateString()]
        .join(" ").toLocaleLowerCase();
      return matchesCategory && matchesStatus && (!query || searchable.includes(query));
    });
  }, [sortedEvents, search, filters]);
  const pageCount = Math.max(1, Math.ceil(filteredEvents.length / rowsPerPage));
  const currentPage = Math.min(page, pageCount - 1);
  const visibleEvents = filteredEvents.slice(currentPage * rowsPerPage, (currentPage + 1) * rowsPerPage);
  const visibleDataColumns = columns.filter(({ key }) => visibleColumns[key]);
  const activeFilterCount = Number(filters.category !== "all") + Number(filters.status !== "all");
  const rowPadding = density === "compact" ? "py-2.5" : density === "comfortable" ? "py-5" : "py-4";

  function updateFilters(nextFilters) {
    setFilters(nextFilters);
    setPage(0);
  }
  function exportEvents() {
    if (!visibleDataColumns.length) return;
    try {
      const getValue = (event, key) => {
        if (key === "startAt") return new Date(event.startAt).toLocaleDateString();
        if (key === "published") return event.published ? "Published" : "Draft";
        return event[key];
      };
      downloadCsv(`events-${new Date().toISOString().slice(0, 10)}.csv`, visibleDataColumns, filteredEvents, getValue);
      setError("");
      notify("Events exported.");
    } catch (cause) {
      reportError(notify, setError, `Could not export events: ${cause.message}`);
    }
  }
  async function save(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await request(`/admin/events${editing.id ? `/${editing.id}` : ""}`, {
        method: "PUT",
        body: JSON.stringify(editing)
      });
      setEditing(null);
      notify("Event saved.");
      await refresh();
      onChange();
    } catch (cause) { reportError(notify, setError, cause.message); }
    finally { setBusy(false); }
  }
  async function remove() {
    if (!pendingDelete) return;
    setBusy(true);
    setError("");
    try {
      await request(`/admin/events/${pendingDelete.id}`, { method: "DELETE" });
      setPendingDelete(null);
      notify("Event deleted.");
      await refresh();
      onChange();
    } catch (cause) { reportError(notify, setError, cause.message); }
    finally { setBusy(false); }
  }
  return <div className="overflow-hidden rounded-sm border border-[#e3dccd] bg-white shadow-[0_6px_20px_rgba(54,47,35,0.05)]">
    <div className="flex items-center justify-between gap-4 border-b border-[#ebe5d9] bg-[#fbf9f4] px-6 py-5 max-[600px]:px-4">
      <div>
        <p className="mb-[7px] font-mono text-[9px] uppercase tracking-[0.16em] text-[#9b875c]">WHAT'S ON</p>
        <h2 className="m-0 font-display text-[25px] font-normal text-[#302b22]">Events</h2>
        <p className="mt-1 text-[11px] text-[#77736a]">{events.length} {events.length === 1 ? "event" : "events"} · Select a column heading to sort.</p>
      </div>
      <button className="min-h-10 shrink-0 cursor-pointer rounded-sm border border-[#25211a] bg-[#25211a] px-4 text-[10px] font-semibold uppercase tracking-[0.08em] text-white transition hover:border-[#ba944b] hover:bg-[#ba944b] hover:text-[#201c15] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ba944b] disabled:cursor-wait disabled:opacity-60" onClick={() => editEvent(null)} disabled={busy}>+ Add event</button>
    </div>
    {error && !editing && !pendingDelete && <p className="mx-6 mt-4 text-xs leading-relaxed text-[#a8392b] max-[600px]:mx-4" role="alert">{error}</p>}
    <RecordsToolbar
      columns={columns}
      visibleColumns={visibleColumns}
      onColumnToggle={(key, checked) => setVisibleColumns((current) => ({ ...current, [key]: checked }))}
      onShowAllColumns={() => setVisibleColumns(Object.fromEntries(columns.map(({ key }) => [key, true])))}
      filterCount={activeFilterCount}
      filterControls={<>
        <label className="grid gap-1.5 text-[10px] font-semibold text-[#514b40]">Category
          <select className="w-full cursor-pointer text-xs font-normal" value={filters.category} onChange={(event) => updateFilters({ ...filters, category: event.target.value })}>
            <option value="all">All categories</option>
            {categories.map((category) => <option value={category} key={category}>{category}</option>)}
          </select>
        </label>
        <label className="grid gap-1.5 text-[10px] font-semibold text-[#514b40]">Status
          <select className="w-full cursor-pointer text-xs font-normal" value={filters.status} onChange={(event) => updateFilters({ ...filters, status: event.target.value })}>
            <option value="all">All statuses</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
          </select>
        </label>
      </>}
      onClearFilters={() => updateFilters({ category: "all", status: "all" })}
      density={density}
      onDensityChange={setDensity}
      search={search}
      onSearchChange={(value) => { setSearch(value); setPage(0); }}
      onExport={exportEvents}
      canExport={visibleDataColumns.length > 0}
      fixedColumnsLabel="Actions are always shown."
    />
    <div className="overflow-x-auto">
      <table className="w-full min-w-[700px] border-collapse text-[11px]">
        <thead>
          <tr>
            {columns.filter(({ key }) => visibleColumns[key]).map(({ heading, key }) => <th
              className="border-b border-[#e8e2d5] bg-[#f8f7f4] px-3 py-3 text-left font-mono text-[9px] uppercase tracking-[0.08em] text-[#797469]"
              key={key}
              aria-sort={sort?.key === key ? sort.direction === "asc" ? "ascending" : "descending" : "none"}
            >
              <button className="inline-flex cursor-pointer items-center gap-2 border-0 bg-transparent p-1 text-left font-mono text-[9px] uppercase tracking-[0.08em] text-[#797469] transition-colors hover:text-[#9b7638] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ba944b]" type="button" onClick={() => toggleSort(key)}>
                {heading}
                <span className={`text-[11px] ${sort?.key === key ? "text-[#9b7638]" : "text-[#b8b0a1]"}`} aria-hidden="true">
                  {sort?.key === key ? sort.direction === "asc" ? "↑" : "↓" : "↕"}
                </span>
              </button>
            </th>)}
            <th className="border-b border-[#e8e2d5] bg-[#f8f7f4] px-3 py-3 text-left font-mono text-[9px] uppercase tracking-[0.08em] text-[#797469]" scope="col">Actions</th>
          </tr>
        </thead>
        <tbody>
          {visibleEvents.map((event) => <tr className="transition-colors hover:bg-[#fcfaf6]" key={event.id}>
            {visibleColumns.title && <td className={`min-w-[200px] border-b border-[#eeece6] px-3 ${rowPadding}`}>
              <strong className="block text-[11px] font-semibold text-[#39362f]">{event.title}</strong>
              <small className="mt-[5px] block font-mono text-[9px] text-[#8d8679]">/{event.slug}/</small>
            </td>}
            {visibleColumns.startAt && <td className={`min-w-[115px] border-b border-[#eeece6] px-3 text-[#514b40] ${rowPadding}`}>{new Date(event.startAt).toLocaleDateString()}</td>}
            {visibleColumns.category && <td className={`min-w-[130px] border-b border-[#eeece6] px-3 text-[#514b40] ${rowPadding}`}>{event.category}</td>}
            {visibleColumns.published && <td className={`min-w-[110px] border-b border-[#eeece6] px-3 ${rowPadding}`}>
              <span className={event.published ? "w-fit rounded-full bg-[#e8f4eb] px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.04em] text-[#356b45]" : "w-fit rounded-full bg-[#f0eee8] px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.04em] text-[#766f62]"}>{event.published ? "Published" : "Draft"}</span>
            </td>}
            <td className="min-w-[115px] border-b border-[#eeece6] px-3 py-4">
              <div className="flex items-center gap-1 whitespace-nowrap">
                <button className="cursor-pointer rounded-sm border border-transparent px-2 py-1.5 text-[10px] font-semibold text-[#53462b] transition hover:border-[#e6dece] hover:bg-[#f5f1e8] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#ba944b] disabled:cursor-wait disabled:opacity-50" onClick={() => editEvent(event)} disabled={busy}>Edit</button>
                <button className="cursor-pointer rounded-sm border border-transparent px-2 py-1.5 text-[10px] font-semibold text-[#a8392b] transition hover:border-[#efd0c9] hover:bg-[#fbf1ef] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#ba944b] disabled:cursor-wait disabled:opacity-50" onClick={() => { setPendingDelete(event); setError(""); }} disabled={busy}>Delete</button>
              </div>
            </td>
          </tr>)}
        </tbody>
      </table>
      {!filteredEvents.length && !error && <div className="grid justify-items-center gap-2 px-5 py-12 text-center">
        <span className="grid h-11 w-11 place-items-center rounded-full border border-[#e7dfce] bg-[#f8f5ed] font-mono text-lg text-[#9b875c]" aria-hidden="true">{events.length ? <RecordsTableIcon name="search" /> : "◷"}</span>
        <p className="m-0 text-[12px] font-medium text-[#514b40]">{events.length ? "No matching events." : "No events yet."}</p>
        <p className="m-0 max-w-[280px] text-[11px] leading-relaxed text-[#77736a]">{events.length ? "Try a different search term or adjust your filters." : "Add an event to start building your venue calendar."}</p>
      </div>}
    </div>
    <RecordsPagination total={filteredEvents.length} rowsPerPage={rowsPerPage} page={currentPage} onRowsPerPageChange={(value) => { setRowsPerPage(value); setPage(0); }} onPageChange={setPage} />
    {editing && <GalleryModal title={editing.id ? "Edit Event" : "Add Event"} onClose={() => !busy && setEditing(null)}>
      <form className="grid gap-4 p-6 max-[500px]:p-4" onSubmit={save}>
        <p className="m-0 text-[11px] leading-[1.7] text-[#77736a]">Manage the event details, schedule, and visibility on your website.</p>
        <div className="grid grid-cols-2 gap-3 max-[600px]:grid-cols-1">
          <label className="grid gap-1.5 text-[10px] font-semibold text-[#514b40]">Title
            <input data-autofocus className="w-full text-xs font-normal" required maxLength="200" value={editing.title} onChange={(event) => setEditing({ ...editing, title: event.target.value })} />
          </label>
          <label className="grid gap-1.5 text-[10px] font-semibold text-[#514b40]">URL slug
            <input className="w-full text-xs font-normal" required pattern="[a-z0-9-]+" value={editing.slug} onChange={(event) => setEditing({ ...editing, slug: event.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-") })} />
          </label>
          <label className="grid gap-1.5 text-[10px] font-semibold text-[#514b40]">Starts
            <input className="w-full text-xs font-normal" required type="datetime-local" value={editing.startAt} onChange={(event) => setEditing({ ...editing, startAt: event.target.value })} />
          </label>
          <label className="grid gap-1.5 text-[10px] font-semibold text-[#514b40]">Ends (optional)
            <input className="w-full text-xs font-normal" type="datetime-local" value={editing.endAt} onChange={(event) => setEditing({ ...editing, endAt: event.target.value })} />
          </label>
        </div>
        <label className="grid gap-1.5 text-[10px] font-semibold text-[#514b40]">Category
          <input className="w-full text-xs font-normal" required value={editing.category} onChange={(event) => setEditing({ ...editing, category: event.target.value })} maxLength="100" />
        </label>
        <label className="grid gap-1.5 text-[10px] font-semibold text-[#514b40]">Description
          <textarea className="w-full resize-y text-xs font-normal" required rows="3" value={editing.description} onChange={(event) => setEditing({ ...editing, description: event.target.value })} maxLength="4000" />
        </label>
        <label className="grid gap-1.5 text-[10px] font-semibold text-[#514b40]">Booking URL (HTTPS or mailto)
          <input className="w-full text-xs font-normal" type="text" inputMode="url" value={editing.bookingUrl || ""} onChange={(event) => setEditing({ ...editing, bookingUrl: event.target.value })} placeholder="https://example.com/booking" />
        </label>
        <label className="flex cursor-pointer items-center gap-2 rounded-sm border border-[#e8e2d5] bg-[#fbf9f4] px-3 py-2.5 text-[11px] font-semibold text-[#514b40]">
          <input className="w-auto cursor-pointer" type="checkbox" checked={editing.published} onChange={(event) => setEditing({ ...editing, published: event.target.checked })} />
          Published on the website
        </label>
        {error && <p className="m-0 text-xs leading-relaxed text-[#a8392b]" role="alert">{error}</p>}
        <div className="mt-1 flex justify-end gap-2.5 border-t border-[#e1d8c6] pt-4">
          <button className="min-h-10 cursor-pointer rounded-sm border border-[#d5c9b2] bg-white px-4 text-[10px] font-semibold uppercase tracking-[0.06em] text-[#514b40] transition hover:bg-[#eee8da] disabled:cursor-wait disabled:opacity-60" type="button" onClick={() => setEditing(null)} disabled={busy}>Cancel</button>
          <button className="min-h-10 cursor-pointer rounded-sm border border-transparent bg-[#211f1a] px-4 text-[10px] font-semibold uppercase tracking-[0.06em] text-white transition hover:bg-[#4a4030] disabled:cursor-wait disabled:opacity-60" disabled={busy}>{busy ? "Saving…" : editing.id ? "Save changes" : "Add event"}</button>
        </div>
      </form>
    </GalleryModal>}
    {pendingDelete && <GalleryModal title="Delete Event?" onClose={() => !busy && setPendingDelete(null)}>
      <div className="grid gap-5 p-6 max-[500px]:p-4">
        <div className="flex items-start gap-4">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-[#efd0c9] bg-[#fbf1ef] text-[#a8392b]" aria-hidden="true">!</span>
          <div>
            <p className="m-0 text-xs leading-[1.7] text-[#514b40]">Are you sure you want to delete <strong>{pendingDelete.title}</strong>?</p>
            <p className="mt-2 text-[11px] leading-[1.7] text-[#77736a]">This event will be removed from your website. This action cannot be undone.</p>
          </div>
        </div>
        {error && <p className="m-0 text-xs leading-relaxed text-[#a8392b]" role="alert">{error}</p>}
        <div className="flex justify-end gap-2.5 border-t border-[#e1d8c6] pt-4">
          <button className="min-h-10 cursor-pointer rounded-sm border border-[#d5c9b2] bg-white px-4 text-[10px] font-semibold uppercase tracking-[0.06em] text-[#514b40] transition hover:bg-[#eee8da] disabled:cursor-wait disabled:opacity-60" type="button" onClick={() => setPendingDelete(null)} disabled={busy}>Cancel</button>
          <button className="min-h-10 cursor-pointer rounded-sm border border-transparent bg-[#913d31] px-4 text-[10px] font-semibold uppercase tracking-[0.06em] text-white transition hover:bg-[#742f26] disabled:cursor-wait disabled:opacity-60" type="button" onClick={remove} disabled={busy}>{busy ? "Deleting…" : "Delete event"}</button>
        </div>
      </div>
    </GalleryModal>}
  </div>;
}
