export const defaultGallerySections = [
  {
    title: "Wine Tours",
    images: [
      { id: "wine-tours-wines", src: "https://sipspinsavor.com/wp-content/themes/vinyl-theme/images/gallery-wines.webp", alt: "A selection of wines at Vinyl" },
      { id: "wine-tours-bubbles", src: "https://sipspinsavor.com/wp-content/themes/vinyl-theme/images/wine-tour-pour.webp", alt: "A glass of wine poured for a tasting" },
      { id: "wine-tours-pour", src: "https://sipspinsavor.com/wp-content/themes/vinyl-theme/images/gallery-pour.webp", alt: "Wine being poured at the bar" },
      { id: "wine-tours-bottles", src: "https://sipspinsavor.com/wp-content/uploads/2025/03/bar-bouteilles-min-1-scaled.jpg?gallery=1", alt: "Bottles displayed behind the bar" },
      { id: "wine-tours-music", src: "https://sipspinsavor.com/wp-content/uploads/2025/03/DSC00784-scaled-1.jpg?gallery=1", alt: "Wine and music at Vinyl" }
    ]
  },
  {
    title: "Club Atmosphere",
    images: [
      { id: "club-atmosphere-guests", src: "https://sipspinsavor.com/wp-content/themes/vinyl-theme/images/gallery-patron.webp", alt: "Guests enjoying an evening at Vinyl Wine Bar" },
      { id: "club-atmosphere-speakers", src: "https://sipspinsavor.com/wp-content/themes/vinyl-theme/images/kenwood-speaker.webp", alt: "The listening room's vintage speaker system" },
      { id: "club-atmosphere-food", src: "https://sipspinsavor.com/wp-content/themes/vinyl-theme/images/food-tostada.webp", alt: "A dish served at Vinyl Wine Bar" },
      { id: "club-atmosphere-interior", src: "https://sipspinsavor.com/wp-content/uploads/2025/06/Hero-img-1-scaled.jpg?gallery=1", alt: "Inside Vinyl Wine Bar" },
      { id: "club-atmosphere-rooftop", src: "https://sipspinsavor.com/wp-content/uploads/2025/06/vinyl-wine-bar-rooftop-image-3.png?gallery=1", alt: "The Vinyl Wine Bar rooftop" },
      { id: "club-atmosphere-gathering", src: "https://sipspinsavor.com/wp-content/uploads/2025/06/vinyl-wine-bar-rooftop-image-2.png?gallery=1", alt: "A rooftop gathering at Vinyl" },
      { id: "club-atmosphere-detail", src: "https://sipspinsavor.com/wp-content/uploads/2025/06/Body-3-1-1-scaled.jpg?gallery=1", alt: "A detail from the Vinyl Wine Bar space" }
    ]
  }
];

