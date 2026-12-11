export function organizationInviteEmailHtml(
  organizationName: string,
  inviteUrl: string
): string {
  return `<p>You have been invited to join <strong>${organizationName}</strong> on HelioAudit.</p><p><a href="${inviteUrl}">Accept invitation</a></p>`;
}