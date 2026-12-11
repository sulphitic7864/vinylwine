import { useState } from "react";

export function RecordsTableIcon({ name }) {
  const paths = {
    columns: <><path d="M4 5h4v14H4zM10 5h4v14h-4zM16 5h4v14h-4z" /></>,
    filters: <path d="M4 5h16l-6.5 7.2v5.3l-3 1.5v-6.8L4 5Z" />,
    density: <><path d="M5 6h14M5 12h14M5 18h14" /><circle cx="7" cy="6" r=".7" fill="currentColor" /><circle cx="7" cy="12" r=".7" fill="currentColor" /><circle cx="7" cy="18" r=".7" fill="currentColor" /></>,
    export: <><path d="M12 3v12m0 0 4-4m-4 4-4-4" /><path d="M5 17v4h14v-4" /></>,
    search: <><circle cx="10.8" cy="10.8" r="6.3" /><path d="m15.5 15.5 4 4" /></>
  };
  return <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

export function RecordsToolbar({
  columns,
  visibleColumns,
  onColumnToggle,
  onShowAllColumns,
  filterCount,
  filterControls,
  onClearFilters,
  density,
  onDensityChange,
  search,
  onSearchChange,
  onExport,
  canExport = true,
  fixedColumnsLabel
}) {
  const [openMenu, setOpenMenu] = useState("");
  const toolbarButtonClass = "inline-flex min-h-9 cursor-pointer items-center gap-2 rounded-sm border border-transparent px-2.5 text-[10px] font-semibold capitalize text-[#715c36] transition hover:bg-[#f5f1e8] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ba944b]";
  const dropdownClass = "absolute left-0 top-full z-30 mt-2 rounded-sm border border-[#e1d8c6] bg-white p-3 shadow-[0_12px_30px_rgba(37,33,26,0.16)]";
  const toggleMenu = (name) => setOpenMenu((current) => current === name ? "" : name);

  return <div className="relative z-20 flex flex-wrap items-center justify-between gap-3 border-b border-[#ebe5d9] bg-white px-5 py-3 max-[600px]:px-3">
    <div className="flex flex-wrap items-center gap-1">
      <div className="relative">
        <button className={`${toolbarButtonClass} ${openMenu === "columns" ? "bg-[#f5f1e8]" : ""}`} type="button" aria-expanded={openMenu === "columns"} aria-controls="records-columns-menu" onClick={() => toggleMenu("columns")}>
          <RecordsTableIcon name="columns" /> Columns
        </button>
        {openMenu === "columns" && <div className={`${dropdownClass} w-56`} id="records-columns-menu" role="region" aria-label="Choose table columns">
          <div className="mb-2 flex items-center justify-between border-b border-[#eee9df] pb-2">
            <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-[#857a66]">Visible columns</span>
            <button className="cursor-pointer border-0 bg-transparent text-[9px] font-semibold capitalize text-[#8a6a31] hover:text-[#5b4724]" type="button" onClick={onShowAllColumns}>Show all</button>
          </div>
          <div className="grid gap-1.5">
            {columns.map(({ heading, key }) => <label className="flex cursor-pointer items-center gap-2 rounded-sm px-1.5 py-1 text-[11px] text-[#514b40] hover:bg-[#faf7f0]" key={key}>
              <input className="cursor-pointer accent-[#ba944b]" type="checkbox" checked={visibleColumns[key]} onChange={(event) => onColumnToggle(key, event.target.checked)} />
              {heading}
            </label>)}
            {fixedColumnsLabel && <span className="border-t border-[#eee9df] pt-2 text-[10px] text-[#8a8377]">{fixedColumnsLabel}</span>}
          </div>
        </div>}
      </div>
      <div className="relative">
        <button className={`${toolbarButtonClass} ${openMenu === "filters" ? "bg-[#f5f1e8]" : ""}`} type="button" aria-expanded={openMenu === "filters"} aria-controls="records-filters-menu" onClick={() => toggleMenu("filters")}>
          <RecordsTableIcon name="filters" /> Filters
          {filterCount > 0 && <span className="grid h-4 min-w-4 place-items-center rounded-full bg-[#ba944b] px-1 text-[9px] text-white">{filterCount}</span>}
        </button>
        {openMenu === "filters" && <div className={`${dropdownClass} w-[min(280px,80vw)]`} id="records-filters-menu" role="region" aria-label="Filter records">
          <p className="mb-3 border-b border-[#eee9df] pb-2 font-mono text-[9px] uppercase tracking-[0.1em] text-[#857a66]">Filter records</p>
          <div className="grid gap-3">{filterControls}</div>
          <button className="mt-3 cursor-pointer border-0 bg-transparent p-0 text-[10px] font-semibold capitalize text-[#8a6a31] hover:text-[#5b4724] disabled:cursor-not-allowed disabled:opacity-40" type="button" onClick={onClearFilters} disabled={!filterCount}>Clear filters</button>
        </div>}
      </div>
      <div className="relative">
        <button className={`${toolbarButtonClass} ${openMenu === "density" ? "bg-[#f5f1e8]" : ""}`} type="button" aria-expanded={openMenu === "density"} aria-controls="records-density-menu" onClick={() => toggleMenu("density")}>
          <RecordsTableIcon name="density" /> Density
        </button>
        {openMenu === "density" && <div className={`${dropdownClass} w-44`} id="records-density-menu" role="group" aria-label="Row density">
          <p className="mb-2 border-b border-[#eee9df] pb-2 font-mono text-[9px] uppercase tracking-[0.1em] text-[#857a66]">Row density</p>
          {["compact", "standard", "comfortable"].map((option) => <button className={`mb-1 flex w-full cursor-pointer items-center justify-between rounded-sm border-0 px-2 py-1.5 text-left text-[11px] capitalize transition-colors ${density === option ? "bg-[#f5f1e8] font-semibold text-[#69522b]" : "bg-transparent text-[#514b40] hover:bg-[#faf7f0]"}`} type="button" aria-pressed={density === option} key={option} onClick={() => { onDensityChange(option); setOpenMenu(""); }}>
            {option}{density === option && <span aria-hidden="true">✓</span>}
          </button>)}
        </div>}
      </div>
      <button className={`${toolbarButtonClass} disabled:cursor-not-allowed disabled:opacity-40`} type="button" onClick={onExport} disabled={!canExport} title="Export filtered records as CSV">
        <RecordsTableIcon name="export" /> Export
      </button>
    </div>
    <label className="relative ml-auto flex min-h-10 w-[min(270px,32vw)] min-w-[190px] items-center gap-2.5 rounded-sm border border-[#d8d2c7] bg-white px-3 text-[#857a66] transition focus-within:border-[#ba944b] focus-within:ring-2 focus-within:ring-[#ba944b]/20 max-[700px]:ml-0 max-[700px]:w-full">
      <RecordsTableIcon name="search" />
      <input className="w-full border-0 bg-transparent p-0 text-[11px] text-[#39362f] outline-none placeholder:text-[#9b9589] focus:ring-0" type="search" aria-label="Search records" placeholder="Search records" value={search} onChange={(event) => onSearchChange(event.target.value)} />
    </label>
  </div>;
}

export function RecordsPagination({ total, rowsPerPage, page, onRowsPerPageChange, onPageChange }) {
  const pageCount = Math.max(1, Math.ceil(total / rowsPerPage));
  const currentPage = Math.min(page, pageCount - 1);
  const firstRow = total ? currentPage * rowsPerPage + 1 : 0;
  const lastRow = Math.min((currentPage + 1) * rowsPerPage, total);

  return <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#ebe5d9] bg-white px-5 py-3.5 text-[11px] text-[#514b40] max-[600px]:px-3">
    <label className="flex items-center gap-2">
      Rows per page
      <select className="cursor-pointer border-0 bg-transparent py-1 pl-1 pr-5 text-[11px] font-medium text-[#39362f] focus:outline-none focus:ring-0" value={rowsPerPage} onChange={(event) => onRowsPerPageChange(Number(event.target.value))}>
        {[5, 10, 20, 50].map((size) => <option value={size} key={size}>{size}</option>)}
      </select>
    </label>
    <div className="flex items-center gap-4">
      <span aria-live="polite">{firstRow}–{lastRow} of {total}</span>
      <button className="grid h-8 w-8 cursor-pointer place-items-center rounded-sm border border-transparent text-lg text-[#514b40] transition hover:bg-[#f5f1e8] disabled:cursor-not-allowed disabled:text-[#c7c1b6]" type="button" aria-label="Previous page" disabled={currentPage === 0} onClick={() => onPageChange(currentPage - 1)}>‹</button>
      <button className="grid h-8 w-8 cursor-pointer place-items-center rounded-sm border border-transparent text-lg text-[#514b40] transition hover:bg-[#f5f1e8] disabled:cursor-not-allowed disabled:text-[#c7c1b6]" type="button" aria-label="Next page" disabled={currentPage >= pageCount - 1} onClick={() => onPageChange(currentPage + 1)}>›</button>
    </div>
  </div>;
}

export function downloadCsv(filename, columns, rows, getValue) {
  const escapeCsv = (value) => {
    let text = String(value ?? "");
    if (/^[\u0000-\u0020]*[=+\-@]/.test(text)) text = `'${text}`;
    return `"${text.replace(/"/g, '""')}"`;
  };
  const csvRows = [
    columns.map(({ heading }) => heading),
    ...rows.map((row) => columns.map(({ key }) => getValue(row, key)))
  ];
  const blob = new Blob([`\uFEFF${csvRows.map((row) => row.map(escapeCsv).join(",")).join("\r\n")}`], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
