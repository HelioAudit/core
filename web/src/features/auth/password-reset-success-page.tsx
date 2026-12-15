import { Link } from "react-router-dom";

import { AuthFormCard } from "@/components/auth/auth-form-card";
import { AuthSuccessState } from "@/components/auth/auth-success-state";
import { Button } from "@/components/ui/button";

export function PasswordResetSuccessPage() {
  return (
    <AuthFormCard embedded>
      <AuthSuccessState
        title="Password reset successfully!"
        description="Your password has been updated. You can now sign in with your new password."
        action={
          <Button
            asChild
            className="helio-btn-primary h-11 w-full border-0 font-semibold text-primary-foreground"
          >
            <Link to="/login">Go to sign in</Link>
          </Button>
        }
      />
    </AuthFormCard>
  );
}