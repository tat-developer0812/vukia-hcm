"use client";
import { createContext, useContext, type ReactNode } from "react";
import { buildSite, type Site } from "@/lib/site-shared";

const SiteContext = createContext<Site>(buildSite(null));

export function SiteProvider({ site, children }: { site: Site; children: ReactNode }) {
  return <SiteContext.Provider value={site}>{children}</SiteContext.Provider>;
}

export function useSite(): Site {
  return useContext(SiteContext);
}
