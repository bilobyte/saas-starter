
-- RLS FOR BUCKET assets

drop policy if exists "assets: public can select" on storage.objects;
create policy "assets: public can select"
    on storage.objects for select
    using (
        bucket_id = 'assets'
    );

drop policy if exists "assets: owner can insert" on storage.objects;
create policy "assets: owner can insert"
    on storage.objects for insert
    to authenticated
    with check (
        bucket_id = 'assets'
        and access.is_owner(auth.uid())
    );

drop policy if exists "assets: owner can update" on storage.objects;
create policy "assets: owner can update"
    on storage.objects for update
    to authenticated
    using (
        bucket_id = 'assets'
        and access.is_owner(auth.uid())
    )
    with check (
        bucket_id = 'assets'
        and access.is_owner(auth.uid())
    );

drop policy if exists "assets: owner can delete" on storage.objects;
create policy "assets: owner can delete"
    on storage.objects for delete
    to authenticated
    using (
        bucket_id = 'assets'
        and access.is_owner(auth.uid())
    );

-- RLS FOR BUCKET location-assets

drop policy if exists "location-assets: public can select" on storage.objects;
create policy "location-assets: public can select"
    on storage.objects for select
    using (
        bucket_id = 'location-assets'
    );

drop policy if exists "location-assets: member can insert" on storage.objects;
create policy "location-assets: member can insert"
    on storage.objects for insert
    to authenticated
    with check (
        bucket_id = 'location-assets'
        and access.has_admin_location_membership(
            auth.uid(),
            (storage.foldername(storage.objects.name))[1]::uuid
        )
    );

drop policy if exists "location-assets: member can update" on storage.objects;
create policy "location-assets: member can update"
    on storage.objects for update
    to authenticated
    using (
        bucket_id = 'location-assets'
        and access.has_admin_location_membership(
            auth.uid(),
            (storage.foldername(storage.objects.name))[1]::uuid
        )
    )
    with check (
        bucket_id = 'location-assets'
        and access.has_admin_location_membership(
            auth.uid(),
            (storage.foldername(storage.objects.name))[1]::uuid
        )
    );

drop policy if exists "location-assets: member can delete" on storage.objects;
create policy "location-assets: member can delete"
    on storage.objects for delete
    to authenticated
    using (
        bucket_id = 'location-assets'
        and access.has_admin_location_membership(
            auth.uid(),
            (storage.foldername(storage.objects.name))[1]::uuid
        )
    );
