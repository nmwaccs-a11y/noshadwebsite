"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import { contentModel, type SiteContent } from "@/lib/content";

const ContentContext = createContext<ReturnType<typeof contentModel> | null>(null);

export function WebsiteContent({ value, children }: { value: SiteContent; children: ReactNode }) {
  const model = useMemo(() => contentModel(value), [value]);
  return <ContentContext.Provider value={model}>{children}</ContentContext.Provider>;
}

export function useWebsiteContent() {
  const value = useContext(ContentContext);
  if (!value) throw new Error("WebsiteContent is missing");
  return value;
}
