-- Price lists: the main plans in US dollars ("main"), and the same plans in
-- Colombian pesos, cheaper and without month to month ("co").
alter table "public"."billing_plans" add column "currency" text not null default 'usd';
alter table "public"."billing_plans" add column "price_list" text not null default 'main';
