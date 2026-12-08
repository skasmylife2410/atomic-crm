-- The full name a customer types at checkout to sign the service agreement.
alter table "public"."payments" add column "signed_name" text;
