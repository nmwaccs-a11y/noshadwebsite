"use client";

import Link from "next/link";
import type { ComponentProps } from "react";

export function TransitionLink(props: ComponentProps<typeof Link>) {
  return <Link {...props} transitionTypes={["page"]} />;
}
