// The payment links ask for a "Full name (signature)" text field with this key.
// Typing it and paying is how a customer signs the service agreement.
export const SIGNATURE_FIELD_KEY = "signature";

const MAX_LENGTH = 120;

/** The name typed in the checkout's signature field, or null when there is none. */
export const signedNameFrom = (customFields: unknown): string | null => {
  if (!Array.isArray(customFields)) return null;
  const field = customFields.find(
    (f) => f && typeof f === "object" && f.key === SIGNATURE_FIELD_KEY,
  );
  const value = field?.text?.value;
  if (typeof value !== "string") return null;
  const name = value.replace(/\s+/g, " ").trim().slice(0, MAX_LENGTH);
  return name || null;
};
