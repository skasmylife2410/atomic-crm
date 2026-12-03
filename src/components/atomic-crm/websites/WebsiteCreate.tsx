import { CreateBase, Form } from "ra-core";
import { CancelButton } from "@/components/admin/cancel-button";
import { SaveButton } from "@/components/admin/form";
import { Card, CardContent } from "@/components/ui/card";

import { WebsiteInputs } from "./WebsiteInputs";
import { useWebsiteDefaults } from "./useWebsiteDefaults";

export const WebsiteCreate = () => {
  const defaultValues = useWebsiteDefaults();
  return (
    <CreateBase redirect="list">
      <div className="mt-2 max-w-2xl">
        <Form defaultValues={defaultValues}>
          <Card>
            <CardContent>
              <WebsiteInputs />
              <div
                role="toolbar"
                className="flex pt-4 flex-row justify-end gap-2"
              >
                <CancelButton />
                <SaveButton label="Add website" />
              </div>
            </CardContent>
          </Card>
        </Form>
      </div>
    </CreateBase>
  );
};
