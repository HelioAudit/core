import { INVITE_EXPIRES_DAYS } from "../../common/constants/auth.constants";
import {
    renderTransactionalEmail,
    type RenderedEmail,
} from "./transactional-email.layout";

export function organizationInviteEmail(params: {
    organizationName: string;
    inviteUrl: string;
    roleName: string;
    inviterName: string;
}): RenderedEmail {
    return renderTransactionalEmail({
        preheader: `You have been invited to join ${params.organizationName} on HelioAudit.`,
        title: "You're invited to HelioAudit",
        paragraphs: [
            `${params.inviterName} invited you to join ${params.organizationName} on HelioAudit.`,
            "Accept the invitation to create your account or sign in and join this organization.",
        ],
        details: [
            { label: "Organization", value: params.organizationName },
            { label: "Your role", value: params.roleName },
            { label: "Invited by", value: params.inviterName },
        ],
        ctaLabel: "Accept invitation",
        ctaUrl: params.inviteUrl,
        fallbackUrl: params.inviteUrl,
        ctaHint: "This link opens HelioAudit to complete your invitation.",
        expiryNote: `This invitation expires in ${INVITE_EXPIRES_DAYS} days. If you were not expecting this, you can ignore this email.`,
    });
}