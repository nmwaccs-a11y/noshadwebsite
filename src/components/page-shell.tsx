import { ViewTransition, type ReactNode } from "react";
import { SiteFooter } from "@/components/footer/site-footer";

/**
 * Wraps every page so route changes tagged "page" (see TransitionLink) play
 * the molten wipe. The footer lives inside so it transitions with the page.
 */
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
