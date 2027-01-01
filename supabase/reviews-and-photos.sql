-- 구매 후기 저장 함수, 도감 사진 칸, 사진 저장소 만들기
-- schema.sql을 실행한 프로젝트의 SQL Editor에 전체를 붙여넣고 한 번만 실행한다.
-- 칸과 함수를 더하기만 해서, 이미 들어 있는 데이터는 그대로 남는다.
begin;

-- 1. 후기 저장 ----------------------------------------------------------
-- 후기, 산 구성품, 보유 표시를 한 함수에서 저장한다. 하나라도 실패하면 모두 취소된다.
-- security invoker라서 로그인한 사람의 권한(schema.sql의 policy)이 그대로 적용된다.
-- p_id가 비어 있으면 새 후기, 있으면 수정이다.
create function public.save_review(
  p_id bigint, p_series_id bigint, p_item_ids bigint[], p_body text, p_photo_path text,
  p_region text, p_shop_name text, p_bought_precision text, p_bought_on date, p_is_public boolean,
  p_stock_quantity integer, p_stock_level text
) returns bigint
language plpgsql security invoker set search_path = '' as $$
declare
  v_id bigint;
  v_series_id bigint := p_series_id;
  v_today date := (now() at time zone 'Asia/Seoul')::date;
  v_new_items bigint[];
begin
  if auth.uid() is null then raise exception '로그인해 주세요.'; end if;
  if coalesce(cardinality(p_item_ids), 0) = 0 then raise exception '산 구성품을 하나 이상 골라 주세요.'; end if;
  if coalesce(trim(p_body), '') = '' and p_photo_path is null then raise exception '사진과 후기 중 하나는 남겨 주세요.'; end if;
  if p_bought_on > v_today then raise exception '산 날짜는 미래일 수 없어요.'; end if;

  if p_id is null then
    insert into public.reviews (series_id, body, photo_path, region, shop_name, bought_precision, bought_on, is_public)
    values (p_series_id, nullif(trim(p_body), ''), p_photo_path, p_region, p_shop_name, p_bought_precision, p_bought_on, p_is_public)
    returning id into v_id;
  else
    -- 어느 시리즈의 후기인지는 바꾸지 않는다.
    update public.reviews
    set body = nullif(trim(p_body), ''), photo_path = p_photo_path, region = p_region, shop_name = p_shop_name,
        bought_precision = p_bought_precision, bought_on = p_bought_on, is_public = p_is_public
    where id = p_id and user_id = auth.uid()
    returning id, series_id into v_id, v_series_id;
    if v_id is null then raise exception '내가 쓴 후기만 고칠 수 있어요.'; end if;
  end if;

  if exists (
    select 1 from unnest(p_item_ids) as x (item_id)
    where not exists (select 1 from public.items i where i.id = x.item_id and i.series_id = v_series_id)
  ) then raise exception '이 시리즈에 없는 구성품이에요.'; end if;

  -- 이번에 새로 고른 구성품만 보유로 표시한다.
  -- 전에 고른 것까지 다시 표시하면, 시리즈 상세에서 취소한 보유가 후기를 고칠 때 되살아난다.
  select array_agg(distinct x.item_id) into v_new_items from unnest(p_item_ids) as x (item_id)
  where not exists (select 1 from public.review_items r where r.review_id = v_id and r.item_id = x.item_id);

  delete from public.review_items where review_id = v_id and item_id <> all (p_item_ids);
  insert into public.review_items (review_id, item_id)
  select v_id, x.item_id from unnest(v_new_items) as x (item_id);
  insert into public.user_items (item_id, status)
  select x.item_id, 'owned' from unnest(v_new_items) as x (item_id)
  on conflict (user_id, item_id) do update set status = 'owned';

  -- 후기를 쓰면서 매장에 남은 수량도 함께 올린 경우
  if p_stock_quantity is not null or p_stock_level is not null then
    if p_id is not null or not p_is_public or p_shop_name is null or p_region is null
      or p_bought_precision <> 'day' or p_bought_on < v_today - 7 then
      raise exception '재고는 일주일 안에 산 공개 후기에서만 함께 올릴 수 있어요.';
    end if;
    insert into public.stock_reports (series_id, region, shop_name, quantity, level, seen_on)
    values (v_series_id, p_region, p_shop_name, p_stock_quantity, p_stock_level, p_bought_on);
  end if;

  return v_id;
end $$;
revoke execute on function public.save_review from public, anon;
grant execute on function public.save_review to authenticated;

-- 2. 도감 사진 칸 -------------------------------------------------------
-- 재고와 후기에는 photo_path가 이미 있고 시리즈에만 없어서 더한다. 비워둘 수 있다.
alter table public.series add column photo_path text;

-- 3. 사진 저장소 --------------------------------------------------------
-- stock-photos: 진열대 사진. 재고는 모두에게 공개라서 주소만 있으면 볼 수 있다.
-- series-photos: 도감 사진. 도감도 모두에게 공개다.
-- review-photos: 후기 사진. "나만 보기"가 있어서 비공개 저장소에 두고, 볼 수 있는 사람에게만 잠깐 열리는 주소를 준다.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('stock-photos', 'stock-photos', true, 5242880, array['image/jpeg']),
  ('series-photos', 'series-photos', true, 5242880, array['image/jpeg']),
  ('review-photos', 'review-photos', false, 5242880, array['image/jpeg']);

-- 사진은 "내 번호/사진 이름.jpg"로 저장한다. 첫 폴더 이름이 내 번호일 때만 올리고 지울 수 있다.
create policy "내 사진 올리기" on storage.objects for insert to authenticated
  with check (bucket_id in ('stock-photos', 'series-photos', 'review-photos')
    and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "내 사진 보기" on storage.objects for select to authenticated
  using (bucket_id in ('stock-photos', 'series-photos', 'review-photos')
    and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "내 사진 지우기" on storage.objects for delete to authenticated
  using (bucket_id in ('stock-photos', 'series-photos', 'review-photos')
    and (storage.foldername(name))[1] = (select auth.uid())::text);

-- 공개 후기의 사진은 누구나 본다. 후기를 쓴 사람의 폴더인지도 확인해서, 남의 사진 주소를 내 후기에 적어도 열리지 않는다.
create policy "공개 후기 사진 보기" on storage.objects for select to anon, authenticated
  using (bucket_id = 'review-photos' and exists (
    select 1 from public.reviews r
    where r.photo_path = name and r.is_public and (storage.foldername(name))[1] = r.user_id::text));

create index on public.reviews (photo_path);

commit;
