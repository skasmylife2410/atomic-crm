import type { Company } from "../types";

/** How many addresses go in one mail-app message; keeps the link short and under BCC limits. */
export const BATCH_SIZE = 30;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export interface Recipient {
  name: string;
  email: string;
}

/** The businesses that can be emailed, one address each, duplicates dropped. */
export const recipientsOf = (
  companies: Pick<Company, "name" | "email">[],
): Recipient[] => {
  const seen = new Set<string>();
  return companies.flatMap((company) => {
    const email = company.email?.trim().toLowerCase() ?? "";
    if (!EMAIL.test(email) || seen.has(email)) return [];
    seen.add(email);
    return [{ name: company.name, email }];
  });
};

export const batchesOf = <T>(items: T[], size: number = BATCH_SIZE): T[][] =>
  Array.from({ length: Math.ceil(items.length / size) }, (_, index) =>
    items.slice(index * size, (index + 1) * size),
  );

/**
 * A mailto link that opens the mail app with everyone in BCC, so no business
 * sees the others' addresses.
 */
export const mailtoFor = (
  recipients: Recipient[],
  subject: string,
  body: string,
): string => {
  const params = new URLSearchParams({
    bcc: recipients.map((r) => r.email).join(","),
    subject,
    body,
  });
  // URLSearchParams writes spaces as "+", which mail apps show literally.
  return `mailto:?${params.toString().replace(/\+/g, "%20")}`;
};
