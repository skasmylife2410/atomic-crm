import { required } from "ra-core";
import { ReferenceInput } from "@/components/admin/reference-input";
import { SelectInput } from "@/components/admin/select-input";
import { TextInput } from "@/components/admin/text-input";

import { AutocompleteCompanyInput } from "../companies/AutocompleteCompanyInput";
import { websiteKindChoices } from "./websiteKinds";

const isHttpUrl = (value: string) =>
  value && !/^https?:\/\/\S+$/i.test(value)
    ? "Must start with http:// or https://"
    : undefined;

export const WebsiteInputs = () => (
  <div className="flex flex-col gap-4 p-1">
    <TextInput source="name" validate={required()} helperText={false} />
    <TextInput
      source="url"
      label="Link"
      validate={[required(), isHttpUrl]}
      helperText={false}
    />
    <SelectInput
      source="kind"
      label="Type"
      choices={websiteKindChoices}
      validate={required()}
      helperText={false}
    />
    <ReferenceInput source="company_id" reference="companies">
      <AutocompleteCompanyInput label="Business" />
    </ReferenceInput>
    <TextInput source="description" multiline rows={3} helperText={false} />
  </div>
);
