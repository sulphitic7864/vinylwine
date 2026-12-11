import { useEffect, useMemo, useState } from "react";
import { request } from "../api.js";
import { RecordsPagination, RecordsTableIcon, RecordsToolbar, downloadCsv } from "../components/RecordsTable.jsx";
import { reportError } from "../utils/reportError.js";

export default function Subscribers({ notify }) {
  const [items, setItems] = useState([]);
  const [sort, setSort] = useState(null);
  const [search, setSearch] = useState("");
  const [consentFilter, setConsentFilter] = useState("all");
  const [density, setDensity] = useState("standard");
  const [visibleColumns, setVisibleColumns] = useState({ name: true, email: true, consent: true, createdAt: true });
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [page, setPage] = useState(0);
  const [error, setError] = useState("");
  const columns = [
    { heading: "Name", key: "name" },
    { heading: "Email", key: "email" },
    { heading: "Consent", key: "consent" },
    { heading: "Joined", key: "createdAt" }
  ];
  useEffect(() => {
    request("/admin/subscribers").then(setItems).catch((cause) => reportError(notify, setError, cause.message));
  }, [notify]);
  function toggleSort(key) {
    setSort((current) => current?.key === key
      ? { key, direction: current.direction === "asc" ? "desc" : "asc" }
      : { key, direction: "asc" });
  }
  const sortedItems = useMemo(() => {
    if (!sort) return items;
    const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: "base" });
    return [...items].sort((left, right) => {
      const comparison = sort.key === "createdAt"
        ? new Date(left.createdAt).getTime() - new Date(right.createdAt).getTime()
        : sort.key === "consent"
          ? Number(left.consent) - Number(right.consent)
          : collator.compare(String(left[sort.key] ?? ""), String(right[sort.key] ?? ""));
      return sort.direction === "asc" ? comparison : -comparison;
    });
  }, [items, sort]);
  const filteredItems = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    return sortedItems.filter((item) => {
      const matchesConsent = consentFilter === "all" || (consentFilter === "yes" ? item.consent : !item.consent);
      const searchable = [item.name, item.email, item.consent ? "opted in consent" : "no consent", new Date(item.createdAt).toLocaleDateString()]
        .join(" ").toLocaleLowerCase();
      return matchesConsent && (!query || searchable.includes(query));
    });
  }, [sortedItems, search, consentFilter]);
  const pageCount = Math.max(1, Math.ceil(filteredItems.length / rowsPerPage));
  const currentPage = Math.min(page, pageCount - 1);
  const visibleItems = filteredItems.slice(currentPage * rowsPerPage, (currentPage + 1) * rowsPerPage);
  const visibleDataColumns = columns.filter(({ key }) => visibleColumns[key]);
  const rowPadding = density === "compact" ? "py-2.5" : density === "comfortable" ? "py-5" : "py-4";
  function exportItems() {
    try {
      const getValue = (item, key) => {
        if (key === "name") return item.name || "";
        if (key === "consent") return item.consent ? "Opted in" : "No consent";
        if (key === "createdAt") return new Date(item.createdAt).toLocaleDateString();
        return item[key];
      };
      downloadCsv(`subscribers-${new Date().toISOString().slice(0, 10)}.csv`, visibleDataColumns, filteredItems, getValue);
      setError("");
      notify("Subscribers exported.");
    } catch (cause) { reportError(notify, setError, `Could not export subscribers: ${cause.message}`); }
  }
  return <div className="overflow-hidden rounded-sm border border-[#e3dccd] bg-white shadow-[0_6px_20px_rgba(54,47,35,0.05)]">
    <div className="border-b border-[#ebe5d9] bg-[#fbf9f4] px-6 py-5 max-[600px]:px-4">
      <p className="mb-[7px] font-mono text-[9px] uppercase tracking-[0.16em] text-[#9b875c]">STAY IN TOUCH</p>
      <h2 className="m-0 font-display text-[25px] font-normal text-[#302b22]">Email subscribers</h2>
      <p className="mt-1 text-[11px] text-[#77736a]">{items.length} {items.length === 1 ? "subscriber" : "subscribers"} · Consent is recorded for each address.</p>
    </div>
    {error && <p className="mx-6 mt-4 text-xs leading-relaxed text-[#a8392b] max-[600px]:mx-4" role="alert">{error}</p>}
    <RecordsToolbar
      columns={columns}
      visibleColumns={visibleColumns}
      onColumnToggle={(key, checked) => setVisibleColumns((current) => ({ ...current, [key]: checked }))}
      onShowAllColumns={() => setVisibleColumns(Object.fromEntries(columns.map(({ key }) => [key, true])))}
      filterCount={Number(consentFilter !== "all")}
      filterControls={<label className="grid gap-1.5 text-[10px] font-semibold text-[#514b40]">Consent
        <select className="w-full cursor-pointer text-xs font-normal" value={consentFilter} onChange={(event) => { setConsentFilter(event.target.value); setPage(0); }}>
          <option value="all">All subscribers</option>
          <option value="yes">Opted in</option>
          <option value="no">No consent</option>
        </select>
      </label>}
      onClearFilters={() => { setConsentFilter("all"); setPage(0); }}
      density={density}
      onDensityChange={setDensity}
      search={search}
      onSearchChange={(value) => { setSearch(value); setPage(0); }}
      onExport={exportItems}
      canExport={visibleDataColumns.length > 0}
    />
    <div className="overflow-x-auto">
      <table className="w-full min-w-[650px] border-collapse text-[11px]">
        <thead><tr>{columns.filter(({ key }) => visibleColumns[key]).map(({ heading, key }) => <th className="border-b border-[#e8e2d5] bg-[#f8f7f4] px-3 py-3 text-left font-mono text-[9px] uppercase tracking-[0.08em] text-[#797469]" key={key} aria-sort={sort?.key === key ? sort.direction === "asc" ? "ascending" : "descending" : "none"}>
          <button className="inline-flex cursor-pointer items-center gap-2 border-0 bg-transparent p-1 text-left font-mono text-[9px] uppercase tracking-[0.08em] text-[#797469] transition-colors hover:text-[#9b7638] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ba944b]" type="button" onClick={() => toggleSort(key)}>
            {heading}<span className={`text-[11px] ${sort?.key === key ? "text-[#9b7638]" : "text-[#b8b0a1]"}`} aria-hidden="true">{sort?.key === key ? sort.direction === "asc" ? "↑" : "↓" : "↕"}</span>
          </button>
        </th>)}</tr></thead>
        <tbody>{visibleItems.map((item) => <tr className="transition-colors hover:bg-[#fcfaf6]" key={item.id}>
          {visibleColumns.name && <td className={`min-w-[130px] border-b border-[#eeece6] px-3 text-[#39362f] ${rowPadding}`}>{item.name || "—"}</td>}
          {visibleColumns.email && <td className={`min-w-[220px] border-b border-[#eeece6] px-3 ${rowPadding}`}><a className="text-[#635434] hover:underline" href={`mailto:${encodeURIComponent(item.email)}`}>{item.email}</a></td>}
          {visibleColumns.consent && <td className={`min-w-[145px] border-b border-[#eeece6] px-3 ${rowPadding}`}><span className={item.consent ? "w-fit rounded-full bg-[#e8f4eb] px-2.5 py-1 font-mono text-[9px] text-[#356b45]" : "w-fit rounded-full bg-[#f0eee8] px-2.5 py-1 font-mono text-[9px] text-[#766f62]"}>{item.consent ? "Opted in" : "No consent"}</span></td>}
          {visibleColumns.createdAt && <td className={`min-w-[145px] border-b border-[#eeece6] px-3 text-[#514b40] ${rowPadding}`}>{new Date(item.createdAt).toLocaleDateString()}</td>}
        </tr>)}</tbody>
      </table>
      {!filteredItems.length && !error && <div className="grid justify-items-center gap-2 px-5 py-12 text-center">
        <span className="grid h-11 w-11 place-items-center rounded-full border border-[#e7dfce] bg-[#f8f5ed] text-[#9b875c]" aria-hidden="true"><RecordsTableIcon name={items.length ? "search" : "density"} /></span>
        <p className="m-0 text-[12px] font-medium text-[#514b40]">{items.length ? "No matching subscribers." : "No subscribers yet."}</p>
        <p className="m-0 max-w-[300px] text-[11px] leading-relaxed text-[#77736a]">{items.length ? "Try a different search term or adjust your consent filter." : "People who opt in to email updates will appear here."}</p>
      </div>}
    </div>
    <RecordsPagination total={filteredItems.length} rowsPerPage={rowsPerPage} page={currentPage} onRowsPerPageChange={(value) => { setRowsPerPage(value); setPage(0); }} onPageChange={setPage} />
  </div>;
}
