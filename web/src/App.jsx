import { Route, Routes } from "react-router-dom";
import Analytics from "./components/Analytics.jsx";
import HomePage from "./pages/HomePage.jsx";
import ContactPage from "./pages/ContactPage.jsx";
import GalleryPage from "./pages/GalleryPage.jsx";
import WineClubPage from "./pages/WineClubPage.jsx";
import WineToursPage from "./pages/WineToursPage.jsx";
import EventsAndReservationsPage from "./pages/EventsAndReservationsPage.jsx";
import SelectorPage from "./pages/SelectorPage.jsx";
import CalendarPage from "./pages/CalendarPage.jsx";
import EventPage from "./pages/EventPage.jsx";
import PrivacyPage from "./pages/PrivacyPage.jsx";
import CmsPage from "./pages/CmsPage.jsx";
import NotFound from "./pages/NotFound.jsx";
import { galleryCollections } from "./siteData.js";

export default function App() {
  return <>
    <Analytics />
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/wine-club" element={<WineClubPage />} />
      <Route path="/wine-tours" element={<WineToursPage />} />
      <Route path="/gallery" element={<GalleryPage />} />
      {galleryCollections.map(({ slug }) => <Route key={slug} path={`/gallery/${slug}`} element={<GalleryPage collectionSlug={slug} />} />)}
      <Route path="/events-and-reservations" element={<EventsAndReservationsPage />} />
      <Route path="/contact-us" element={<ContactPage />} />
      <Route path="/events/*" element={<CalendarPage />} />
      <Route path="/event/:slug" element={<EventPage />} />
      <Route path="/selector-registration" element={<SelectorPage />} />
      <Route path="/privacy-policy" element={<PrivacyPage />} />
      <Route path="/:slug" element={<CmsPage />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  </>;
}
