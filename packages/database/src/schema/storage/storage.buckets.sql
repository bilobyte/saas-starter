-- Global assets bucket (org-wide media library)
-- Public read, owner-only writes (enforced via RLS)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
    'assets',
    'assets',
    true,
    5242880, -- 5 MB
    array['image/png', 'image/jpeg', 'image/webp', 'image/gif']
)
on conflict (id) do update set
    public            = excluded.public,
    file_size_limit   = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

-- Location-scoped assets bucket
-- Public read, owner + location_manager writes (enforced via RLS)
-- Files stored as: {location_id}/filename.png
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
    'location-assets',
    'location-assets',
    true,
    5242880, -- 5 MB
    array['image/png', 'image/jpeg', 'image/webp', 'image/gif']
)
on conflict (id) do update set
    public            = excluded.public,
    file_size_limit   = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;
