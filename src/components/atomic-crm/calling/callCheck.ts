import type { Company } from "../types";

/** The number as ten digits, or undefined when it is not a North American number. */
export const phoneDigits = (
  phone: string | null | undefined,
): string | undefined => {
  const digits = (phone ?? "").replace(/\D/g, "");
  if (digits.length === 10) return digits;
  if (digits.length === 11 && digits.startsWith("1")) return digits.slice(1);
  return undefined;
};

/** A link the phone opens in its dialer. */
export const telHref = (phone: string): string =>
  `tel:${phone.replace(/[^\d+]/g, "")}`;

export type CallVerdict =
  "ok" | "unchecked" | "do-not-call" | "on-registry" | "no-number";

export type CallFields = Pick<
  Company,
  "phone_number" | "do_not_call" | "on_dnc_registry"
>;

/** Whether the business may be called, and if not, why. */
export const callVerdict = (company: CallFields): CallVerdict => {
  if (company.do_not_call) return "do-not-call";
  if (company.on_dnc_registry) return "on-registry";
  if (!(company.phone_number ?? "").trim()) return "no-number";
  return company.on_dnc_registry === false ? "ok" : "unchecked";
};

export const CALL_LABELS: Record<CallVerdict, string> = {
  ok: "OK to call",
  unchecked: "Not checked against the Do Not Call list yet",
  "do-not-call": "Do not call",
  "on-registry": "On the Do Not Call list",
  "no-number": "No number",
};

/** True when there is a number and nothing says not to dial it. */
export const canCall = (company: CallFields): boolean => {
  const verdict = callVerdict(company);
  return verdict === "ok" || verdict === "unchecked";
};

export const hasWebsite = (company: Pick<Company, "website">): boolean =>
  Boolean(company.website?.trim());

/** Worth calling first: no website to compete with, and a number that is clear to dial. */
export const isCallNext = (company: CallFields & Pick<Company, "website">) =>
  !hasWebsite(company) && canCall(company);
