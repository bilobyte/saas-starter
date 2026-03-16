create or replace function access.is_owner(p_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = auth
as $$
  select exists (
    select 1
    from auth.users
    where id = p_user_id
    and raw_app_meta_data->>'role' = 'owner'
  );
$$;

create or replace function access.has_admin_location_membership(
  p_user_id uuid,
  p_location_id uuid
) returns boolean
language sql
stable
as $$
  select
      -- implicit owner access
      access.is_owner(p_user_id)
    OR
    -- explicit membership
    exists (
      select 1
      from access.admin_location_membership m
      where m.user_id = p_user_id
        and m.location_id = p_location_id
    );
$$;

grant usage on schema access to authenticated;
grant execute on function access.is_owner(uuid) to authenticated;
grant execute on function access.has_admin_location_membership(uuid, uuid) to authenticated;