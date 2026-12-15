import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

type IntegrationBrand = { name: string; src: string };

const ROW_ONE: IntegrationBrand[] = [
  { name: "GitHub", src: "/brand/github.svg" },
  { name: "GitLab", src: "/brand/gitlab.svg" },
  { name: "Bitbucket", src: "/brand/bitbucket.svg" },
  { name: "React", src: "/brand/react.svg" },
  { name: "Node.js", src: "/brand/nodedotjs.svg" },
];

const ROW_TWO: IntegrationBrand[] = [
  { name: "Python", src: "/brand/python.svg" },
  { name: "Java", src: "/brand/openjdk.svg" },
  { name: "Go", src: "/brand/go.svg" },
];

function IntegrationChip({ name, src }: IntegrationBrand) {
  return (
    <li className="flex items-center gap-3">
      <span className="flex size-11 shrink-0 items-center justify-center rounded-lg border border-border bg-muted/40">
        <img
          src={src}
          alt=""
          width={24}
          height={24}
          className="size-6 object-contain"
          loading="lazy"
          decoding="async"
        />
      </span>
      <span className="text-[15px] font-medium text-muted-foreground xl:text-base">
        {name}
      </span>
    </li>
  );
}

function IntegrationRow({ children }: { children: ReactNode }) {
  return (
    <ul className="flex flex-wrap items-center gap-x-7 gap-y-4 sm:gap-x-9">
      {children}
    </ul>
  );
}

type AuthIntegrationsStripProps = {
  compact?: boolean;
};

export function AuthIntegrationsStrip({ compact = false }: AuthIntegrationsStripProps) {
  return (
    <div
      className={cn(
        "w-full",
        compact ? "pt-0" : "border-t border-border/60 pt-6 [@media(min-height:860px)]:pt-8",
      )}
    >
      {compact ? null : (
        <p className="mb-5 text-base font-medium text-foreground/90 xl:text-[17px]">
          Built for modern engineering teams
        </p>
      )}
      <div className="flex w-full flex-col gap-4 sm:gap-5">
        <IntegrationRow>
          {ROW_ONE.map((brand) => (
            <IntegrationChip key={brand.name} {...brand} />
          ))}
        </IntegrationRow>
        <IntegrationRow>
          {ROW_TWO.map((brand) => (
            <IntegrationChip key={brand.name} {...brand} />
          ))}
        </IntegrationRow>
      </div>
    </div>
  );
}