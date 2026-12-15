import { CODE_EXPIRES_MINUTES } from "../../common/constants/auth.constants";
import {
    renderTransactionalEmail,
    type RenderedEmail,
} from "./transactional-email.layout";

export function passwordResetEmail(params: {
    recipientName: string;
    actionUrl: string;
}): RenderedEmail {
    return renderTransactionalEmail({
        preheader: "Reset your HelioAudit password.",
        title: "Reset your password",
        recipientName: params.recipientName,
        paragraphs: [
            "We received a request to reset the password for your HelioAudit account.",
            "Use the button below to choose a new password. If you did not ask for a reset, you can ignore this email and your password will stay the same.",
        ],
        ctaLabel: "Reset password",
        ctaUrl: params.actionUrl,
        fallbackUrl: params.actionUrl,
        ctaHint: "This secure link opens HelioAudit so you can set a new password.",
        expiryNote: `This link expires in ${CODE_EXPIRES_MINUTES} minutes for your security.`,
    });
}