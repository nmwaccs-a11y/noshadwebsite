import { ViewTransition, type ReactNode } from "react";
import { SiteFooter } from "@/components/footer/site-footer";

/** Transition the main content and footer together beneath the persistent header. */
export function PageShell({ children }: { children: ReactNode }) {
  return (
    <ViewTransition
      enter={{ page: "page", default: "none" }}
      exit={{ page: "page", default: "none" }}
      default="none"
    >
      <div>
        <main id="main">{children}</main>
        <SiteFooter />
      </div>
    </ViewTransition>
  );
}
