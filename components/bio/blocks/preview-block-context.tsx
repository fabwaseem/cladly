"use client";

import { createContext, useContext } from "react";

const PreviewModeContext = createContext(false);

export function PreviewModeProvider({
  children,
  value = true,
}: {
  children: React.ReactNode;
  value?: boolean;
}) {
  return (
    <PreviewModeContext.Provider value={value}>{children}</PreviewModeContext.Provider>
  );
}

export function usePreviewMode() {
  return useContext(PreviewModeContext);
}
