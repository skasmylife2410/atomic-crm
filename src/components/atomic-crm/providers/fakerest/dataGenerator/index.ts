import { generateAgentRequests } from "./agentRequests";
import { generateBillingPlans } from "./billingPlans";
import { generateCompanies } from "./companies";
import { generateContactNotes } from "./contactNotes";
import { generateContacts } from "./contacts";
import { generateDealNotes } from "./dealNotes";
import { generateDeals } from "./deals";
import { generateInteractions } from "./interactions";
import { finalize } from "./finalize";
import { generatePayments } from "./payments";
import { generateSales } from "./sales";
import { generateTags } from "./tags";
import { generateTasks } from "./tasks";
import type { Db } from "./types";
import { generateWebsites } from "./websites";

export default (): Db => {
  const db = {} as Db;
  db.sales = generateSales(db);
  db.tags = generateTags(db);
  db.companies = generateCompanies(db);
  db.contacts = generateContacts(db);
  db.contact_notes = generateContactNotes(db);
  db.deals = generateDeals(db);
  db.deal_notes = generateDealNotes(db);
  db.interactions = generateInteractions(db);
  db.agent_requests = generateAgentRequests(db);
  db.tasks = generateTasks(db);
  db.websites = generateWebsites(db);
  db.payments = generatePayments(db);
  db.billing_plans = generateBillingPlans();
  db.configuration = [
    {
      id: 1,
      config: {} as Db["configuration"][number]["config"],
    },
  ];
  finalize(db);

  return db;
};
