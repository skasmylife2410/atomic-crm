/** The FTC asks sellers to re-scrub against the registry every 31 days. */
export const RESCRUB_DAYS = 31;

export const staleBefore = (now = Date.now()) =>
  new Date(now - RESCRUB_DAYS * 24 * 60 * 60 * 1000).toISOString();

/** Ten US digits, or undefined when the text is not a dialable US number. */
export const phoneDigits = (phone: string): string | undefined => {
  const digits = phone.replace(/\D/g, "");
  if (digits.length === 10) return digits;
  if (digits.length === 11 && digits.startsWith("1")) return digits.slice(1);
  return undefined;
};

export type LookupResult =
  | { kind: "ok"; onRegistry: boolean; litigator: boolean }
  | { kind: "error"; message: string };

const yesNo = (value: unknown): boolean | undefined =>
  value === "Y" || value === "y" || value === true
    ? true
    : value === "N" || value === "n" || value === false
      ? false
      : undefined;

/** Read the vendor's answer; anything but a clear Y/N on national_dnc is an error. */
export const parseLookup = (payload: unknown): LookupResult => {
  if (!payload || typeof payload !== "object") {
    return { kind: "error", message: "Not a JSON object" };
  }
  const record = payload as Record<string, unknown>;
  const onRegistry = yesNo(record.national_dnc);
  if (onRegistry === undefined) {
    const detail =
      typeof record.error === "string"
        ? record.error
        : typeof record.status === "string"
          ? record.status
          : "no national_dnc field";
    return { kind: "error", message: detail };
  }
  return {
    kind: "ok",
    onRegistry,
    litigator: yesNo(record.litigator) === true,
  };
};

export const lookupNumber = async (
  apiUrl: string,
  token: string,
  digits: string,
): Promise<LookupResult> => {
  const url = new URL(apiUrl);
  url.searchParams.set("phone", digits);
  url.searchParams.set("token", token);
  url.searchParams.set("output", "json");
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(15_000) });
    if (!response.ok) {
      return { kind: "error", message: `HTTP ${response.status}` };
    }
    return parseLookup(await response.json());
  } catch (error) {
    return { kind: "error", message: String(error) };
  }
};
