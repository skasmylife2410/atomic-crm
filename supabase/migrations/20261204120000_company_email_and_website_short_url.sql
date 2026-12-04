-- A business can have a general email address, so a list of businesses can be
-- emailed at once; a website keeps the short link that is easy to show on a phone.
alter table public.companies add column email text;

alter table public.websites add column short_url text;
alter table public.websites
    add constraint websites_short_url_check check (short_url is null or short_url ~* '^https?://');

create or replace view public.companies_summary with (security_invoker = on) as
select
    c.id,
    c.created_at,
    c.name,
    c.sector,
    c.size,
    c.linkedin_url,
    c.website,
    c.phone_number,
    c.address,
    c.zipcode,
    c.city,
    c.state_abbr,
    c.sales_id,
    c.context_links,
    c.country,
    c.description,
    c.revenue,
    c.tax_identifier,
    c.logo,
    count(distinct d.id) as nb_deals,
    count(distinct co.id) as nb_contacts,
    c.lead_status,
    c.lead_status_at,
    -- Last so the view can be replaced in place: Postgres only appends view columns.
    c.email
from public.companies c
    left join public.deals d on c.id = d.company_id
    left join public.contacts co on c.id = co.company_id
group by c.id;
