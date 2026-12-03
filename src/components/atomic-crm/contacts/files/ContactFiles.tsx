import { Loader2, Plus, Trash2, Upload } from "lucide-react";
import { useRecordContext, useTranslate } from "ra-core";
import { useRef, useState, type ComponentProps, type ReactNode } from "react";
import { Confirm } from "@/components/admin/confirm";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { AsideSection } from "../../misc/AsideSection";
import { attachmentKind, isImageAttachment } from "../../notes/attachmentFiles";
import type { Contact } from "../../types";
import type { ContactFile } from "./contactFiles";
import { useContactFiles } from "./useContactFiles";

// The sidebar lists this many, then offers the rest.
const ASIDE_PREVIEW = 5;

/** A button that opens the file picker and hands over what was picked. */
const PickFilesButton = ({
  onPick,
  isUploading,
  children,
  ...buttonProps
}: Omit<ComponentProps<typeof Button>, "onClick"> & {
  onPick: (files: File[]) => void;
  isUploading: boolean;
  children: ReactNode;
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const translate = useTranslate();
  return (
    <>
      <Button
        type="button"
        {...buttonProps}
        disabled={isUploading}
        onClick={() => inputRef.current?.click()}
      >
        {isUploading ? (
          <>
            <Loader2 className="animate-spin" />
            {translate("resources.contacts.files.uploading")}
          </>
        ) : (
          children
        )}
      </Button>
      <input
        ref={inputRef}
        type="file"
        multiple
        hidden
        aria-label={translate("resources.contacts.files.add")}
        onChange={(event) => {
          onPick(Array.from(event.target.files ?? []));
          event.target.value = "";
        }}
      />
    </>
  );
};

const formatDate = (date: string) => {
  const value = new Date(date);
  return value.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year:
      value.getFullYear() === new Date().getFullYear() ? undefined : "numeric",
  });
};

const FileThumb = ({ file }: { file: ContactFile }) => (
  <span className="grid size-10 shrink-0 place-items-center overflow-hidden rounded-md border bg-muted">
    {isImageAttachment(file.attachment) ? (
      <img
        src={file.attachment.src}
        alt=""
        className="size-full object-cover"
      />
    ) : (
      <span className="text-[10px] font-semibold text-muted-foreground">
        {attachmentKind(file.attachment)}
      </span>
    )}
  </span>
);

/** The files with a way to open each one and to remove it. */
const ContactFilesList = ({
  files,
  contactName,
  onRemove,
  isRemoving,
}: {
  files: ContactFile[];
  contactName: string;
  onRemove: (file: ContactFile, onDone: () => void) => void;
  isRemoving: boolean;
}) => {
  const translate = useTranslate();
  const [toRemove, setToRemove] = useState<ContactFile | null>(null);
  return (
    <>
      <ul
        className="flex flex-col divide-y"
        aria-label={translate("resources.contacts.files.title")}
      >
        {files.map((file) => (
          <li key={file.key} className="flex items-center gap-1 py-2">
            <a
              href={file.attachment.src}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex min-w-0 flex-1 items-center gap-3"
            >
              <FileThumb file={file} />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium group-hover:underline">
                  {file.attachment.title}
                </span>
                <span className="block text-xs text-muted-foreground">
                  {attachmentKind(file.attachment)} ·{" "}
                  {formatDate(file.note.date)}
                </span>
              </span>
            </a>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              className="text-muted-foreground"
              aria-label={translate("resources.contacts.files.remove", {
                name: file.attachment.title,
              })}
              onClick={() => setToRemove(file)}
            >
              <Trash2 />
            </Button>
          </li>
        ))}
      </ul>
      <Confirm
        isOpen={toRemove !== null}
        loading={isRemoving}
        title="resources.contacts.files.remove_title"
        content="resources.contacts.files.remove_content"
        contentTranslateOptions={{
          name: toRemove?.attachment.title,
          contact: contactName,
        }}
        confirm="resources.contacts.files.remove_confirm"
        confirmColor="warning"
        onConfirm={() =>
          toRemove && onRemove(toRemove, () => setToRemove(null))
        }
        onClose={() => setToRemove(null)}
      />
    </>
  );
};

const contactNameOf = (contact: Contact) =>
  [contact.first_name, contact.last_name].filter(Boolean).join(" ");

/** Desktop: the contact's files in the sidebar, under tasks. */
export const ContactFilesSection = () => {
  const contact = useRecordContext<Contact>();
  if (!contact) return null;
  return <ContactFilesAside contact={contact} />;
};

const ContactFilesAside = ({ contact }: { contact: Contact }) => {
  const translate = useTranslate();
  const [showAll, setShowAll] = useState(false);
  const { files, error, isUploading, isRemoving, addFiles, removeFile } =
    useContactFiles(contact);
  const shown = showAll ? files : files.slice(0, ASIDE_PREVIEW);

  return (
    <AsideSection title={translate("resources.contacts.files.title")}>
      {error ? (
        <p className="text-muted-foreground">
          {translate("resources.contacts.files.error_loading")}
        </p>
      ) : null}
      {files.length > 0 ? (
        <ContactFilesList
          files={shown}
          contactName={contactNameOf(contact)}
          onRemove={removeFile}
          isRemoving={isRemoving}
        />
      ) : null}
      {files.length > ASIDE_PREVIEW ? (
        <Button
          type="button"
          variant="link"
          size="sm"
          className="h-auto self-start p-0 text-muted-foreground"
          onClick={() => setShowAll(!showAll)}
        >
          {showAll
            ? translate("resources.contacts.files.show_less")
            : translate("resources.contacts.files.show_all", {
                count: files.length,
              })}
        </Button>
      ) : null}
      <div className="mt-1">
        <PickFilesButton
          variant="outline"
          size="sm"
          className="h-6"
          onPick={addFiles}
          isUploading={isUploading}
        >
          <Plus className="size-4" />
          {translate("resources.contacts.files.add")}
        </PickFilesButton>
      </div>
    </AsideSection>
  );
};

/** Phone: the Files tab of a contact. */
export const ContactFilesTab = ({ contact }: { contact: Contact }) => {
  const translate = useTranslate();
  const {
    files,
    isPending,
    error,
    isUploading,
    isRemoving,
    addFiles,
    removeFile,
  } = useContactFiles(contact);
  return (
    <div className="flex flex-col gap-3">
      <PickFilesButton
        variant="outline"
        className="h-11 w-full"
        onPick={addFiles}
        isUploading={isUploading}
      >
        <Upload />
        {translate("resources.contacts.files.add")}
      </PickFilesButton>
      {error ? (
        <p className="py-6 text-center text-sm text-muted-foreground">
          {translate("resources.contacts.files.error_loading")}
        </p>
      ) : files.length > 0 ? (
        <ContactFilesList
          files={files}
          contactName={contactNameOf(contact)}
          onRemove={removeFile}
          isRemoving={isRemoving}
        />
      ) : (
        <p
          className={cn(
            "py-6 text-center text-sm text-muted-foreground",
            isPending && "invisible",
          )}
        >
          {translate("resources.contacts.files.empty")}
        </p>
      )}
    </div>
  );
};
