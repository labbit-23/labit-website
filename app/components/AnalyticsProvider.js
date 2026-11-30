"use client";
// Fires page_view on load and client route changes, and tags tel:/WhatsApp link clicks. Renders nothing.
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { track } from "../lib/analytics";
import { pathExcluded } from "../lib/analyticsCore";

export function ViewItem({ itemType, itemCode }) {
  useEffect(() => { track("view_item", { item_type: itemType, item_code: itemCode || undefined }); }, [itemType, itemCode]);
  return null;
}

export default function AnalyticsProvider() {
  const pathname = usePathname();
  useEffect(() => {
    if (!pathname || pathExcluded(pathname)) return;
    track("page_view");
  }, [pathname]);
  useEffect(() => {
    function onClick(e) {
      try {
        const a = e.target && e.target.closest && e.target.closest("a[href]");
        if (!a) return;
        const href = a.getAttribute("href") || "";
        const source_page = window.location.pathname;
        if (href.startsWith("tel:")) track("call_click", { source_page });
        else if (/^https?:\/\/(wa\.me|api\.whatsapp\.com)\//.test(href)) track("whatsapp_click", { source_page });
      } catch { /* ignore */ }
    }
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);
  return null;
}
