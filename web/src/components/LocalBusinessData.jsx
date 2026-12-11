import { image } from "../siteData.js";

export default function LocalBusinessData() {
  const data = {
    "@context": "https://schema.org",
    "@type": "WineBar",
    name: "Vinyl Wine Bar & Shop",
    url: "https://sipspinsavor.com/",
    image: image.hero,
    email: "team@sipspinsavor.com",
    address: {
      "@type": "PostalAddress",
      streetAddress: "2350 Saratoga St #166",
      addressLocality: "Alameda",
      addressRegion: "CA",
      postalCode: "94501",
      addressCountry: "US"
    },
    openingHoursSpecification: [
      { "@type": "OpeningHoursSpecification", dayOfWeek: "Tuesday", opens: "17:00", closes: "21:00" },
      { "@type": "OpeningHoursSpecification", dayOfWeek: "Wednesday", opens: "17:00", closes: "21:00" },
      { "@type": "OpeningHoursSpecification", dayOfWeek: "Thursday", opens: "17:00", closes: "21:00" },
      { "@type": "OpeningHoursSpecification", dayOfWeek: "Friday", opens: "16:00", closes: "23:00" },
      { "@type": "OpeningHoursSpecification", dayOfWeek: "Saturday", opens: "14:00", closes: "23:00" },
      { "@type": "OpeningHoursSpecification", dayOfWeek: "Sunday", opens: "13:00", closes: "21:00" }
    ],
    sameAs: ["https://www.instagram.com/vinylwinebar", "https://www.facebook.com/vinylwinebar", "https://www.threads.com/@vinylwinebar"]
  };
  return <script type="application/ld+json">{JSON.stringify(data)}</script>;
}
