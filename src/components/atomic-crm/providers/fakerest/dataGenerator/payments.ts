import { datatype, name, random } from "faker/locale/en_US";

import type { Payment } from "../../../billing/types";
import type { Db } from "./types";

const DAY = 24 * 60 * 60 * 1000;

/** A few months of Stripe payments from client businesses: setup fees, then monthly plans. */
export const generatePayments = (db: Db): Payment[] =>
  Array.from(Array(14).keys()).map((id) => {
    const company = random.arrayElement(db.companies);
    const kind: Payment["kind"] = id % 4 === 0 ? "first_payment" : "monthly";
    const paidAt = new Date(
      Date.now() - datatype.number({ min: 0, max: 90 }) * DAY,
    ).toISOString();
    return {
      id,
      paid_at: paidAt,
      created_at: paidAt,
      kind,
      status: id === 5 ? "failed" : "paid",
      amount_cents: kind === "first_payment" ? 50000 : 4900,
      currency: "usd",
      customer_name: company.name,
      customer_email: null,
      plan_id: null,
      deal_id: null,
      signed_name: kind === "first_payment" ? name.findName() : null,
    };
  });
