import { useEffect, useRef } from "react";

export function AdminModal({ title, onClose, children, footer, closeOnBackdrop = true, wide = false }) {
  const dialogRef = useRef(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  useEffect(() => {
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const focusable = () => Array.from(dialogRef.current?.querySelectorAll("button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled)") || []);
    (dialogRef.current?.querySelector("[data-autofocus]") || focusable()[0])?.focus();
    function handleKeyDown(event) {
      if (event.key === "Escape") {
        event.preventDefault();
        onCloseRef.current();
        return;
      }
      if (event.key !== "Tab") return;
      const elements = focusable();
      if (!elements.length) return;
      if (event.shiftKey && document.activeElement === elements[0]) {
        event.preventDefault();
        elements[elements.length - 1].focus();
      } else if (!event.shiftKey && document.activeElement === elements[elements.length - 1]) {
        event.preventDefault();
        elements[0].focus();
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
      if (previousFocus instanceof HTMLElement) previousFocus.focus();
    };
  }, []);

  return <div className="fixed inset-0 z-[100] grid place-items-center overflow-y-auto bg-[#191714]/70 p-4 backdrop-blur-[2px]" onMouseDown={(event) => {
    if (closeOnBackdrop && event.target === event.currentTarget) onClose();
  }}>
    <section ref={dialogRef} className={`my-auto flex max-h-[90vh] w-full ${wide ? "max-w-[900px]" : "max-w-[620px]"} flex-col overflow-hidden rounded-md border border-[#cdbb92] bg-[#f7f3e8] shadow-[0_24px_70px_rgba(0,0,0,0.32)]`} role="dialog" aria-modal="true" aria-labelledby="admin-modal-title">
      <header className="flex shrink-0 items-center justify-between gap-4 border-b border-[#e1d8c6] border-t-2 border-t-[#ba944b] px-6 py-4 max-[500px]:px-4">
        <h2 className="m-0 font-display text-[25px] font-normal text-[#302b22]" id="admin-modal-title">{title}</h2>
        <button className="grid h-9 w-9 cursor-pointer place-items-center border border-[#d5c9b2] bg-white text-lg text-[#514b40] transition-colors hover:bg-[#eee8da]" type="button" aria-label="Close dialog" onClick={onClose}>×</button>
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
      {footer && <footer className="shrink-0 border-t border-[#e1d8c6] bg-[#f7f3e8] px-6 py-4 max-[500px]:px-4">{footer}</footer>}
    </section>
  </div>;
}
