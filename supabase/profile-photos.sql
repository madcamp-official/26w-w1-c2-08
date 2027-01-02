-- 프로필 사진 칸과 저장소를 더한다.
-- reviews-and-photos.sql을 실행한 뒤에 한 번 실행한다. 더하기만 해서, 이미 들어 있는 데이터는 그대로 남는다.
begin;

-- 사진은 "내 번호/사진 이름.jpg"로 저장한다. 비어 있으면 기본 그림이 나온다.
alter table public.profiles add column photo_path text check (photo_path like id::text || '/%');
grant update (photo_path) on public.profiles to authenticated;

-- 닉네임처럼 누구나 볼 수 있는 저장소이다. 내 폴더에만 올리고 지울 수 있다.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('profile-photos', 'profile-photos', true, 1048576, array['image/jpeg']);
create policy "내 프로필 사진 올리기" on storage.objects for insert to authenticated
  with check (bucket_id = 'profile-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "내 프로필 사진 보기" on storage.objects for select to authenticated
  using (bucket_id = 'profile-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "내 프로필 사진 지우기" on storage.objects for delete to authenticated
  using (bucket_id = 'profile-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);

commit;
