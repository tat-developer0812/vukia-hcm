"use client";
import { createContext, useContext, type ReactNode } from "react";
import type { SeasonCampaign } from "@/lib/season-shared";

const SeasonContext = createContext<SeasonCampaign | null>(null);

export function SeasonProvider({ campaign, children }: { campaign: SeasonCampaign | null; children: ReactNode }) {
  return <SeasonContext.Provider value={campaign}>{children}</SeasonContext.Provider>;
}

export function useSeason(): SeasonCampaign | null {
  return useContext(SeasonContext);
}
