/**
 * One-time page that signs the new user in and sends them to set their password.
 * The code goes after "#" so browsers never send it to a server or log.
 */
export const inviteLinkFor = (tokenHash: string): string =>
  `${window.location.origin}/accept-invite.html#token_hash=${encodeURIComponent(tokenHash)}`;
