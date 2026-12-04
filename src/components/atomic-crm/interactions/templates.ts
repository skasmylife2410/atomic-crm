import type { Company } from "../types";

/** What `{business}` and `{me}` turn into when a message goes out. */
export interface TemplateFields {
  business: string;
  me?: string;
}

/**
 * Fill a message template: `{business}` becomes the business name, `{me}` the
 * sender's first name. Unknown braces are left alone so a typo shows up in the
 * preview instead of vanishing.
 */
export const fillTemplate = (template: string, fields: TemplateFields) =>
  template.replace(
    /\{(business|me)\}/g,
    (match, key: keyof TemplateFields) => fields[key] ?? match,
  );

export const DEFAULT_TEXT =
  "Hi {business}, it's {me}. I build websites for businesses around the neighborhood and made a quick sample for you. Want me to send the link?";

export const firstNameOf = (fullName?: string | null) =>
  (fullName ?? "").trim().split(/\s+/)[0] ?? "";

/** The businesses that can be texted: a number, and clear to call. */
export const textRecipientsOf = <
  T extends Pick<Company, "phone_number" | "do_not_call" | "on_dnc_registry">,
>(
  companies: T[],
  canCall: (company: T) => boolean,
) => companies.filter((c) => (c.phone_number ?? "").trim() && canCall(c));
