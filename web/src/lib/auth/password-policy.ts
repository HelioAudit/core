export type PasswordRule = {
  id: string;
  label: string;
  test: (password: string) => boolean;
};

export const PASSWORD_RULES: PasswordRule[] = [
  {
    id: "length",
    label: "8+ characters",
    test: (password) => password.length >= 8,
  },
  {
    id: "upper",
    label: "One uppercase letter",
    test: (password) => /[A-Z]/.test(password),
  },
  {
    id: "lower",
    label: "One lowercase letter",
    test: (password) => /[a-z]/.test(password),
  },
  {
    id: "number",
    label: "One number",
    test: (password) => /\d/.test(password),
  },
  {
    id: "special",
    label: "One special character",
    test: (password) => /[^A-Za-z0-9]/.test(password),
  },
];

export function evaluatePasswordRules(password: string) {
  return PASSWORD_RULES.map((rule) => ({
    ...rule,
    met: rule.test(password),
  }));
}

export function isStrongPassword(password: string): boolean {
  return evaluatePasswordRules(password).every((rule) => rule.met);
}

export function passwordRulesHint(password: string): string {
  const missing = evaluatePasswordRules(password)
    .filter((rule) => !rule.met)
    .map((rule) => rule.label.toLowerCase());

  if (missing.length === 0) {
    return "Password meets all requirements.";
  }
  if (missing.length === 1) {
    return `Add ${missing[0]}.`;
  }
  return `Add ${missing.slice(0, -1).join(", ")}, and ${missing[missing.length - 1]}.`;
}

export function validatePasswordMatch(
  password: string,
  confirmPassword: string,
): string | null {
  if (!confirmPassword) {
    return "Confirm your password.";
  }
  if (password !== confirmPassword) {
    return "Passwords do not match.";
  }
  return null;
}