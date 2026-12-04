import { useStore } from "ra-core";

export type Look = "keystone" | "classic";

/** The visual look: the Keystone design (default) or the classic Atomic CRM palette. */
export const useLook = () => useStore<Look>("look", "keystone");
