-- Price lists: the main plans, the cheaper second tier in US dollars ("lite"),
-- and the same tier in Colombian pesos ("co").
alter table "public"."billing_plans" add column "currency" text not null default 'usd';
alter table "public"."billing_plans" add column "price_list" text not null default 'main';
