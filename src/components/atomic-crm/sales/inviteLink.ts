/** One-time page that signs the new user in and sends them to set their password. */
export const inviteLinkFor = (tokenHash: string): string =>
  `${window.location.origin}/accept-invite.html?token_hash=${encodeURIComponent(tokenHash)}`;
