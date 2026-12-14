export function passwordResetEmailHtml(resetUrl: string): string {
    return `<p>Reset your HelioAudit password using the link below. It expires in 15 minutes.</p>
<p><a href="${resetUrl}" style="display:inline-block;padding:12px 20px;background:#00f5a0;color:#060708;text-decoration:none;font-weight:600;border-radius:8px;">Reset password</a></p>
<p style="color:#71717a;font-size:13px;">If the button does not work, copy this link into your browser:<br/><a href="${resetUrl}">${resetUrl}</a></p>`;
}