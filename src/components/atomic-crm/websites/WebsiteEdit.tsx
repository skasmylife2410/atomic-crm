import { EditBase, Form } from "ra-core";
import { Card, CardContent } from "@/components/ui/card";

import { FormToolbar } from "../layout/FormToolbar";
import { WebsiteInputs } from "./WebsiteInputs";

export const WebsiteEdit = () => (
  <EditBase actions={false} redirect="list">
    <div className="mt-2 max-w-2xl">
      <Form>
        <Card>
          <CardContent>
            <WebsiteInputs />
            <FormToolbar />
          </CardContent>
        </Card>
      </Form>
    </div>
  </EditBase>
);
