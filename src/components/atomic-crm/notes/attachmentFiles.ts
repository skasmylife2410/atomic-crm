import type { AttachmentNote } from "../types";

// Supabase Storage refuses bigger uploads on the free plan.
export const MAX_UPLOAD_MB = 50;
const MAX_UPLOAD_BYTES = MAX_UPLOAD_MB * 1024 * 1024;

/** Turns picked files into note attachments, uploaded when the note saves. */
export const filesToAttachments = (files: File[]): AttachmentNote[] =>
  files.map((file) => ({
    rawFile: file,
    src: URL.createObjectURL(file),
    title: file.name,
    type: file.type,
  }));

export const findOversizedFile = (files: File[]) =>
  files.find((file) => file.size > MAX_UPLOAD_BYTES);

export const isImageAttachment = (attachment: Pick<AttachmentNote, "type">) =>
  Boolean(attachment.type?.startsWith("image/"));

/** A short label for the file's type: PDF, DOCX, JPG... */
export const attachmentKind = (
  attachment: Pick<AttachmentNote, "title" | "type">,
) => {
  const extension = attachment.title?.includes(".")
    ? attachment.title.split(".").pop()
    : undefined;
  // "application/pdf" reads as PDF; "application/vnd.ms-excel" says nothing.
  const subtype = attachment.type?.split("/")[1];
  const simpleSubtype =
    subtype && /^[a-z0-9]{1,5}$/i.test(subtype) ? subtype : undefined;
  return (extension || simpleSubtype || "file").slice(0, 4).toUpperCase();
};
