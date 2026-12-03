-- SECURITY DEFINER functions that the public API (/rest/v1/rpc) exposed to
-- anyone holding the publishable key.

-- Trigger functions run when their trigger fires; nobody calls them directly.
revoke all on function public.cleanup_note_attachments() from public, anon, authenticated;
revoke all on function public.handle_contact_note_created_or_updated() from public, anon, authenticated;
revoke all on function public.handle_new_user() from public, anon, authenticated;
revoke all on function public.handle_update_user() from public, anon, authenticated;

-- Only RLS policies for signed-in users call it.
revoke all on function public.is_admin() from public, anon;
