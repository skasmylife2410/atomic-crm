import type { Identifier } from "ra-core";

import { CreateSheet } from "../misc/CreateSheet";
import { EditSheet } from "../misc/EditSheet";
import { useWebsiteDefaults } from "./useWebsiteDefaults";
import { WebsiteInputs } from "./WebsiteInputs";

export const WebsiteCreateSheet = ({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) => {
  const defaultValues = useWebsiteDefaults();
  return (
    <CreateSheet
      resource="websites"
      title="New website"
      redirect={false}
      open={open}
      onOpenChange={onOpenChange}
      defaultValues={defaultValues}
    >
      <WebsiteInputs />
    </CreateSheet>
  );
};

export const WebsiteEditSheet = ({
  id,
  open,
  onOpenChange,
}: {
  id: Identifier;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) => (
  <EditSheet
    resource="websites"
    id={id}
    title="Edit website"
    redirect={false}
    open={open}
    onOpenChange={onOpenChange}
  >
    <WebsiteInputs />
  </EditSheet>
);
