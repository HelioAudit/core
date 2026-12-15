import type { ReactNode } from "react";

import { AuthPageChrome } from "@/components/auth/auth-page-chrome";

export function AuthSuccessLayout({ children }: { children: ReactNode }) {
  return (
    <AuthPageChrome>
      <main className="flex flex-1 items-center justify-center px-6 py-16">
        <div className="helio-auth-enter w-full max-w-md">{children}</div>
      </main>
    </AuthPageChrome>
  );
}