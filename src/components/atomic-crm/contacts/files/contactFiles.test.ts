import { describe, expect, it } from "vitest";

import {
  attachmentKind,
  findOversizedFile,
  isImageAttachment,
} from "../../notes/attachmentFiles";
import type { AttachmentNote, ContactNote } from "../../types";
import { collectContactFiles, removalOf } from "./contactFiles";

const attachment = (title: string, type?: string) =>
  ({ src: `https://files.test/${title}`, title, type }) as AttachmentNote;

const note = (overrides: Partial<ContactNote>): ContactNote => ({
  id: 1,
  contact_id: 1,
  text: "",
  date: "2026-11-20T10:00:00.000Z",
  sales_id: 0,
  status: "warm",
  ...overrides,
});

describe("collectContactFiles", () => {
  it("lists every attachment of every note, keeping the notes' order", () => {
    // Arrange
    const notes = [
      note({ id: 2, attachments: [attachment("b.pdf"), attachment("c.jpg")] }),
      note({ id: 3 }),
      note({ id: 1, attachments: [attachment("a.docx")] }),
    ];

    // Act
    const files = collectContactFiles(notes);

    // Assert
    expect(files.map((file) => file.attachment.title)).toEqual([
      "b.pdf",
      "c.jpg",
      "a.docx",
    ]);
    expect(new Set(files.map((file) => file.key)).size).toBe(3);
  });
});

describe("removalOf", () => {
  it("keeps a note that still has text, without the removed file", () => {
    // Arrange
    const [file] = collectContactFiles([
      note({ text: "Signed the contract", attachments: [attachment("c.pdf")] }),
    ]);

    // Act, Assert
    expect(removalOf(file)).toEqual({ kind: "update-note", attachments: [] });
  });

  it("keeps a note's other files", () => {
    // Arrange
    const [first, second] = collectContactFiles([
      note({ attachments: [attachment("a.pdf"), attachment("b.pdf")] }),
    ]);

    // Act, Assert
    expect(removalOf(first)).toEqual({
      kind: "update-note",
      attachments: [second.attachment],
    });
  });

  it("deletes a note whose only content was the removed file", () => {
    // Arrange
    const [file] = collectContactFiles([
      note({ text: "  ", attachments: [attachment("a.pdf")] }),
    ]);

    // Act, Assert
    expect(removalOf(file)).toEqual({ kind: "delete-note" });
  });
});

describe("attachment helpers", () => {
  it("labels a file by its extension, then by its type", () => {
    expect(attachmentKind(attachment("Contract v2.pdf"))).toBe("PDF");
    expect(attachmentKind(attachment("scan", "image/jpeg"))).toBe("JPEG");
    expect(
      attachmentKind(
        attachment(
          "brief",
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        ),
      ),
    ).toBe("FILE");
    expect(attachmentKind(attachment("notes"))).toBe("FILE");
  });

  it("tells images from other files by their type", () => {
    expect(isImageAttachment(attachment("a.png", "image/png"))).toBe(true);
    expect(isImageAttachment(attachment("a.pdf", "application/pdf"))).toBe(
      false,
    );
    expect(isImageAttachment(attachment("a"))).toBe(false);
  });

  it("finds the first file over the upload limit", () => {
    // Arrange
    const small = { name: "small.pdf", size: 1024 } as File;
    const huge = { name: "video.mov", size: 60 * 1024 * 1024 } as File;

    // Act, Assert
    expect(findOversizedFile([small, huge])).toBe(huge);
    expect(findOversizedFile([small])).toBeUndefined();
  });
});
