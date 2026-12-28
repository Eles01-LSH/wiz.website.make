-- WIZ CNI 개소식 초청장 — 공간 사진/주차 안내 이미지 저장소 (Supabase Storage)
-- Supabase 대시보드 > SQL Editor 에서 전체를 한 번에 실행하세요.

-- ============================================================
-- 1. opening-assets 버킷 생성 (공개)
--    초청장 페이지에 바로 노출되는 이미지라 공개 버킷으로 만들고,
--    업로드는 관리자만, 조회(공개 URL)는 누구나 가능하게 한다.
-- ============================================================
insert into storage.buckets (id, name, public)
values ('opening-assets', 'opening-assets', true)
on conflict (id) do nothing;

drop policy if exists "anyone can view opening assets" on storage.objects;
create policy "anyone can view opening assets"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'opening-assets');

drop policy if exists "admins can upload opening assets" on storage.objects;
create policy "admins can upload opening assets"
  on storage.objects
  for insert
  to authenticated
  with check (bucket_id = 'opening-assets' and public.is_admin());

drop policy if exists "admins can delete opening assets" on storage.objects;
create policy "admins can delete opening assets"
  on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'opening-assets' and public.is_admin());
