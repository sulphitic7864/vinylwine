export default function Overview({ counts, setActive }) {
  const cards = [
    ["Pages managed", counts.pages, "pages", "Manage pages", "▤"],
    ["Gallery images", counts.gallery, "gallery", "Manage gallery", "▧"],
    ["Published events", counts.events, "events", "Manage events", "◷"],
    ["New inquiries", counts.inquiries, "inquiries", "Review inquiries", "✉"],
    ["Email subscribers", counts.subscribers, "subscribers", "Manage subscribers", "◎"]
  ];

  return <>
    <div className="relative isolate overflow-hidden rounded-sm border border-[#e3dccd] bg-[#eee9dc] px-8 py-8 shadow-[0_8px_24px_rgba(54,47,35,0.06)] max-[600px]:px-5 max-[600px]:py-6">
      <div className="pointer-events-none absolute -right-12 -top-24 h-64 w-64 rounded-full border border-[#c8b78f]/45" aria-hidden="true">
        <div className="absolute inset-5 rounded-full border border-[#c8b78f]/45" />
        <div className="absolute inset-[43%] rounded-full bg-[#ba944b]/25" />
      </div>
      <div className="relative z-10 flex items-center justify-between gap-6 max-[600px]:flex-col max-[600px]:items-start">
        <div>
          <p className="mb-2 font-mono text-[9px] uppercase tracking-[0.18em] text-[#9b875c]">YOUR SPACE, YOUR SOUND</p>
          <h1 className="mb-2 font-display text-[36px] font-normal leading-tight text-[#302b22] max-[600px]:text-[29px]">Welcome to Vinyl.</h1>
          <p className="m-0 max-w-[500px] text-xs leading-[1.8] text-[#6f695e]">Keep your pages, gallery, calendar, and guest messages up to date.</p>
        </div>
        <a href={import.meta.env.VITE_WEBSITE_URL || "http://localhost:5173"} target="_blank" rel="noreferrer" className="inline-flex min-h-11 shrink-0 cursor-pointer items-center justify-center gap-3 rounded-sm border border-[#25211a] bg-[#25211a] px-5 text-[10px] font-semibold uppercase tracking-[0.1em] text-white shadow-sm transition hover:border-[#ba944b] hover:bg-[#ba944b] hover:text-[#201c15] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#ba944b]">
          View live site <span aria-hidden="true">↗</span>
        </a>
      </div>
    </div>
    <div className="my-6 grid grid-cols-5 gap-3 max-[1100px]:grid-cols-3 max-[600px]:grid-cols-2 max-[600px]:gap-2">
      {cards.map(([label, count, view, action, icon]) => <button
        key={label}
        onClick={() => setActive(view)}
        className="group grid min-h-[145px] cursor-pointer grid-rows-[auto_1fr_auto] justify-items-start rounded-sm border border-[#e5dfd3] border-t-2 border-t-[#c3a265] bg-white p-4 text-left text-[#39362f] shadow-[0_3px_12px_rgba(57,54,47,0.045)] transition duration-200 hover:-translate-y-0.5 hover:border-[#c5aa76] hover:bg-[#fdfbf7] hover:shadow-[0_8px_20px_rgba(57,54,47,0.1)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ba944b] max-[600px]:min-h-[124px] max-[600px]:p-3"
      >
        <span className="flex w-full items-start justify-between gap-2">
          <span className="text-[11px] leading-relaxed text-[#77736a]">{label}</span>
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-[#e6dece] bg-[#faf7f0] font-mono text-[13px] text-[#9b875c] transition-colors group-hover:border-[#d3bd8e] group-hover:bg-[#f1eadb]">{icon}</span>
        </span>
        <strong className="self-center font-display text-[34px] font-normal leading-none text-[#302b22] max-[600px]:text-[29px]">{count}</strong>
        <span className="flex w-full items-center justify-between gap-2 border-t border-[#eee9df] pt-2.5 text-[9px] font-medium uppercase tracking-[0.06em] text-[#8a7956]">
          {action}<span className="text-[13px] transition-transform group-hover:translate-x-1" aria-hidden="true">→</span>
        </span>
      </button>)}
    </div>
    <div className="flex gap-4 rounded-sm border border-[#e3dccd] border-l-4 border-l-[#ba944b] bg-[#f7f4ed] p-6 shadow-[0_4px_16px_rgba(54,47,35,0.04)] max-[600px]:gap-3 max-[600px]:p-4">
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-[#dfd3b8] bg-white text-[#9b7638]" aria-hidden="true">
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 3 19 6v5c0 4.5-2.8 7.7-7 10-4.2-2.3-7-5.5-7-10V6l7-3Z" />
          <path d="m9 12 2 2 4-4" />
        </svg>
      </span>
      <div>
        <p className="mb-1.5 font-mono text-[9px] uppercase tracking-[0.16em] text-[#9b875c]">A QUICK REMINDER</p>
        <h2 className="mb-2 font-display text-[23px] font-normal leading-snug text-[#302b22] max-[600px]:text-xl">Small updates, big atmosphere.</h2>
        <p className="m-0 max-w-[760px] text-[12px] leading-[1.8] text-[#77736a]">Changes to your content and event listings appear on the website as soon as you save. Guest submissions and mailing-list consent are available only to signed-in administrators.</p>
      </div>
    </div>
  </>;
}
