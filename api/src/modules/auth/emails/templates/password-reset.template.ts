export function passwordResetEmailHtml(code: string): string {
  return `<p>Your HelioAudit password reset code is: <strong>${code}</strong></p><p>This code expires in 15 minutes.</p>`;
}