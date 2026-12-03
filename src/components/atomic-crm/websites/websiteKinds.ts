import type { WebsiteKind } from "../types";

export const websiteKindChoices: { id: WebsiteKind; name: string }[] = [
  { id: "own", name: "Your own site" },
  { id: "client", name: "Client site" },
  { id: "sample", name: "Sample" },
];

export const websiteKindLabel = (kind: WebsiteKind) =>
  websiteKindChoices.find((choice) => choice.id === kind)?.name ?? "Sample";

// Group headings, in the order the groups are shown.
export const websiteKindGroups: { id: WebsiteKind; name: string }[] = [
  { id: "own", name: "Your own sites" },
  { id: "client", name: "Client sites" },
  { id: "sample", name: "Samples" },
];
