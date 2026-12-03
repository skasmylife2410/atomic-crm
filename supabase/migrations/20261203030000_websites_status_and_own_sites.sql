-- Websites can be the agency's own sites, not only samples and client sites,
-- and carry a status so the portfolio can be filtered and presented.
alter table public.websites drop constraint websites_kind_check;
alter table public.websites
    add constraint websites_kind_check check (kind in ('sample', 'client', 'own'));

alter table public.websites add column status text not null default 'preview';
alter table public.websites
    add constraint websites_status_check check (status in ('live', 'preview', 'draft', 'archived'));
