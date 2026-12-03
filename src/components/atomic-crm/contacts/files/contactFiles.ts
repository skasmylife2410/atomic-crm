import type { AttachmentNote, ContactNote } from "../../types";

export type ContactFile = {
  key: string;
  note: ContactNote;
  index: number;
  attachment: AttachmentNote;
};

/** Every file attached to a contact's notes, in the notes' order. */
export const collectContactFiles = (notes: ContactNote[]): ContactFile[] =>
  notes.flatMap((note) =>
    (note.attachments ?? []).map((attachment, index) => ({
      key: `${note.id}-${index}`,
      note,
      index,
      attachment,
    })),
  );

/**
 * What removing a file does to its note: keep the note with the other files,
 * or delete it when the file was all it held.
 */
export const removalOf = ({ note, index }: ContactFile) => {
  const attachments = (note.attachments ?? []).filter((_, i) => i !== index);
  const isEmpty = attachments.length === 0 && !note.text?.trim();
  return isEmpty
    ? ({ kind: "delete-note" } as const)
    : ({ kind: "update-note", attachments } as const);
};
