import type { Company, Contact } from "../types";

/**
 * Who an offer email goes to by default: the business's email, else the deal's first contact.
 * A business that asked not to get emails gets no default address.
 */
export const defaultRecipient = (
  company?: Pick<Company, "email" | "do_not_email"> | null,
  contact?: Pick<Contact, "email_jsonb"> | null,
) => {
  if (company?.do_not_email) return { email: "", optedOut: true };
  const email =
    company?.email?.trim() ||
    contact?.email_jsonb?.find((e) => e.email?.trim())?.email.trim() ||
    "";
  return { email, optedOut: false };
};

export const isEmailAddress = (value: string) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
