import { Link } from "react-router-dom";

import { cn } from "@/lib/utils";

export const HELIO_AUDIT_LOGO_PATH = "/brand/helioaudit-logo.png";

const LOGO_WIDTH = 215;
const LOGO_HEIGHT = 61;

type HelioAuditLogoProps = {
  className?: string;
  href?: string;
  height?: number;
};

export function HelioAuditLogo({
  className,
  href = "/login",
  height,
}: HelioAuditLogoProps) {
  const img = (
    <img
      src={HELIO_AUDIT_LOGO_PATH}
      alt="HelioAudit"
      width={height ? Math.round((LOGO_WIDTH / LOGO_HEIGHT) * height) : LOGO_WIDTH}
      height={height ?? LOGO_HEIGHT}
      className={cn(
        "block w-auto bg-transparent object-contain object-left",
        height ? undefined : "h-10 sm:h-11 xl:h-12",
        className,
      )}
      style={height ? { height } : undefined}
      decoding="async"
    />
  );

  if (!href) {
    return img;
  }

  return (
    <Link
      to={href}
      className="inline-flex shrink-0 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      {img}
    </Link>
  );
}