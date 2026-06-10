"use client";

import { createContext, useContext } from "react";

import type { ProfileDto } from "@/lib/api/types";

const DashboardProfileContext = createContext<ProfileDto | null>(null);

export function DashboardProfileProvider({
  profile,
  children,
}: {
  profile: ProfileDto;
  children: React.ReactNode;
}) {
  return (
    <DashboardProfileContext.Provider value={profile}>
      {children}
    </DashboardProfileContext.Provider>
  );
}

export function useDashboardProfile() {
  const profile = useContext(DashboardProfileContext);
  if (!profile) {
    throw new Error("useDashboardProfile must be used within DashboardProfileProvider");
  }
  return profile;
}
