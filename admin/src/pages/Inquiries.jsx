import { Fragment, useCallback, useEffect, useMemo, useState } from "react";
import { request } from "../api.js";
import { RecordsPagination, RecordsTableIcon, RecordsToolbar, downloadCsv } from "../components/RecordsTable.jsx";
import { reportError } from "../utils/reportError.js";

export default function Inquiries({ notify, onChange }) {
  const [items, setItems] = useState([]);
  const [sort, setSort] = useState(null);
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState({ type: "all", status: "all" });
  const [density, setDensity] = useState("standard");
  const [visibleColumns, setVisibleColumns] = useState({ type: true, name: true, email: true, phone: true, createdAt: true, status: true, message: true });
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [page, setPage] = useState(0);
  const [expandedIds, setExpandedIds] = useState(() => new Set());
  const [error, setError] = useState("");
  const columns = [
    { heading: "Type", key: "type" },
    { heading: "Name", key: "name" },
    { heading: "Email", key: "email" },
    { heading: "Phone", key: "phone" },
    { heading: "Received", key: "createdAt" },
    { heading: "Status", key: "status" },
    { heading: "Message", key: "message" }
  ];
  const refresh = useCallback(async () => {
    try { setItems(await request("/admin/inquiries")); } catch (cause) { reportError(notify, setError, cause.message); }
  }, [notify]);
  useEffect(() => { refresh(); }, [refresh]);
  function toggleSort(key) {
    setSort((current) => current?.key === key
      ? { key, direction: current.direction === "asc" ? "desc" : "asc" }
      : { key, direction: "asc" });
  }
  const typeOptions = useMemo(() => [...new Set(items.map((item) => item.type).filter(Boolean))]
    .sort(new Intl.Collator(undefined, { sensitivity: "base" }).compare), [items]);
  const sortedItems = useMemo(() => {
    if (!sort) return items;
    const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: "base" });
    return [...items].sort((left, right) => {
      const comparison = sort.key === "createdAt"
        ? new Date(left.createdAt).getTime() - new Date(right.createdAt).getTime()
        : collator.compare(String(left[sort.key] ?? ""), String(right[sort.key] ?? ""));
      return sort.direction === "asc" ? comparison : -comparison;
    });
  }, [items, sort]);
  const filteredItems = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    return sortedItems.filter((item) => {
      const matchesType = filters.type === "all" || item.type === filters.type;
      const matchesStatus = filters.status === "all" || item.status === filters.status;
      const detailText = Object.entries(item.details || {}).map(([key, value]) => `${key} ${Array.isArray(value) ? value.join(" ") : String(value ?? "")}`).join(" ");
      const searchable = [item.type?.replace("-", " "), item.name, item.email, item.phone, item.status, item.message, detailText, new Date(item.createdAt).toLocaleString()]
        .join(" ").toLocaleLowerCase();
      return matchesType && matchesStatus && (!query || searchable.includes(query));
    });
  }, [sortedItems, search, filters]);
  const pageCount = Math.max(1, Math.ceil(filteredItems.length / rowsPerPage));
  const currentPage = Math.min(page, pageCount - 1);
  const visibleItems = filteredItems.slice(currentPage * rowsPerPage, (currentPage + 1) * rowsPerPage);
  const visibleDataColumns = columns.filter(({ key }) => visibleColumns[key]);
  const activeFilterCount = Number(filters.type !== "all") + Number(filters.status !== "all");
  const rowPadding = density === "compact" ? "py-2.5" : density === "comfortable" ? "py-5" : "py-4";
  function updateFilters(nextFilters) {
    setFilters(nextFilters);
    setPage(0);
  }
  function toggleExpanded(id) {
    setExpandedIds((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }
  function exportItems() {
    try {
      const getValue = (item, key) => {
        if (key === "type") return item.type?.replace("-", " ");
        if (key === "createdAt") return new Date(item.createdAt).toLocaleString();
        return item[key];
      };
      downloadCsv(`inquiries-${new Date().toISOString().slice(0, 10)}.csv`, visibleDataColumns, filteredItems, getValue);
      setError("");
      notify("Inquiries exported.");
    } catch (cause) { reportError(notify, setError, `Could not export inquiries: ${cause.message}`); }
  }
  async function setStatus(item, status) {
    try {
      await request(`/admin/inquiries/${item.id}`, { method: "PATCH", body: JSON.stringify({ status }) });
      notify("Inquiry updated.");
      await refresh();
      onChange();
    } catch (cause) { reportError(notify, setError, cause.message); }
  }
  return <div className="overflow-hidden rounded-sm border border-[#e3dccd] bg-white shadow-[0_6px_20px_rgba(54,47,35,0.05)]">
    <div className="flex items-center justify-between gap-4 border-b border-[#ebe5d9] bg-[#fbf9f4] px-6 py-5 max-[600px]:px-4">
      <div>
        <p className="mb-[7px] font-mono text-[9px] uppercase tracking-[0.16em] text-[#9b875c]">GUEST MESSAGES</p>
        <h2 className="m-0 font-display text-[25px] font-normal text-[#302b22]">Inquiries</h2>
        <p className="mt-1 text-[11px] text-[#77736a]">{items.length} {items.length === 1 ? "inquiry" : "inquiries"} · Guest information is private to administrators.</p>
      </div>
      <button className="min-h-10 shrink-0 cursor-pointer rounded-sm border border-[#d5c9b2] bg-white px-4 text-[10px] font-semibold uppercase tracking-[0.06em] text-[#514b40] transition hover:bg-[#eee8da] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ba944b]" type="button" onClick={refresh}>Refresh</button>
    </div>
    {error && <p className="mx-6 mt-4 text-xs leading-relaxed text-[#a8392b] max-[600px]:mx-4" role="alert">{error}</p>}
    <RecordsToolbar
      columns={columns}
      visibleColumns={visibleColumns}
      onColumnToggle={(key, checked) => setVisibleColumns((current) => ({ ...current, [key]: checked }))}
      onShowAllColumns={() => setVisibleColumns(Object.fromEntries(columns.map(({ key }) => [key, true])))}
      filterCount={activeFilterCount}
      filterControls={<>
        <label className="grid gap-1.5 text-[10px] font-semibold text-[#514b40]">Inquiry type
          <select className="w-full cursor-pointer text-xs font-normal" value={filters.type} onChange={(event) => updateFilters({ ...filters, type: event.target.value })}>
            <option value="all">All types</option>
            {typeOptions.map((type) => <option value={type} key={type}>{type.replace("-", " ")}</option>)}
          </select>
        </label>
        <label className="grid gap-1.5 text-[10px] font-semibold text-[#514b40]">Status
          <select className="w-full cursor-pointer text-xs font-normal" value={filters.status} onChange={(event) => updateFilters({ ...filters, status: event.target.value })}>
            <option value="all">All statuses</option>
            <option value="new">New</option>
            <option value="read">Read</option>
            <option value="archived">Archived</option>
          </select>
        </label>
      </>}
      onClearFilters={() => updateFilters({ type: "all", status: "all" })}
      density={density}
      onDensityChange={setDensity}
      search={search}
      onSearchChange={(value) => { setSearch(value); setPage(0); }}
      onExport={exportItems}
      canExport={visibleDataColumns.length > 0}
      fixedColumnsLabel="Row actions are always shown."
    />
    <div className="overflow-x-auto">
      <table className="w-full min-w-[980px] border-collapse text-[11px]">
        <thead>
          <tr>{columns.filter(({ key }) => visibleColumns[key]).map(({ heading, key }) => <th className="border-b border-[#e8e2d5] bg-[#f8f7f4] px-3 py-3 text-left font-mono text-[9px] uppercase tracking-[0.08em] text-[#797469]" key={key} aria-sort={sort?.key === key ? sort.direction === "asc" ? "ascending" : "descending" : "none"}>
            <button className="inline-flex cursor-pointer items-center gap-2 border-0 bg-transparent p-1 text-left font-mono text-[9px] uppercase tracking-[0.08em] text-[#797469] transition-colors hover:text-[#9b7638] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ba944b]" type="button" onClick={() => toggleSort(key)}>
              {heading}<span className={`text-[11px] ${sort?.key === key ? "text-[#9b7638]" : "text-[#b8b0a1]"}`} aria-hidden="true">{sort?.key === key ? sort.direction === "asc" ? "↑" : "↓" : "↕"}</span>
            </button>
          </th>)}
          <th className="border-b border-[#e8e2d5] bg-[#f8f7f4] px-3 py-3 text-left font-mono text-[9px] uppercase tracking-[0.08em] text-[#797469]" scope="col">Actions</th></tr>
        </thead>
        <tbody>
          {visibleItems.map((item) => <Fragment key={item.id}>
            <tr className="transition-colors hover:bg-[#fcfaf6]">
              {visibleColumns.type && <td className={`min-w-[115px] border-b border-[#eeece6] px-3 ${rowPadding}`}><span className="w-fit rounded-full bg-[#f0eee8] px-2.5 py-1 font-mono text-[9px] capitalize text-[#766f62]">{item.type.replace("-", " ")}</span></td>}
              {visibleColumns.name && <td className={`min-w-[135px] border-b border-[#eeece6] px-3 font-semibold text-[#39362f] ${rowPadding}`}>{item.name}</td>}
              {visibleColumns.email && <td className={`min-w-[190px] border-b border-[#eeece6] px-3 ${rowPadding}`}><a className="text-[#635434] hover:underline" href={`mailto:${encodeURIComponent(item.email)}`}>{item.email}</a></td>}
              {visibleColumns.phone && <td className={`min-w-[120px] border-b border-[#eeece6] px-3 text-[#514b40] ${rowPadding}`}>{item.phone || "—"}</td>}
              {visibleColumns.createdAt && <td className={`min-w-[155px] border-b border-[#eeece6] px-3 text-[#514b40] ${rowPadding}`}>{new Date(item.createdAt).toLocaleString()}</td>}
              {visibleColumns.status && <td className={`min-w-[110px] border-b border-[#eeece6] px-3 ${rowPadding}`}><span className={`w-fit rounded-full px-2.5 py-1 font-mono text-[9px] capitalize ${item.status === "new" ? "bg-[#fbf0d7] text-[#815e1f]" : item.status === "read" ? "bg-[#e8f4eb] text-[#356b45]" : "bg-[#f0eee8] text-[#766f62]"}`}>{item.status}</span></td>}
              {visibleColumns.message && <td className={`max-w-[260px] min-w-[190px] border-b border-[#eeece6] px-3 text-[#514b40] ${rowPadding}`}><p className="m-0 line-clamp-2 whitespace-pre-wrap leading-[1.6]">{item.message}</p></td>}
              <td className={`min-w-[240px] border-b border-[#eeece6] px-3 ${rowPadding}`}>
                <div className="flex flex-wrap items-center gap-1">
                  <button className="cursor-pointer rounded-sm border border-transparent px-2 py-1.5 text-[10px] font-semibold text-[#53462b] transition hover:border-[#e6dece] hover:bg-[#f5f1e8] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#ba944b]" type="button" aria-expanded={expandedIds.has(item.id)} onClick={() => toggleExpanded(item.id)}>{expandedIds.has(item.id) ? "Hide details" : "View details"}</button>
                  {item.status !== "read" && <button className="cursor-pointer rounded-sm border border-transparent px-2 py-1.5 text-[10px] font-semibold text-[#53462b] transition hover:border-[#e6dece] hover:bg-[#f5f1e8]" type="button" onClick={() => setStatus(item, "read")}>Mark read</button>}
                  {item.status !== "archived" && <button className="cursor-pointer rounded-sm border border-transparent px-2 py-1.5 text-[10px] font-semibold text-[#53462b] transition hover:border-[#e6dece] hover:bg-[#f5f1e8]" type="button" onClick={() => setStatus(item, "archived")}>Archive</button>}
                  {item.status !== "new" && <button className="cursor-pointer rounded-sm border border-transparent px-2 py-1.5 text-[10px] font-semibold text-[#53462b] transition hover:border-[#e6dece] hover:bg-[#f5f1e8]" type="button" onClick={() => setStatus(item, "new")}>Mark new</button>}
                </div>
              </td>
            </tr>
            {expandedIds.has(item.id) && <tr className="bg-[#fbf9f4]">
              <td className="border-b border-[#e8e2d5] px-4 py-4" colSpan={visibleDataColumns.length + 1}>
                <div className="grid gap-3">
                  <div className="flex flex-wrap gap-x-6 gap-y-2 text-[10px]">
                    <span><strong className="mr-1 text-[#827967]">Email:</strong><a className="text-[#635434] hover:underline" href={`mailto:${encodeURIComponent(item.email)}`}>{item.email}</a></span>
                    {item.phone && <span><strong className="mr-1 text-[#827967]">Phone:</strong>{item.phone}</span>}
                  </div>
                  <p className="m-0 whitespace-pre-wrap text-[11px] leading-[1.7] text-[#504b43]">{item.message}</p>
                  {item.details && Object.keys(item.details).length > 0 && <dl className="grid gap-1.5">
                    {Object.entries(item.details).filter(([, value]) => value).map(([key, value]) => <div className="flex flex-wrap gap-x-2.5 text-[10px]" key={key}>
                      <dt className="min-w-[95px] text-[#827967]">{key}</dt>
                      <dd className="m-0 text-[#504b43]">{key === "headshotUrl" ? <a className="text-[#635434]" href={String(value)} target="_blank" rel="noreferrer">View submitted photo ↗</a> : Array.isArray(value) ? value.join(", ") : String(value)}</dd>
                    </div>)}
                  </dl>}
                </div>
              </td>
            </tr>}
          </Fragment>)}
        </tbody>
      </table>
      {!filteredItems.length && !error && <div className="grid justify-items-center gap-2 px-5 py-12 text-center">
        <span className="grid h-11 w-11 place-items-center rounded-full border border-[#e7dfce] bg-[#f8f5ed] text-[#9b875c]" aria-hidden="true"><RecordsTableIcon name={items.length ? "search" : "density"} /></span>
        <p className="m-0 text-[12px] font-medium text-[#514b40]">{items.length ? "No matching inquiries." : "No inquiries yet."}</p>
        <p className="m-0 max-w-[300px] text-[11px] leading-relaxed text-[#77736a]">{items.length ? "Try a different search term or adjust your filters." : "Guest contact, private-event, and selector requests will appear here."}</p>
      </div>}
    </div>
    <RecordsPagination total={filteredItems.length} rowsPerPage={rowsPerPage} page={currentPage} onRowsPerPageChange={(value) => { setRowsPerPage(value); setPage(0); }} onPageChange={setPage} />
  </div>;
}
