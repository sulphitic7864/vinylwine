import { useEffect, useState } from "react";
import { apiRequest } from "../api.js";
import { pages } from "../content.js";

export function usePage(slug) {
  const [page, setPage] = useState(pages[slug]);
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true; 
    apiRequest(`/public/pages/${slug}`).then((remote) => {
      if (active) {
        setPage({ title: remote.title, metaDescription: remote.metaDescription, content: remote.content });
        setError("");
      }
    }).catch((cause) => { if (active) setError(cause.message); });
    return () => { active = false; };
  }, [slug]);
  return { page, error };
}
