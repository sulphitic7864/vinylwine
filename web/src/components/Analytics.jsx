import { useEffect } from "react";

export default function Analytics() {
  useEffect(() => {
    const id = import.meta.env.VITE_GA_ID || (import.meta.env.PROD ? "G-MEP4CVKY7J" : "");
    if (!id || document.querySelector("#vinyl-analytics")) return;
    const script = document.createElement("script");
    script.id = "vinyl-analytics";
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
    document.head.appendChild(script);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag() { window.dataLayer.push(arguments); };
    window.gtag("js", new Date());
    window.gtag("config", id);
    return () => script.remove();
  }, []);
  return null;
}
