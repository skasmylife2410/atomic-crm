import { Mail } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";

import type { Company } from "../types";
import { EmailBusinessesDialog } from "./EmailBusinessesDialog";
import { useListedCompanies } from "./useListedCompanies";

/** Desktop toolbar action: write one email to every business in the current list. */
export const EmailListButton = () => {
  const { count, fetchAll, isTooMany } = useListedCompanies();
  const [companies, setCompanies] = useState<Company[] | null>(null);
  return (
    <>
      <Button
        variant="outline"
        size="sm"
        disabled={count === 0 || isTooMany}
        onClick={async () => setCompanies(await fetchAll())}
      >
        <Mail />
        Email
      </Button>
      {companies ? (
        <EmailBusinessesDialog
          companies={companies}
          open
          onClose={() => setCompanies(null)}
        />
      ) : null}
    </>
  );
};
