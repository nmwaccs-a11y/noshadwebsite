"use client";

import { usePathname } from "next/navigation";
import { type ReactNode } from "react";
import { SmoothScroll } from "@/components/providers/smooth-scroll";
import { WebsiteContent } from "@/components/providers/website-content";
import { SiteHeader } from "@/components/nav/site-header";
import { Cursor } from "@/components/cursor/cursor";
import { ScrollReveal } from "@/components/motion/scroll-reveal";
import { Preloader } from "@/components/intro/preloader";
import { PageCurtain } from "@/components/nav/page-curtain";
import type { SiteContent } from "@/lib/content";

export function PublicSite({ content, children }: { content: SiteContent; children: ReactNode }) {
  const pathname = usePathname();
  if (pathname === "/admin" || pathname.startsWith("/admin/")) return children;
  return (
    <WebsiteContent value={content}>
      <a
        href="#main"
        className="fixed top-3 left-3 z-[200] -translate-y-20 rounded-full bg-copper px-4 py-2 text-ink focus:translate-y-0"
      >
        Skip to content
      </a>
      <Preloader />
      <SmoothScroll>
        <SiteHeader />
        {children}
      </SmoothScroll>
      <PageCurtain />
      <Cursor />
      <ScrollReveal />
    </WebsiteContent>
  );
}
