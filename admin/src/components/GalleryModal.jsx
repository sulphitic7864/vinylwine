import { AdminModal } from "./AdminModal.jsx";

export { AdminModal };
export const GalleryModal = AdminModal;

export function GalleryUploadIcon() {
  return <svg className="h-5 w-5 text-[#9b7638]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 15.5V4m0 0L7.5 8.5M12 4l4.5 4.5" />
    <path d="M5 14.5v4A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5v-4" />
  </svg>;
}
