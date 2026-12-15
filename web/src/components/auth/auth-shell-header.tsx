import { HelioAuditLogo } from "@/components/layout/helio-logo";
import { cn } from "@/lib/utils";

type AuthShellHeaderProps = {
  className?: string;
  logoClassName?: string;
};

export function AuthShellHeader({
  className,
  logoClassName,
}: AuthShellHeaderProps) {
  return (
    <div className={cn("shrink-0 bg-transparent", className)}>
      <HelioAuditLogo
        className={cn("h-11 sm:h-12 xl:h-[3.25rem]", logoClassName)}
        href="/login"
      />
    </div>
  );
}