export const defaultPages = [
  {
    slug: "home",
    title: "Vinyl Wine Bar & Shop · Come for the Wine, Stay for the Vibe",
    metaDescription: "A lo-fi listening wine bar in Alameda, California. Come for the wine, stay for the vibe.",
    content: {
      eyebrow: "Alameda Point, California",
      headline: "Vinyl",
      subheadline: "Wine Bar & Shop",
      intro: "A lo-fi listening bar centered on small-producer wine and a vinyl-only music program played on vintage 1979 Kenwood Kabuki speakers imported from Japan.",
      aboutHeading: "We Don't Do Ordinary",
      aboutText: "At Vinyl, we don't do ordinary. Our selection champions small and micro producers with a deep emphasis on Old World wines where ancient soils and generations of tradition shape every bottle. We reach into the New World too, always seeking out passionate winemakers who honor the terroir and let the land speak for itself.",
      heroImage: "https://sipspinsavor.com/wp-content/themes/vinyl-theme/images/hero-cheers.webp",
      navigation: "WINE CLUB|/wine-club/\nWINE TOURS|/wine-tours\nGALLERY|/gallery/\nHOST YOUR EVENT|/events-and-reservations/\nCONTACT US|/contact-us",
      footerNavigation: "Selector Registration|/selector-registration/"
    }
  },
  {
    slug: "wine-club",
    title: "Wine Club · Vinyl Wine Bar & Shop",
    metaDescription: "Join the Vinyl Wine Club for curated small-producer wines, complimentary tastings, member-only events, and monthly pickup parties.",
    content: {
      eyebrow: "VINYL WINE CLUB",
      headline: "Become a Member",
      intro: "Two tiers built around wine, access, and community. Your bottles ship every month.",
      image: "https://sipspinsavor.com/wp-content/themes/vinyl-theme/images/gallery-wines.webp"
    }
  },
  {
    slug: "wine-tours",
    title: "Wine Tours · Vinyl Wine Bar & Shop",
    metaDescription: "Small-group wine tours led by Vinyl's founder and sommelier. Private tastings, five-star stays, and insider access.",
    content: {
      eyebrow: "VINYL COMMUNITY",
      headline: "Vinyl Wine Tours",
      intro: "Small-group wine tours led by Vinyl's founder and sommelier. Private tastings, 5-star stays, and access most travelers never get. France 2027, more to come.",
      exploreButtonText: "Explore France 2027",
      exploreButtonLink: "#tour-details",
      requestInfoButtonText: "Request info",
      requestInfoButtonLink: "#inquire",
      image: "https://sipspinsavor.com/wp-content/themes/vinyl-theme/images/kenwood-speaker.webp",
      trips: [
        {
          id: "the-pressing-2027",
          title: "The Pressing: Champagne, Burgundy & Bordeaux.",
          dateLabel: "September 27 to October 7, 2027 · 10 nights · 3 regions.",
          description: "This isn't a typical group tour. It's Vinyl in France. The ease, the quality, the people who make it feel right, now set against some of the world's greatest wine regions. Private tastings, exceptional meals, 5-star boutique stays, and seamless logistics so you can simply show up and enjoy.\n\nYou'll be guided the whole way by our in-house Sommelier and Founder Chamaine. Along the way we'll be joined by a few special industry friends who open doors most people never get to walk through.",
          itinerary: [
            { stop: "Champagne", dates: "September 27 to 30", nights: "3" },
            { stop: "Burgundy", dates: "September 30 to October 3", nights: "3" },
            { stop: "Bordeaux", dates: "October 3 to 7", nights: "4" }
          ],
          highlights: ["Immersive", "Curated", "Intentional", "5-Star", "All-Inclusive"],
          included: [],
          price: "",
          photo: "https://sipspinsavor.com/wp-content/themes/vinyl-theme/images/wine-tour-pour.webp",
          photoAlt: "A sparkling wine being poured",
          status: "reserve",
          buttonText: "Reserve Now",
          buttonLink: "#inquire",
          infoButtonText: "Request Trip Information",
          infoButtonLink: "#inquire",
          visible: true
        },
        {
          id: "lombardy-piedmont-2027",
          title: "Lombardy & Piedmont, Italy",
          dateLabel: "2027 · Details coming soon",
          description: "",
          itinerary: [],
          highlights: [],
          included: [],
          price: "",
          photo: "https://sipspinsavor.com/wp-content/themes/vinyl-theme/images/gallery-wines.webp",
          photoAlt: "A selection of wines at Vinyl",
          status: "waitlist",
          buttonText: "Join the Waitlist",
          buttonLink: "#inquire",
          infoButtonText: "Request Trip Information",
          infoButtonLink: "#inquire",
          visible: true
        },
        {
          id: "loire-cognac-bordeaux-2027",
          title: "Loire, Cognac & Bordeaux",
          dateLabel: "September 1–7, 2027 · 7 days",
          description: "",
          itinerary: [],
          highlights: [],
          included: [],
          price: "",
          photo: "https://sipspinsavor.com/wp-content/themes/vinyl-theme/images/gallery-pour.webp",
          photoAlt: "Wine being poured at the bar",
          status: "waitlist",
          buttonText: "Join the Waitlist",
          buttonLink: "#inquire",
          infoButtonText: "Request Trip Information",
          infoButtonLink: "#inquire",
          visible: true
        },
        {
          id: "rhone-avignon-provence-2027",
          title: "Côtes du Rhône, Avignon & Provence",
          dateLabel: "April 12–19, 2027 · 8 days",
          description: "",
          itinerary: [],
          highlights: [],
          included: [],
          price: "",
          photo: "https://sipspinsavor.com/wp-content/themes/vinyl-theme/images/gallery-wines.webp",
          photoAlt: "Wine bottles at a tasting",
          status: "waitlist",
          buttonText: "Join the Waitlist",
          buttonLink: "#inquire",
          infoButtonText: "Request Trip Information",
          infoButtonLink: "#inquire",
          visible: true
        }
      ]
    }
  },
  {
    slug: "gallery",
    title: "Gallery · Vinyl Wine Bar & Shop",
    metaDescription: "A look inside Vinyl Wine Bar & Shop in Alameda: good wine, vinyl records, and time well spent.",
    content: { gallerySections: defaultGallerySections }
  },
  {
    slug: "events-and-reservations",
    title: "Private Events · Vinyl Wine Bar & Shop",
    metaDescription: "Host a private event at Vinyl Wine Bar in Alameda, California.",
    content: {
      eyebrow: "VINYL WINE BAR & SHOP",
      headline: "Events & Reservations",
      intro: "At Vinyl, we cherish the art of slowing down and savoring life's finer moments. Our cozy space is designed for intimate gatherings where wine and music intertwine.",
      image: "https://sipspinsavor.com/wp-content/themes/vinyl-theme/images/food-tostada.webp"
    }
  },
  {
    slug: "contact-us",
    title: "Contact Us · Vinyl Wine Bar & Shop",
    metaDescription: "Contact Vinyl Wine Bar & Shop in Alameda, California.",
    content: {
      eyebrow: "Vinyl Wine Bar & Shop",
      headline: "Get in Touch",
      intro: "We’d love to hear from you — whether it’s a question, a reservation, or just to say hello.",
      contactEmail: "team@sipspinsavor.com",
      contactPhone: "",
      instagramUrl: "https://www.instagram.com/vinylwinebar",
      facebookUrl: "https://www.facebook.com/vinylwinebar",
      youtubeUrl: "",
      tiktokUrl: "",
      threadsUrl: "https://www.threads.com/@vinylwinebar"
    }
  },
  {
    slug: "selector-registration",
    title: "Selector Registration · Vinyl Wine Bar & Shop",
    metaDescription: "Get in touch with Vinyl about playing a selector set at our listening bar.",
    content: {
      eyebrow: "VINYL WINE BAR & SHOP",
      headline: "Welcome Selectors",
      intro: "Complete this form to be considered for a booking at Vinyl. We review every submission and will be in touch when the right night comes up."
    }
  }
];
