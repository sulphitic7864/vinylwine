import assert from "node:assert/strict";
import test from "node:test";
import { defaultPages } from "../config/defaultPages.js";
import { pages } from "../../web/src/content.js";
import { getWineTourInquiryLabel, isWineTourButtonUrl, validateWineTours } from "../utils/wineTours.js";
import { getVisibleWineTrips, getWineTourOptionLabel } from "../../web/src/wineTours.js";

const defaultTrips = defaultPages.find((page) => page.slug === "wine-tours").content.trips;
const webTrips = pages["wine-tours"].content.trips;
const requestOrigin = "http://localhost:8080";
const clone = (value) => JSON.parse(JSON.stringify(value));

test("public and API fallbacks stay synchronized, including inquiry option labels", () => {
  assert.deepEqual(webTrips, defaultTrips);
  for (const [index, trip] of defaultTrips.entries()) {
    assert.equal(getWineTourOptionLabel(trip), getWineTourInquiryLabel(webTrips[index]));
  }
});

test("validates the seeded trips and formats inquiry options from trip content", () => {
  const result = validateWineTours(defaultTrips, requestOrigin);
  assert.equal(result.error, undefined);
  assert.equal(result.value.length, 4);
  assert.equal(
    getWineTourInquiryLabel(result.value[0]),
    "The Pressing: Champagne, Burgundy & Bordeaux, September 27 to October 7, 2027 · 10 nights · 3 regions. — Reserve Now"
  );
  assert.deepEqual(result.value[0].itinerary.map((stop) => stop.stop), ["Champagne", "Burgundy", "Bordeaux"]);
});

test("hidden trips are excluded while sold-out trips remain available for inquiries", () => {
  const trips = clone(defaultTrips);
  trips[0].visible = false;
  trips[1].status = "sold-out";
  const visibleTrips = getVisibleWineTrips(trips);
  assert.equal(visibleTrips.length, 3);
  assert.equal(visibleTrips.some((trip) => trip.id === trips[0].id), false);
  assert.equal(visibleTrips.find((trip) => trip.id === trips[1].id).status, "sold-out");
});

test("rejects duplicated trip IDs and unsafe action links", () => {
  const duplicate = clone(defaultTrips);
  duplicate[1].id = duplicate[0].id;
  assert.match(validateWineTours(duplicate, requestOrigin).error, /unique ID/);

  const unsafeLink = clone(defaultTrips);
  unsafeLink[0].buttonLink = "javascript:alert(1)";
  assert.match(validateWineTours(unsafeLink, requestOrigin).error, /button links/);
  assert.equal(isWineTourButtonUrl("javascript:alert(1)"), false);
  assert.equal(isWineTourButtonUrl("#tour-details"), true);
});

test("accepts uploaded photos only from the API uploads path over the request origin", () => {
  const uploadedPhoto = clone(defaultTrips);
  uploadedPhoto[0].photo = `${requestOrigin}/uploads/trip-photo.webp`;
  assert.equal(validateWineTours(uploadedPhoto, requestOrigin).error, undefined);

  uploadedPhoto[0].photo = "http://other.example/uploads/trip-photo.webp";
  assert.match(validateWineTours(uploadedPhoto, requestOrigin).error, /photo must use HTTPS/);
});
