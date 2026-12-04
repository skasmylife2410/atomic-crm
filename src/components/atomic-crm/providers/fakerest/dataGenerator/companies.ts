import {
  address,
  company,
  datatype,
  internet,
  lorem,
  phone,
  random,
} from "faker/locale/en_US";

import { randomDate, weightedArrayElement, weightedBoolean } from "./utils";
import {
  defaultCompanySectors,
  defaultHomeZipcode,
} from "../../../root/defaultConfiguration";
import { zipsWithin } from "../../../geo/distance";
import type { Company, LeadStatus, RAFile } from "../../../types";
import type { Db } from "./types";

const sizes = [1, 10, 50, 250, 500];

// Most demo businesses sit within 10 miles of home base, so the distance
// filter has something to show; the rest are scattered across the country.
const nearbyZips = zipsWithin(10, defaultHomeZipcode);

const regex = /\W+/;

export const generateCompanies = (db: Db, size = 55): Required<Company>[] => {
  return Array.from(Array(size).keys()).map((id) => {
    const name = company.companyName();
    // About half the businesses have been visited and rated.
    const leadStatus = weightedArrayElement(
      [null, "yellow", "warm", "green"],
      [10, 4, 4, 2],
    ) as LeadStatus | null;
    const isNearby = weightedBoolean(80);
    // Most leads have no website yet: that is why they are leads.
    const hasWebsite = weightedBoolean(40);
    const isChecked = weightedBoolean(60);
    return {
      id,
      name: name,
      logo: {
        title: lorem.text(1),
        src: `https://marmelab.com/react-admin-crm/logos/${id}.png`,
      } as RAFile,
      sector: random.arrayElement(defaultCompanySectors).value,
      size: random.arrayElement(sizes) as 1 | 10 | 50 | 250 | 500,
      linkedin_url: `https://www.linkedin.com/company/${name
        .toLowerCase()
        .replace(regex, "_")}`,
      website: hasWebsite ? internet.url() : null,
      phone_number: phone.phoneNumber(),
      // Most small businesses list a general address; some list none.
      email: datatype.boolean()
        ? `info@${name.toLowerCase().replace(regex, "")}.example.com`
        : null,
      address: address.streetAddress(),
      zipcode: isNearby ? random.arrayElement(nearbyZips) : address.zipCode(),
      city: isNearby ? "Chicago" : address.city(),
      state_abbr: isNearby ? "IL" : address.stateAbbr(),
      nb_contacts: 0,
      nb_deals: 0,
      lead_status: leadStatus,
      lead_status_at: leadStatus
        ? randomDate(
            new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
          ).toISOString()
        : null,
      do_not_call: weightedBoolean(5),
      do_not_email: weightedBoolean(5),
      on_dnc_registry: isChecked ? weightedBoolean(15) : null,
      dnc_checked_at: isChecked
        ? randomDate(
            new Date(Date.now() - 20 * 24 * 60 * 60 * 1000),
          ).toISOString()
        : null,
      // at least 1/3rd of companies for Jane Doe
      sales_id: datatype.number(2) === 0 ? 0 : random.arrayElement(db.sales).id,
      created_at: randomDate().toISOString(),
      description: lorem.paragraph(),
      revenue: random.arrayElement(["$1M", "$10M", "$100M", "$1B"]),
      tax_identifier: random.alphaNumeric(10),
      country: random.arrayElement(["USA", "France", "UK"]),
      context_links: [],
    };
  });
};
