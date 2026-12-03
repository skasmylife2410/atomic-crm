import {
  useCreate,
  useDelete,
  useGetIdentity,
  useGetList,
  useNotify,
  useUpdate,
} from "ra-core";
import { useMemo } from "react";

import {
  filesToAttachments,
  findOversizedFile,
  MAX_UPLOAD_MB,
} from "../../notes/attachmentFiles";
import type { Contact, ContactNote } from "../../types";
import {
  collectContactFiles,
  removalOf,
  type ContactFile,
} from "./contactFiles";

// Files live on notes; a contact rarely has more notes than this.
const NOTES_READ = 500;

/** The contact's files, plus adding new ones and removing one. */
export const useContactFiles = (contact: Contact) => {
  const { identity } = useGetIdentity();
  const notify = useNotify();
  const { data, isPending, error, refetch } = useGetList<ContactNote>(
    "contact_notes",
    {
      filter: { contact_id: contact.id },
      sort: { field: "date", order: "DESC" },
      pagination: { page: 1, perPage: NOTES_READ },
    },
  );
  const files = useMemo(() => collectContactFiles(data ?? []), [data]);
  const [create, { isPending: isUploading }] = useCreate<ContactNote>();
  const [update, { isPending: isUpdating }] = useUpdate();
  const [deleteOne, { isPending: isDeleting }] = useDelete<ContactNote>();

  /** Uploads the files as one note, so they also show in the timeline. */
  const addFiles = (picked: File[]) => {
    if (picked.length === 0 || !identity) return;
    const oversized = findOversizedFile(picked);
    if (oversized) {
      notify("resources.contacts.files.too_large", {
        type: "error",
        messageArgs: { name: oversized.name, max: MAX_UPLOAD_MB },
      });
      return;
    }
    create(
      "contact_notes",
      {
        data: {
          contact_id: contact.id,
          sales_id: identity.id,
          date: new Date().toISOString(),
          status: contact.status,
          attachments: filesToAttachments(picked),
        },
      },
      {
        onSuccess: () => {
          refetch();
          update("contacts", {
            id: contact.id,
            data: { last_seen: new Date().toISOString() },
            previousData: contact,
          });
          notify("resources.contacts.files.added", {
            type: "success",
            messageArgs: { smart_count: picked.length },
          });
        },
        onError: () =>
          notify("resources.contacts.files.upload_error", { type: "error" }),
      },
    );
  };

  const removeFile = (file: ContactFile, onDone: () => void) => {
    const removal = removalOf(file);
    const options = {
      onSuccess: () => {
        onDone();
        refetch();
        notify("resources.contacts.files.removed", { type: "success" });
      },
      onError: () =>
        notify("resources.contacts.files.remove_error", { type: "error" }),
    };
    if (removal.kind === "delete-note") {
      deleteOne(
        "contact_notes",
        { id: file.note.id, previousData: file.note },
        options,
      );
    } else {
      update(
        "contact_notes",
        {
          id: file.note.id,
          data: { attachments: removal.attachments },
          previousData: file.note,
        },
        options,
      );
    }
  };

  return {
    files,
    isPending,
    error,
    isUploading,
    isRemoving: isUpdating || isDeleting,
    addFiles,
    removeFile,
  };
};
