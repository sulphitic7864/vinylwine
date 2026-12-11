import { useEffect, useState } from "react";
import { apiRequest, fallbackEvents } from "../api.js";

export function useEvents() {
  const [events, setEvents] = useState(fallbackEvents);
  const [error, setError] = useState("");
  useEffect(() => {
    apiRequest("/public/events").then(setEvents).catch((cause) => setError(cause.message));
  }, []);
  return { events, error };
}
