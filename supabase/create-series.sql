-- 구성품 사진 칸과 시리즈 등록 함수 만들기
-- schema.sql과 reviews-and-photos.sql을 실행한 프로젝트의 SQL Editor에 전체를 붙여넣고 실행한다.
-- 칸과 함수를 더하기만 해서 이미 들어 있는 데이터는 그대로 남는다. 여러 번 실행해도 괜찮다.
begin;

-- 사진이 없으면 비워 두고, 화면에서 기본 캐릭터를 보여준다.
alter table public.items add column if not exists photo_path text;

-- 사진 칸이 없던 예전 함수를 지운다.
drop function if exists public.create_series(text, text[], text, text, integer, text, text[]);

-- 작품, 시리즈, 구성품을 한 함수에서 저장한다. 하나라도 실패하면 모두 취소되어 구성품 없는 시리즈가 남지 않는다.
-- security invoker라서 로그인한 사람의 권한(schema.sql의 policy)이 그대로 적용된다.
-- p_item_photos는 p_items와 같은 순서이고, 사진이 없는 자리는 null이다.
create or replace function public.create_series(
  p_work_name text, p_types text[], p_name text, p_goods_type text, p_price integer, p_currency text,
  p_photo_path text, p_items text[], p_item_photos text[]
) returns bigint
language plpgsql security invoker set search_path = '' as $$
declare
  v_work_id bigint;
  v_series_id bigint;
begin
  if auth.uid() is null then raise exception '로그인해 주세요.'; end if;
  if coalesce(cardinality(p_items), 0) not between 1 and 100 then raise exception '구성품은 1개부터 100개까지 적을 수 있어요.'; end if;

  -- 띄어쓰기와 대소문자만 다른 작품이 이미 있으면 그것을 쓴다. 이때 분류는 바꾸지 않는다.
  select id into v_work_id from public.works
  where name_key = lower(regexp_replace(p_work_name, '\s', '', 'g'));
  if v_work_id is null then
    if coalesce(cardinality(p_types), 0) = 0 then raise exception '작품 분류를 하나 이상 골라 주세요.'; end if;
    insert into public.works (name, types) values (trim(p_work_name), p_types) returning id into v_work_id;
  end if;

  if exists (
    select 1 from public.series
    where work_id = v_work_id and name_key = lower(regexp_replace(p_name, '\s', '', 'g'))
  ) then raise exception '이미 도감에 있는 시리즈예요.'; end if;

  insert into public.series (work_id, name, goods_type, price, currency, photo_path)
  values (v_work_id, trim(p_name), p_goods_type, p_price, p_currency, p_photo_path)
  returning id into v_series_id;

  -- 적은 순서를 sort_order에 남긴다.
  insert into public.items (series_id, name, sort_order, photo_path)
  select v_series_id, trim(x.name), x.n, p_item_photos[x.n] from unnest(p_items) with ordinality as x (name, n);

  return v_series_id;
end $$;
revoke execute on function public.create_series from public, anon;
grant execute on function public.create_series to authenticated;

commit;
