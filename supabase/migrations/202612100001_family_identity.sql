-- Family Platform Community identity foundation. Apply to a NEW Supabase project first.
begin;
create schema if not exists family_private;
revoke all on schema family_private from public;
grant usage on schema family_private to authenticated;
create table public.families (
 id uuid primary key default gen_random_uuid(),
 name text not null check (char_length(trim(name)) between 1 and 100),
 created_at timestamptz not null default now()
);
create table public.family_members (
 family_id uuid not null references public.families(id) on delete cascade,
 user_id uuid not null references auth.users(id) on delete restrict,
 display_name text not null check (char_length(trim(display_name)) between 1 and 100),
 role text not null check (role in ('owner','admin','member','restricted')),
 joined_at timestamptz not null default now(),
 primary key(family_id,user_id)
);
create unique index family_one_owner on public.family_members(family_id) where role='owner';
create index family_members_user_idx on public.family_members(user_id);
create table public.family_invitations (
 id uuid primary key default gen_random_uuid(),
 family_id uuid not null references public.families(id) on delete cascade,
 email text not null check (char_length(email) between 3 and 254),
 role text not null check (role in ('member','restricted')),
 created_by uuid not null references auth.users(id) on delete restrict,
 created_at timestamptz not null default now(),
 expires_at timestamptz not null default (now()+interval '7 days'),
 accepted_at timestamptz,
 revoked_at timestamptz
);
create table public.service_permissions (
 family_id uuid not null,
 user_id uuid not null,
 service text not null check(service in ('finance','activity','education','health','home','vault')),
 access_level text not null check(access_level in ('none','read','write')),
 primary key(family_id,user_id,service),
 foreign key(family_id,user_id) references public.family_members(family_id,user_id) on delete cascade
);
create function family_private.role_for(fid uuid) returns text
language sql stable security definer set search_path='' as $$
 select role from public.family_members where family_id=fid and user_id=auth.uid()
$$;
revoke all on function family_private.role_for(uuid) from public;
grant execute on function family_private.role_for(uuid) to authenticated;
alter table public.families enable row level security;
alter table public.family_members enable row level security;
alter table public.family_invitations enable row level security;
alter table public.service_permissions enable row level security;
revoke all on public.families,public.family_members,public.family_invitations,public.service_permissions from anon,authenticated;
grant select on public.families,public.family_members,public.family_invitations,public.service_permissions to authenticated;
create policy families_read on public.families for select to authenticated using (family_private.role_for(id) is not null);
create policy members_read on public.family_members for select to authenticated using (user_id=auth.uid() or family_private.role_for(family_id) in ('owner','admin','member'));
create policy invites_read on public.family_invitations for select to authenticated using (family_private.role_for(family_id) in ('owner','admin'));
create policy permissions_read on public.service_permissions for select to authenticated using (user_id=auth.uid() or family_private.role_for(family_id) in ('owner','admin'));
create function public.create_family(p_name text,p_display_name text) returns uuid
language plpgsql security definer set search_path='' as $$
declare fid uuid;
begin
 if auth.uid() is null then raise exception 'Authentication required'; end if;
 insert into public.families(name) values(trim(p_name)) returning id into fid;
 insert into public.family_members(family_id,user_id,display_name,role) values(fid,auth.uid(),trim(p_display_name),'owner');
 return fid;
end $$;
create function public.invite_family_member(p_family_id uuid,p_email text,p_role text default 'member') returns uuid
language plpgsql security definer set search_path='' as $$
declare iid uuid;
begin
 if coalesce(family_private.role_for(p_family_id),'') not in ('owner','admin') then raise exception 'Access denied'; end if;
 if p_role is null or p_role not in ('member','restricted') then raise exception 'Invalid role'; end if;
 if p_email is null or trim(p_email) !~ '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]+$' then raise exception 'Invalid email'; end if;
 insert into public.family_invitations(family_id,email,role,created_by) values(p_family_id,lower(trim(p_email)),p_role,auth.uid()) returning id into iid;
 return iid;
