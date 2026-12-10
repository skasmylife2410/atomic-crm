import type {
  AgentRequest,
  Company,
  Contact,
  ContactNote,
  Deal,
  DealNote,
  Interaction,
  Sale,
  Tag,
  Task,
  Website,
} from "../../../types";
import type { BillingPlan, Payment } from "../../../billing/types";
import type { ConfigurationContextValue } from "../../../root/ConfigurationContext";

export interface Db {
  companies: Company[];
  contacts: Contact[];
  contact_notes: ContactNote[];
  deals: Deal[];
  deal_notes: DealNote[];
  interactions: Interaction[];
  agent_requests: AgentRequest[];
  sales: Sale[];
  tags: Tag[];
  tasks: Task[];
  websites: Website[];
  payments: Payment[];
  billing_plans: BillingPlan[];
  configuration: Array<{ id: number; config: ConfigurationContextValue }>;
}
