import { CreateBase, Form, useGetIdentity } from "ra-core";
import { CancelButton } from "@/components/admin/cancel-button";
import { SaveButton } from "@/components/admin/form";
import { Card, CardContent } from "@/components/ui/card";

import { WebsiteInputs } from "./WebsiteInputs";

export const WebsiteCreate = () => {
  const { identity } = useGetIdentity();
  return (
    <CreateBase redirect="list">
      <div className="mt-2 max-w-2xl">
        <Form defaultValues={{ kind: "sample", sales_id: identity?.id }}>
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