end $$;
create function public.accept_family_invitation(p_invitation_id uuid,p_display_name text) returns uuid
language plpgsql security definer set search_path='' as $$
declare inv public.family_invitations%rowtype; verified_email text;
begin
 select lower(email) into verified_email from auth.users where id=auth.uid() and email_confirmed_at is not null;
 if verified_email is null then raise exception 'Verified email required'; end if;
 select * into inv from public.family_invitations where id=p_invitation_id for update;
 if not found or inv.email<>verified_email or inv.accepted_at is not null or inv.revoked_at is not null or inv.expires_at<=now() then raise exception 'Invalid or expired invitation'; end if;
 if coalesce((select role from public.family_members where family_id=inv.family_id and user_id=inv.created_by),'') not in ('owner','admin') then raise exception 'Invitation no longer valid'; end if;
 insert into public.family_members(family_id,user_id,display_name,role) values(inv.family_id,auth.uid(),trim(p_display_name),inv.role) on conflict(family_id,user_id) do nothing;
 update public.family_invitations set accepted_at=now() where id=inv.id;
 return inv.family_id;
end $$;
create function public.revoke_family_invitation(p_invitation_id uuid) returns void
language plpgsql security definer set search_path='' as $$
begin
 update public.family_invitations set revoked_at=now() where id=p_invitation_id and accepted_at is null and revoked_at is null and family_private.role_for(family_id) in ('owner','admin');
 if not found then raise exception 'Access denied or invitation unavailable'; end if;
end $$;
create function public.set_family_member_role(p_family_id uuid,p_user_id uuid,p_role text) returns void
language plpgsql security definer set search_path='' as $$
begin
 if coalesce(family_private.role_for(p_family_id),'')<>'owner' or p_role is null or p_role not in ('admin','member','restricted') then raise exception 'Access denied'; end if;
 update public.family_members set role=p_role where family_id=p_family_id and user_id=p_user_id and role<>'owner';
 if not found then raise exception 'Member unavailable'; end if;
end $$;
create function public.set_service_permission(p_family_id uuid,p_user_id uuid,p_service text,p_access text) returns void
language plpgsql security definer set search_path='' as $$
begin
 if coalesce(family_private.role_for(p_family_id),'')<>'owner' then raise exception 'Access denied'; end if;
 if not exists(select 1 from public.family_members where family_id=p_family_id and user_id=p_user_id and role<>'owner') then raise exception 'Member unavailable'; end if;
 insert into public.service_permissions(family_id,user_id,service,access_level) values(p_family_id,p_user_id,p_service,p_access)
 on conflict(family_id,user_id,service) do update set access_level=excluded.access_level;
end $$;
create function public.family_service_access(p_family_id uuid,p_service text) returns text
language sql stable security definer set search_path='' as $$
 select case when m.role='owner' then 'write' else coalesce(p.access_level,'none') end
 from public.family_members m left join public.service_permissions p on p.family_id=m.family_id and p.user_id=m.user_id and p.service=p_service
 where m.family_id=p_family_id and m.user_id=auth.uid() and p_service in ('finance','activity','education','health','home','vault')
$$;
revoke all on function public.create_family(text,text),public.invite_family_member(uuid,text,text),public.accept_family_invitation(uuid,text),public.revoke_family_invitation(uuid),public.set_family_member_role(uuid,uuid,text),public.set_service_permission(uuid,uuid,text,text),public.family_service_access(uuid,text) from public,anon;
grant execute on function public.create_family(text,text),public.invite_family_member(uuid,text,text),public.accept_family_invitation(uuid,text),public.revoke_family_invitation(uuid),public.set_family_member_role(uuid,uuid,text),public.set_service_permission(uuid,uuid,text,text),public.family_service_access(uuid,text) to authenticated;
commit;
