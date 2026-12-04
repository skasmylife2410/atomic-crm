import { datatype, lorem, random } from "faker/locale/en_US";

import type { Interaction, InteractionKind } from "../../../types";
import { OUTCOMES } from "../../../interactions/interactionKinds";
import type { Db } from "./types";
import { randomDate, weightedBoolean } from "./utils";

const NB_INTERACTIONS = 120;
const kinds: InteractionKind[] = ["call", "call", "visit", "text", "email"];

export const generateInteractions = (db: Db): Interaction[] =>
  Array.from(Array(NB_INTERACTIONS).keys()).map((id) => {
    const company = random.arrayElement(db.companies);
    const kind = random.arrayElement(kinds);
    return {
      id,
      company_id: company.id,
      sales_id: company.sales_id ?? 0,
      kind,
      outcome: random.arrayElement(OUTCOMES[kind]).value,
      note: weightedBoolean(50)
        ? lorem.sentences(datatype.number({ min: 1, max: 2 }))
        : null,
      date: randomDate(new Date(company.created_at)).toISOString(),
    };
  });
