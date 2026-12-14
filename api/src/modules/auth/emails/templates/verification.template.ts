export function verificationEmailHtml(verifyUrl: string): string {
    return `<p>Welcome to HelioAudit.</p>
<p>Click the button below to verify your email. This link expires in 15 minutes.</p>
<p><a href="${verifyUrl}" style="display:inline-block;padding:12px 20px;background:#00f5a0;color:#060708;text-decoration:none;font-weight:600;border-radius:8px;">Verify email</a></p>
<p style="color:#71717a;font-size:13px;">If the button does not work, copy this link into your browser:<br/><a href="${verifyUrl}">${verifyUrl}</a></p>`;
}