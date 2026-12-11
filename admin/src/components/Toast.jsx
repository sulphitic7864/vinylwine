export default function Toast({ notification, onDismiss }) {
  if (!notification) return null;
  const isError = notification.type === "error";
  const isInfo = notification.type === "info";
  const tone = isError
    ? "border-[#e8c9c1] bg-[#fff4f1] text-[#8c3328]"
    : isInfo
      ? "border-[#dfd3b8] bg-[#fbf7eb] text-[#69522b]"
      : "border-[#c9dfce] bg-[#eff8f1] text-[#33573b]";

  return <div className={`fixed right-5 top-5 z-[200] flex w-[min(420px,90vw)] items-start gap-3 rounded-sm border px-4 py-3.5 shadow-[0_12px_35px_rgba(25,23,20,0.2)] ${tone}`} role={isError ? "alert" : "status"} aria-live={isError ? "assertive" : "polite"}>
    <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full border border-current font-mono text-[11px] font-bold" aria-hidden="true">{isError ? "!" : isInfo ? "i" : "✓"}</span>
    <p className="m-0 flex-1 pt-0.5 text-[12px] leading-[1.6]">{notification.message}</p>
    <button className="grid h-6 w-6 shrink-0 cursor-pointer place-items-center border-0 bg-transparent text-base opacity-70 transition hover:opacity-100" type="button" aria-label="Dismiss notification" onClick={onDismiss}>×</button>
  </div>;
}
