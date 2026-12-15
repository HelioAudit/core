import {
  evaluatePasswordRules,
  passwordRulesHint,
} from "@/lib/auth/password-policy";
import { cn } from "@/lib/utils";

type PasswordRequirementsProps = {
  password: string;
  variant?: "meter";
};

export function PasswordRequirements({
  password,
  variant = "meter",
}: PasswordRequirementsProps) {
  const rules = evaluatePasswordRules(password);
  const metCount = rules.filter((rule) => rule.met).length;
  const allMet = metCount === rules.length;
  const showMeter = variant === "meter";

  if (!password) {
    return (
      <p className="text-xs leading-relaxed text-muted-foreground">
        Use uppercase, lowercase, a number, and a symbol (8+ characters).
      </p>
    );
  }

  return (
    <div className="space-y-2">
      {showMeter ? (
        <div
          className="flex gap-1"
          role="progressbar"
          aria-valuenow={metCount}
          aria-valuemin={0}
          aria-valuemax={rules.length}
          aria-label="Password strength"
        >
          {rules.map((rule) => (
            <div
              key={rule.id}
              className={cn(
                "h-1 flex-1 rounded-full transition-colors",
                rule.met ? "bg-primary" : "bg-muted",
              )}
            />
          ))}
        </div>
      ) : null}
      <p
        className={cn(
          "text-xs leading-relaxed",
          allMet ? "text-primary" : "text-muted-foreground",
        )}
      >
        {passwordRulesHint(password)}
      </p>
    </div>
  );
}