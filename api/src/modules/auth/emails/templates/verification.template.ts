import { CODE_EXPIRES_MINUTES } from "../../common/constants/auth.constants";
import {
    renderTransactionalEmail,
    type RenderedEmail,
} from "./transactional-email.layout";

export function verificationEmail(params: {
    recipientName: string;
    actionUrl: string;
}): RenderedEmail {
    return renderTransactionalEmail({
        preheader: "Verify your email to finish setting up HelioAudit.",
        title: "Verify your email",
        recipientName: params.recipientName,
        paragraphs: [
            "Thanks for signing up for HelioAudit. Confirm your email address to activate your account and sign in.",
            "This secure link only works once and expires shortly.",
        ],
        ctaLabel: "Verify email",
        ctaUrl: params.actionUrl,
        fallbackUrl: params.actionUrl,
        ctaHint: "This secure link opens HelioAudit and confirms your address.",
        expiryNote: `This link expires in ${CODE_EXPIRES_MINUTES} minutes. If you did not create an account, you can safely ignore this email.`,
    });
}