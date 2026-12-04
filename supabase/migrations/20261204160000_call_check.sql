-- Whether a business may be called or emailed: the owner's own do-not-call and
-- do-not-email lists, plus the result of checking the number against the
-- National Do Not Call Registry (null until checked).
alter table public.companies add column do_not_call boolean not null default false;
alter table public.companies add column do_not_email boolean not null default false;
alter table public.companies add column on_dnc_registry boolean;
alter table public.companies add column dnc_checked_at timestamp with time zone;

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
    c.email,
    c.do_not_call,
    c.do_not_email,
    c.on_dnc_registry,
    c.dnc_checked_at
from public.companies c
    left join public.deals d on c.id = d.company_id
    left join public.contacts co on c.id = co.company_id
group by c.id;
