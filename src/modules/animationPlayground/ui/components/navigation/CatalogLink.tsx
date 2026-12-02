import type { ReactNode } from "react";
import { useSearchParams } from "react-router";

import { GuideLink } from "@/components";

export function CatalogLink({
  parameter = "animation",
  value,
  selected,
  children,
}: {
  parameter?: "animation" | "sing";
  value: string;
  selected: boolean;
  children: ReactNode;
}) {
  const [params] = useSearchParams();
  const next = new URLSearchParams(params);
  next.set(parameter, value);
  return (
    <GuideLink
      to={{ search: `?${next}` }}
      aria-current={selected ? "page" : undefined}
      className="px-4 title-type text-sm font-normal [overflow-wrap:anywhere]"
    >
      {children}
    </GuideLink>
  );
}
