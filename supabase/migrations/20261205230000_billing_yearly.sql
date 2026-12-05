-- Prepaid yearly plans: one price per year, no setup or monthly fee.
alter table "public"."billing_plans" add column "yearly_cents" integer;
