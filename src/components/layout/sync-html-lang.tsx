"use client";

import { useEffect } from "react";

// Root-layouten (src/app/layout.tsx) äger <html> och delas med admin/studio,
// så den kan inte läsa [lng]-parametern direkt — syncar lang-attributet
// härifrån istället.
export function SyncHtmlLang({ lng }: { lng: string }) {
  useEffect(() => {
    document.documentElement.lang = lng;
  }, [lng]);
  return null;
}
