export const image = {
  hero: "https://sipspinsavor.com/wp-content/themes/vinyl-theme/images/hero-cheers.webp",
  logo: "/vinyl-logo-gold.webp",
  system: "https://sipspinsavor.com/wp-content/themes/vinyl-theme/images/kenwood-speaker.webp",
  crowd: "https://sipspinsavor.com/wp-content/themes/vinyl-theme/images/gallery-patron.webp",
  wines: "https://sipspinsavor.com/wp-content/themes/vinyl-theme/images/gallery-wines.webp",
  pour: "https://sipspinsavor.com/wp-content/themes/vinyl-theme/images/gallery-pour.webp",
  bubbles: "https://sipspinsavor.com/wp-content/themes/vinyl-theme/images/wine-tour-pour.webp",
  privateEvent: "https://sipspinsavor.com/wp-content/themes/vinyl-theme/images/food-tostada.webp",
  newsletter: "https://sipspinsavor.com/wp-content/uploads/2025/06/Hero-img-1-scaled.jpg"
};
export const defaultGallerySections = [
  {
    title: "Wine Tours",
    images: [
      { id: "wine-tours-wines", src: image.wines, alt: "A selection of wines at Vinyl" },
      { id: "wine-tours-bubbles", src: image.bubbles, alt: "A glass of wine poured for a tasting" },
      { id: "wine-tours-pour", src: image.pour, alt: "Wine being poured at the bar" },
      { id: "wine-tours-bottles", src: "https://sipspinsavor.com/wp-content/uploads/2025/03/bar-bouteilles-min-1-scaled.jpg?gallery=1", alt: "Bottles displayed behind the bar" },
      { id: "wine-tours-music", src: "https://sipspinsavor.com/wp-content/uploads/2025/03/DSC00784-scaled-1.jpg?gallery=1", alt: "Wine and music at Vinyl" }
    ]
  },
  {
    title: "Club Atmosphere",
    images: [
      { id: "club-atmosphere-guests", src: image.crowd, alt: "Guests enjoying an evening at Vinyl Wine Bar" },
      { id: "club-atmosphere-speakers", src: image.system, alt: "The listening room's vintage speaker system" },
      { id: "club-atmosphere-food", src: image.privateEvent, alt: "A dish served at Vinyl Wine Bar" },
      { id: "club-atmosphere-interior", src: `${image.newsletter}?gallery=1`, alt: "Inside Vinyl Wine Bar" },
      { id: "club-atmosphere-rooftop", src: "https://sipspinsavor.com/wp-content/uploads/2025/06/vinyl-wine-bar-rooftop-image-3.png?gallery=1", alt: "The Vinyl Wine Bar rooftop" },
      { id: "club-atmosphere-gathering", src: "https://sipspinsavor.com/wp-content/uploads/2025/06/vinyl-wine-bar-rooftop-image-2.png?gallery=1", alt: "A rooftop gathering at Vinyl" },
      { id: "club-atmosphere-detail", src: "https://sipspinsavor.com/wp-content/uploads/2025/06/Body-3-1-1-scaled.jpg?gallery=1", alt: "A detail from the Vinyl Wine Bar space" }
    ]
  }
];
export const galleryCollections = [
  {
    slug: "wine-tour-photos",
    title: "Wine Tour Photos",
    sectionTitle: "Wine Tours",
    description: "A look at the bottles, pours, and places that make every wine tour memorable."
  },
  {
    slug: "club-atmosphere",
    title: "Club Atmosphere",
    sectionTitle: "Club Atmosphere",
    description: "The room, the records, and the people who make Vinyl feel like home."
  }
];
export const inquirySubmitClass = "button [min-height:48px] [display:inline-flex] [align-items:center] [justify-content:center] [gap:24px] [padding:0_21px] [border:1px_solid_transparent] [text-decoration:none] [font:500_14px_var(--club-sans)] [letter-spacing:.12em] [text-transform:uppercase] [cursor:pointer] [transition:background_.2s,_color_.2s,_border-color_.2s] [&_span]:[font-size:15px] [&:disabled]:[opacity:.6] [&:disabled]:[cursor:wait] button-dark [background:var(--ink)] [color:#f5f2ec8c] [&:hover]:[background:#ba7517] [&:hover]:[color:#171512]";
export const hours = [
  ["Monday", "CLOSED"], ["Tuesday", "5pm to 9pm"], ["Wednesday", "5pm to 9pm"],
  ["Thursday", "5pm to 9pm"], ["Friday", "4pm to 11pm"], ["Saturday", "2pm to 11pm"], ["Sunday", "1pm to 9pm"]
];
export const navigation = [
  ["WINE CLUB", "/wine-club/"], ["WINE TOURS", "/wine-tours"], ["GALLERY", "/gallery/"], ["HOST YOUR EVENT", "/events-and-reservations/"], ["CONTACT US", "/contact-us"]
];
export const choiceGroupClass = "choice-group my-4 min-w-0 rounded-sm border border-[#d6d0c4] bg-[#faf8f3] px-4 pb-3 pt-2 [&_legend]:px-2 [&_legend]:font-mono [&_legend]:text-[10px] [&_legend]:uppercase [&_legend]:tracking-[.1em] [&_legend]:text-[#514a3c] [&_label]:my-0 [&_label]:grid [&_label]:grid-cols-[18px_minmax(0,1fr)] [&_label]:items-start [&_label]:gap-3 [&_label]:rounded-sm [&_label]:px-2 [&_label]:py-3 [&_label]:font-normal [&_label]:leading-[1.55] [&_label]:transition-colors [&_label:hover]:bg-[#f0ece3] [&_label>input]:mt-1 [&_label>input]:h-4 [&_label>input]:w-4 [&_label>input]:min-h-4 [&_label>input]:shrink-0 [&_label>input]:p-0 [&_label>input]:accent-[#786038] [&_label>input]:cursor-pointer [&_label>span]:min-w-0 [&_label>span]:text-[11px] [&_label>span]:leading-[1.6]";
