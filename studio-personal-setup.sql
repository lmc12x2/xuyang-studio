begin;
-- A database ownership identity only: no email, password or interactive sign-in.
insert into auth.users(id) values('b781698b-3ff5-482e-9774-f1a57e8180f3') on conflict(id) do nothing;
insert into public.studio_workspaces(id,name) values('aed75fcf-8373-4dfe-952d-8cc56b48b7d6','LANCE 的創作工作站') on conflict(id) do nothing;
insert into public.studio_members(workspace_id,user_id,role,display_name) values('aed75fcf-8373-4dfe-952d-8cc56b48b7d6','b781698b-3ff5-482e-9774-f1a57e8180f3','owner','LANCE') on conflict do nothing;
grant select on public.studio_workspaces,public.studio_members to service_role;
grant select,insert,update on public.studio_projects,public.studio_clients,public.studio_assets to service_role;
grant select,insert on public.studio_versions,public.studio_comments to service_role;
grant execute on function public.studio_valid_document(jsonb) to service_role;
commit;
