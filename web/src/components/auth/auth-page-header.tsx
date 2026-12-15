type AuthPageHeaderProps = {
  title: string;
  description: string;
  centered?: boolean;
};

/** Title + description above an auth form card. */
export function AuthPageHeader({
  title,
  description,
  centered = false,
}: AuthPageHeaderProps) {
  return (
    <div
      className={
        centered ? "mb-6 space-y-2 text-center" : "mb-6 space-y-2"
      }
    >
      <h2 className="text-2xl font-semibold tracking-tight">
        {title}
      </h2>
      <p className="text-[15px] text-muted-foreground sm:text-base">
        {description}
      </p>
    </div>
  );
}