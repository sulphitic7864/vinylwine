import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { request } from "../api.js";
import { GalleryModal } from "../components/GalleryModal.jsx";
import { RecordsPagination, RecordsTableIcon, RecordsToolbar, downloadCsv } from "../components/RecordsTable.jsx";
import { reportError } from "../utils/reportError.js";

export default function Inquiries({ notify, onChange }) {
  const [items, setItems] = useState([]);
  const [sort, setSort] = useState(null);
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState({ type: "all", status: "all" });
  const [density, setDensity] = useState("standard");
  const [visibleColumns, setVisibleColumns] = useState({ type: true, name: true, email: true, phone: true, createdAt: true, status: true, message: true, replyCount: true });
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [page, setPage] = useState(0);
  const [activeMenu, setActiveMenu] = useState(null);
  const [menuPosition, setMenuPosition] = useState(null);
  const [selectedInquiry, setSelectedInquiry] = useState(null);
  const [replies, setReplies] = useState([]);
  const [replyMessage, setReplyMessage] = useState("");
  const [replyError, setReplyError] = useState("");
  const [replyLoading, setReplyLoading] = useState(false);
  const [sendingReply, setSendingReply] = useState(false);
  const [replying, setReplying] = useState(false);
  const repliesRequestId = useRef(0);
  const [error, setError] = useState("");
  const columns = [
    { heading: "Type", key: "type" },
    { heading: "Name", key: "name" },
    { heading: "Email", key: "email" },
    { heading: "Phone", key: "phone" },
    { heading: "Received", key: "createdAt" },
    { heading: "Status", key: "status" },
    { heading: "Message", key: "message" },
    { heading: "Replies", key: "replyCount" }
  ];
  const refresh = useCallback(async () => {
    try { setItems(await request("/admin/inquiries")); } catch (cause) { reportError(notify, setError, cause.message); }
  }, [notify]);
  useEffect(() => { refresh(); }, [refresh]);
  const loadReplies = useCallback(async (inquiryId) => {
    const requestId = ++repliesRequestId.current;
    setReplyLoading(true);
    setReplyError("");
    try {
      const result = await request(`/admin/inquiries/${inquiryId}/replies`);
      if (requestId === repliesRequestId.current) setReplies(result);
      return result;
    } catch (cause) {
      if (requestId === repliesRequestId.current) reportError(notify, setReplyError, cause.message);
      return null;
    } finally {
      if (requestId === repliesRequestId.current) setReplyLoading(false);
    }
  }, [notify]);
  useEffect(() => {
    if (selectedInquiry) loadReplies(selectedInquiry.id);
    else {
      repliesRequestId.current += 1;
      setReplies([]);
      setReplyError("");
      setReplyLoading(false);
    }
  }, [selectedInquiry?.id, loadReplies]);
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
        : sort.key === "replyCount"
          ? Number(left.replyCount || 0) - Number(right.replyCount || 0)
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
      const searchable = [item.type?.replace("-", " "), item.name, item.email, item.phone, item.status, item.message, item.replyCount, detailText, new Date(item.createdAt).toLocaleString()]
        .join(" ").toLocaleLowerCase();
      return matchesType && matchesStatus && (!query || searchable.includes(query));
    });
  }, [sortedItems, search, filters]);
  const pageCount = Math.max(1, Math.ceil(filteredItems.length / rowsPerPage));
  const currentPage = Math.min(page, pageCount - 1);
  const visibleItems = filteredItems.slice(currentPage * rowsPerPage, (currentPage + 1) * rowsPerPage);
  const activeMenuItem = visibleItems.find((item) => item.id === activeMenu);
  const visibleDataColumns = columns.filter(({ key }) => visibleColumns[key]);
  const activeFilterCount = Number(filters.type !== "all") + Number(filters.status !== "all");
  const rowPadding = density === "compact" ? "py-2.5" : density === "comfortable" ? "py-5" : "py-4";
  function closeActionsMenu() {
    setActiveMenu(null);
    setMenuPosition(null);
  }
  function toggleActionsMenu(event, itemId) {
    if (activeMenu === itemId) {
      closeActionsMenu();
      return;
    }
    const rect = event.currentTarget.getBoundingClientRect();
    const menuHeight = 140;
    setMenuPosition({
      top: rect.bottom + menuHeight > window.innerHeight ? Math.max(8, rect.top - menuHeight) : rect.bottom + 4,
      left: Math.max(8, Math.min(rect.right - 160, window.innerWidth - 168))
    });
    setActiveMenu(itemId);
  }
  useEffect(() => {
    if (!activeMenu) return undefined;
    function handlePointerDown(event) {
      if (event.target instanceof Element && !event.target.closest("[data-inquiry-actions], [data-inquiry-menu]")) closeActionsMenu();
    }
    function handleKeyDown(event) {
      if (event.key === "Escape") closeActionsMenu();
    }
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    window.addEventListener("resize", closeActionsMenu);
    window.addEventListener("scroll", closeActionsMenu, true);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("resize", closeActionsMenu);
      window.removeEventListener("scroll", closeActionsMenu, true);
    };
  }, [activeMenu]);
  function updateFilters(nextFilters) {
    setFilters(nextFilters);
    setPage(0);
  }
  function exportItems() {
    try {
      const getValue = (item, key) => {
        if (key === "type") return item.type?.replace("-", " ");
        if (key === "createdAt") return new Date(item.createdAt).toLocaleString();
        if (key === "replyCount") return Number(item.replyCount || 0);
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
      return true;
    } catch (cause) { reportError(notify, setError, cause.message); }
    return false;
  }
  async function updateSelectedStatus(status) {
    const item = selectedInquiry;
    if (item && await setStatus(item, status)) {
      setSelectedInquiry((current) => current?.id === item.id ? { ...current, status } : current);
    }
  }
  async function sendReply(event) {
    event.preventDefault();
    const inquiry = selectedInquiry;
    const message = replyMessage.trim();
    if (!inquiry || !message || sendingReply) return;
    setSendingReply(true);
    setReplyError("");
    try {
      await request(`/admin/inquiries/${inquiry.id}/replies`, { method: "POST", body: JSON.stringify({ message }) });
      notify("Reply sent.");
      setReplyMessage("");
      setReplying(false);
    } catch (cause) {
      reportError(notify, setReplyError, cause.message);
    } finally {
      await loadReplies(inquiry.id);
      await refresh();
      onChange();
      setSendingReply(false);
    }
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
      <table className="w-full min-w-[980px] border-collapse text-[11px] max-[700px]:min-w-0">
        <thead>
          <tr>{columns.filter(({ key }) => visibleColumns[key]).map(({ heading, key }) => <th className={`border-b border-[#e8e2d5] bg-[#f8f7f4] px-3 py-3 text-left font-mono text-[9px] uppercase tracking-[0.08em] text-[#797469] ${["email", "phone", "createdAt", "status"].includes(key) ? "max-[700px]:hidden" : ""}`} key={key} aria-sort={sort?.key === key ? sort.direction === "asc" ? "ascending" : "descending" : "none"}>
            <button className="inline-flex cursor-pointer items-center gap-2 border-0 bg-transparent p-1 text-left font-mono text-[9px] uppercase tracking-[0.08em] text-[#797469] transition-colors hover:text-[#9b7638] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ba944b]" type="button" onClick={() => toggleSort(key)}>
              {heading}<span className={`text-[11px] ${sort?.key === key ? "text-[#9b7638]" : "text-[#b8b0a1]"}`} aria-hidden="true">{sort?.key === key ? sort.direction === "asc" ? "↑" : "↓" : "↕"}</span>
            </button>
          </th>)}
          <th className="w-[64px] min-w-[64px] border-b border-[#e8e2d5] bg-[#f8f7f4] px-2 py-3 text-center font-mono text-[9px] uppercase tracking-[0.08em] text-[#797469] max-[700px]:w-[56px] max-[700px]:min-w-[56px]" scope="col">Actions</th></tr>
        </thead>
        <tbody>
          {visibleItems.map((item) => (
            <tr className="transition-colors hover:bg-[#fcfaf6]" key={item.id}>
              {visibleColumns.type && <td className={`min-w-[115px] border-b border-[#eeece6] px-3 max-[700px]:min-w-[78px] max-[700px]:px-2 ${rowPadding}`}><span className="w-fit rounded-full bg-[#f0eee8] px-2.5 py-1 font-mono text-[9px] capitalize text-[#766f62]">{item.type.replace("-", " ")}</span></td>}
              {visibleColumns.name && <td className={`min-w-[135px] border-b border-[#eeece6] px-3 font-semibold text-[#39362f] max-[700px]:min-w-[88px] max-[700px]:px-2 ${rowPadding}`}>{item.name}</td>}
              {visibleColumns.email && <td className={`min-w-[190px] border-b border-[#eeece6] px-3 max-[700px]:hidden ${rowPadding}`}><a className="text-[#635434] hover:underline" href={`mailto:${encodeURIComponent(item.email)}`}>{item.email}</a></td>}
              {visibleColumns.phone && <td className={`min-w-[120px] border-b border-[#eeece6] px-3 text-[#514b40] max-[700px]:hidden ${rowPadding}`}>{item.phone || "—"}</td>}
              {visibleColumns.createdAt && <td className={`min-w-[155px] border-b border-[#eeece6] px-3 text-[#514b40] max-[700px]:hidden ${rowPadding}`}>{new Date(item.createdAt).toLocaleString()}</td>}
              {visibleColumns.status && <td className={`min-w-[110px] border-b border-[#eeece6] px-3 max-[700px]:hidden ${rowPadding}`}><span className={`w-fit rounded-full px-2.5 py-1 font-mono text-[9px] capitalize ${item.status === "new" ? "bg-[#fbf0d7] text-[#815e1f]" : item.status === "read" ? "bg-[#e8f4eb] text-[#356b45]" : "bg-[#f0eee8] text-[#766f62]"}`}>{item.status}</span></td>}
              {visibleColumns.message && <td className={`max-w-[260px] min-w-[190px] border-b border-[#eeece6] px-3 text-[#514b40] max-[700px]:max-w-[170px] max-[700px]:min-w-0 max-[700px]:px-2 ${rowPadding}`}><p className="m-0 line-clamp-2 whitespace-pre-wrap leading-[1.6] [overflow-wrap:anywhere]">{item.message}</p></td>}
              {visibleColumns.replyCount && <td className={`w-[64px] min-w-[64px] border-b border-[#eeece6] px-2 text-center text-[#514b40] max-[700px]:w-[52px] max-[700px]:min-w-[52px] max-[700px]:px-1 ${rowPadding}`}><span className="inline-flex min-w-5 justify-center rounded-full bg-[#f5f1e8] px-1.5 py-0.5 font-mono text-[9px] text-[#756446]" aria-label={`${Number(item.replyCount || 0)} ${Number(item.replyCount || 0) === 1 ? "reply" : "replies"}`}>{Number(item.replyCount || 0)}</span></td>}
              <td className={`w-[64px] min-w-[64px] border-b border-[#eeece6] px-1 text-center max-[700px]:w-[56px] max-[700px]:min-w-[56px] ${rowPadding}`}>
                <div className="relative flex justify-end" data-inquiry-actions>
                  <button className="ml-auto grid h-9 w-9 cursor-pointer place-items-center rounded-sm border border-transparent text-[#635434] transition hover:border-[#e6dece] hover:bg-[#f5f1e8] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#ba944b]" type="button" aria-label={`Actions for ${item.name}`} aria-haspopup="menu" aria-expanded={activeMenu === item.id} onClick={(event) => toggleActionsMenu(event, item.id)}>
                    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <circle cx="12" cy="5" r="1.7" /><circle cx="12" cy="12" r="1.7" /><circle cx="12" cy="19" r="1.7" />
                    </svg>
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {!filteredItems.length && !error && <div className="grid justify-items-center gap-2 px-5 py-12 text-center">
        <span className="grid h-11 w-11 place-items-center rounded-full border border-[#e7dfce] bg-[#f8f5ed] text-[#9b875c]" aria-hidden="true"><RecordsTableIcon name={items.length ? "search" : "density"} /></span>
        <p className="m-0 text-[12px] font-medium text-[#514b40]">{items.length ? "No matching inquiries." : "No inquiries yet."}</p>
        <p className="m-0 max-w-[300px] text-[11px] leading-relaxed text-[#77736a]">{items.length ? "Try a different search term or adjust your filters." : "Guest contact, private-event, and selector requests will appear here."}</p>
      </div>}
    </div>
    <RecordsPagination total={filteredItems.length} rowsPerPage={rowsPerPage} page={currentPage} onRowsPerPageChange={(value) => { setRowsPerPage(value); setPage(0); }} onPageChange={setPage} />
    {activeMenuItem && menuPosition && createPortal(<div className="fixed z-[120] min-w-[160px] rounded-sm border border-[#e1d8c6] bg-white p-1.5 shadow-[0_12px_30px_rgba(37,33,26,0.16)]" style={menuPosition} role="menu" aria-label={`Actions for ${activeMenuItem.name}`} data-inquiry-menu>
      <button className="w-full cursor-pointer rounded-sm border-0 bg-transparent px-2.5 py-2 text-left text-[10px] font-semibold text-[#53462b] hover:bg-[#f5f1e8] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#ba944b]" type="button" role="menuitem" onClick={() => { setReplying(false); setReplyMessage(""); setReplyError(""); setSelectedInquiry(activeMenuItem); closeActionsMenu(); }}>View details</button>
      <button className="w-full cursor-pointer rounded-sm border-0 bg-transparent px-2.5 py-2 text-left text-[10px] font-semibold text-[#53462b] hover:bg-[#f5f1e8] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#ba944b]" type="button" role="menuitem" onClick={() => { setReplying(true); setReplyMessage(""); setReplyError(""); setSelectedInquiry(activeMenuItem); closeActionsMenu(); }}>Reply</button>
      {activeMenuItem.status !== "read" && <button className="w-full cursor-pointer rounded-sm border-0 bg-transparent px-2.5 py-2 text-left text-[10px] font-semibold text-[#53462b] hover:bg-[#f5f1e8] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#ba944b]" type="button" role="menuitem" onClick={() => { closeActionsMenu(); setStatus(activeMenuItem, "read"); }}>Mark read</button>}
      {activeMenuItem.status !== "archived" && <button className="w-full cursor-pointer rounded-sm border-0 bg-transparent px-2.5 py-2 text-left text-[10px] font-semibold text-[#53462b] hover:bg-[#f5f1e8] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#ba944b]" type="button" role="menuitem" onClick={() => { closeActionsMenu(); setStatus(activeMenuItem, "archived"); }}>Archive</button>}
      {activeMenuItem.status !== "new" && <button className="w-full cursor-pointer rounded-sm border-0 bg-transparent px-2.5 py-2 text-left text-[10px] font-semibold text-[#53462b] hover:bg-[#f5f1e8] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#ba944b]" type="button" role="menuitem" onClick={() => { closeActionsMenu(); setStatus(activeMenuItem, "new"); }}>Mark new</button>}
    </div>, document.body)}
    {selectedInquiry && <GalleryModal title="Inquiry details" onClose={() => { if (!sendingReply) setSelectedInquiry(null); }} footer={
      <div className="flex flex-wrap justify-end gap-2">
        {selectedInquiry.status !== "read" && <button className="min-h-9 cursor-pointer rounded-sm border border-[#d5c9b2] bg-white px-3 text-[10px] font-semibold text-[#514b40] transition hover:bg-[#eee8da] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#ba944b]" type="button" onClick={() => updateSelectedStatus("read")}>Mark read</button>}
        {selectedInquiry.status !== "archived" && <button className="min-h-9 cursor-pointer rounded-sm border border-[#d5c9b2] bg-white px-3 text-[10px] font-semibold text-[#514b40] transition hover:bg-[#eee8da] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#ba944b]" type="button" onClick={() => updateSelectedStatus("archived")}>Archive</button>}
        {replying ? <>
          <button className="min-h-9 cursor-pointer rounded-sm border border-[#d5c9b2] bg-white px-3 text-[10px] font-semibold text-[#514b40] transition hover:bg-[#eee8da] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#ba944b] disabled:cursor-not-allowed disabled:opacity-50" type="button" disabled={sendingReply} onClick={() => { setReplying(false); setReplyMessage(""); }}>Cancel</button>
          <button className="min-h-9 cursor-pointer rounded-sm border border-[#392f1c] bg-[#302d26] px-3 text-[10px] font-semibold text-white transition hover:bg-[#514631] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#ba944b] disabled:cursor-not-allowed disabled:opacity-50" type="submit" form="inquiry-reply-form" disabled={sendingReply || !replyMessage.trim()}>{sendingReply ? "Sending…" : "Send reply"}</button>
        </> : <button className="min-h-9 cursor-pointer rounded-sm border border-[#392f1c] bg-[#302d26] px-3 text-[10px] font-semibold text-white transition hover:bg-[#514631] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#ba944b]" type="button" onClick={() => setReplying(true)}>Reply</button>}
      </div>
    }>
      <div className="grid gap-5 px-6 py-5 max-[500px]:px-4">
        <div className="grid grid-cols-2 gap-4 max-[500px]:grid-cols-1">
          <div><p className="mb-1 font-mono text-[9px] uppercase tracking-[0.1em] text-[#857a66]">Name</p><p className="m-0 text-[12px] font-semibold text-[#39362f]">{selectedInquiry.name}</p></div>
          <div><p className="mb-1 font-mono text-[9px] uppercase tracking-[0.1em] text-[#857a66]">Type</p><p className="m-0 text-[12px] capitalize text-[#514b40]">{selectedInquiry.type.replace("-", " ")}</p></div>
          <div><p className="mb-1 font-mono text-[9px] uppercase tracking-[0.1em] text-[#857a66]">Email</p><a className="text-[12px] text-[#635434] hover:underline" href={`mailto:${encodeURIComponent(selectedInquiry.email)}`}>{selectedInquiry.email}</a></div>
          {selectedInquiry.phone && <div><p className="mb-1 font-mono text-[9px] uppercase tracking-[0.1em] text-[#857a66]">Phone</p><p className="m-0 text-[12px] text-[#514b40]">{selectedInquiry.phone}</p></div>}
          <div><p className="mb-1 font-mono text-[9px] uppercase tracking-[0.1em] text-[#857a66]">Received</p><p className="m-0 text-[12px] text-[#514b40]">{new Date(selectedInquiry.createdAt).toLocaleString()}</p></div>
          <div><p className="mb-1 font-mono text-[9px] uppercase tracking-[0.1em] text-[#857a66]">Status</p><p className="m-0 text-[12px] capitalize text-[#514b40]">{selectedInquiry.status}</p></div>
        </div>
        <div className="border-t border-[#e1d8c6] pt-4">
          <p className="mb-2 font-mono text-[9px] uppercase tracking-[0.1em] text-[#857a66]">Message</p>
          <p className="m-0 whitespace-pre-wrap text-[12px] leading-[1.7] text-[#504b43]">{selectedInquiry.message || "—"}</p>
        </div>
        {selectedInquiry.details && Object.keys(selectedInquiry.details).length > 0 && <dl className="m-0 grid gap-2 border-t border-[#e1d8c6] pt-4">
          {Object.entries(selectedInquiry.details).filter(([, value]) => value).map(([key, value]) => <div className="grid grid-cols-[minmax(95px,auto)_1fr] gap-x-3 text-[11px] max-[500px]:grid-cols-1" key={key}>
            <dt className="text-[#827967]">{key}</dt>
            <dd className="m-0 break-words text-[#504b43]">{key === "headshotUrl" ? <a className="text-[#635434] hover:underline" href={String(value)} target="_blank" rel="noreferrer">View submitted photo ↗</a> : Array.isArray(value) ? value.join(", ") : String(value)}</dd>
          </div>)}
        </dl>}
        <section className="border-t border-[#e1d8c6] pt-4" aria-labelledby="inquiry-replies-heading">
          <div className="mb-3 flex items-center justify-between gap-3">
            <h3 className="m-0 font-mono text-[9px] uppercase tracking-[0.1em] text-[#857a66]" id="inquiry-replies-heading">Replies</h3>
            <span className="rounded-full bg-[#f0eee8] px-2 py-1 font-mono text-[9px] text-[#766f62]">{replies.filter((reply) => reply.status === "sent").length}</span>
          </div>
          {replyLoading ? <p className="m-0 text-[11px] text-[#77736a]" role="status">Loading replies…</p> : replies.length ? <ol className="m-0 grid max-h-56 list-none gap-2 overflow-y-auto p-0">
            {replies.map((reply) => <li className="rounded-sm border border-[#e8e2d5] bg-white px-3 py-2.5" key={reply.id}>
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2 border-b border-[#f0ece4] pb-2">
                <time className="inline-flex min-w-0 items-center gap-1.5 font-mono text-[9px] tabular-nums text-[#827967]" dateTime={reply.sentAt || reply.createdAt}>
                  <svg className="h-3 w-3 shrink-0 text-[#a28d61]" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true"><circle cx="8" cy="8" r="6" /><path d="M8 4.5V8l2.2 1.4" /></svg>
                  {new Date(reply.sentAt || reply.createdAt).toLocaleString()}
                </time>
                <span className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2 py-0.5 font-mono text-[8px] uppercase tracking-[0.08em] ${reply.status === "sent" ? "border-[#cfe3d3] bg-[#e8f4eb] text-[#356b45]" : reply.status === "failed" ? "border-[#e8cbc5] bg-[#fbedeb] text-[#a8392b]" : "border-[#e6d9bf] bg-[#fbf0d7] text-[#8a6a31]"}`}>
                  <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />{reply.status}
                </span>
              </div>
              <p className="m-0 whitespace-pre-wrap break-words text-[11px] leading-[1.6] text-[#504b43]">{reply.message}</p>
            </li>)}
          </ol> : !replyError && <p className="m-0 text-[11px] text-[#77736a]">No replies have been sent yet.</p>}
          {replyError && <p className="mt-2 text-[11px] text-[#a8392b]" role="alert">{replyError}</p>}
        </section>
        {replying && <form className="grid gap-2 border-t border-[#e1d8c6] pt-4" id="inquiry-reply-form" onSubmit={sendReply}>
          <label className="grid gap-2 font-mono text-[9px] uppercase tracking-[0.1em] text-[#857a66]" htmlFor="inquiry-reply-message">Reply message
            <textarea className="min-h-28 resize-y rounded-sm border border-[#d8d2c7] bg-white px-3 py-2 font-sans text-[12px] normal-case leading-[1.6] tracking-normal text-[#39362f] outline-none focus:border-[#ba944b] focus:ring-2 focus:ring-[#ba944b]/20" id="inquiry-reply-message" data-autofocus maxLength={5000} required value={replyMessage} onChange={(event) => setReplyMessage(event.target.value)} placeholder={`Write a reply to ${selectedInquiry.email}...`} />
          </label>
          <p className="m-0 text-right text-[9px] text-[#827967]">{replyMessage.length}/5000</p>
        </form>}
      </div>
    </GalleryModal>}
  </div>;
}
