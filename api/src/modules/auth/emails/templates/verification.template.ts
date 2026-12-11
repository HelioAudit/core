export function verificationEmailHtml(code: string, appUrl: string): string {
  return `<p>Welcome to HelioAudit.</p><p>Your verification code is: <strong>${code}</strong></p><p>Or open <a href="${appUrl}">${appUrl}</a> and enter the code. It expires in 15 minutes.</p>`;
}