-- Public bucket for images uploaded from /admin. Files are WebP only, written
-- by the server with the service role key (which bypasses RLS); the public
-- can only read them through the bucket's public URLs. No policies are added
-- for anon/authenticated, so nobody else can upload, change or delete files.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('website-media', 'website-media', true, 10485760, array['image/webp'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;
