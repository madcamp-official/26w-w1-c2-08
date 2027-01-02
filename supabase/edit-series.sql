-- 시리즈 수정과 삭제 함수 만들기
-- create-series.sql까지 실행한 프로젝트의 SQL Editor에 전체를 붙여넣고 실행한다.
-- 함수만 만들고 데이터는 바꾸지 않는다. 여러 번 실행해도 괜찮다.
begin;

-- 둘 다 security invoker라서 로그인한 사람의 권한(schema.sql의 policy)이 그대로 적용된다.
-- 하나라도 실패하면 모두 취소된다.

-- 1. 수정. p_items는 화면에 보이는 순서대로 [{ "id": 11, "name": "곰", "photo_path": null }] 모양이다.
-- id가 있으면 원래 있던 구성품이고, 없으면 새로 더한 것이다. 목록에 없는 구성품은 지운다.
create or replace function public.update_series(
  p_id bigint, p_name text, p_goods_type text, p_price integer, p_currency text, p_items jsonb
) returns bigint
language plpgsql security invoker set search_path = '' as $$
declare
  v_work_id bigint;
begin
  select work_id into v_work_id from public.series where id = p_id and created_by = auth.uid();
  if v_work_id is null then raise exception '내가 등록한 시리즈만 고칠 수 있어요.'; end if;
  if jsonb_array_length(p_items) not between 1 and 100 then raise exception '구성품은 1개부터 100개까지 적을 수 있어요.'; end if;
  if exists (
    select 1 from public.series
    where work_id = v_work_id and id <> p_id and name_key = lower(regexp_replace(p_name, '\s', '', 'g'))
  ) then raise exception '이미 도감에 있는 시리즈예요.'; end if;

  update public.series set name = trim(p_name), goods_type = p_goods_type, price = p_price, currency = p_currency
  where id = p_id;

  -- 뺀 구성품을 지운다. 내 보유와 위시 표시는 함께 지운다.
  begin
    delete from public.user_items where user_id = auth.uid() and item_id in (
      select i.id from public.items i where i.series_id = p_id
      and not exists (select 1 from jsonb_array_elements(p_items) x where (x ->> 'id')::bigint = i.id));
    delete from public.items i where i.series_id = p_id
      and not exists (select 1 from jsonb_array_elements(p_items) x where (x ->> 'id')::bigint = i.id);
  exception when foreign_key_violation then
    raise exception '다른 사람이 표시했거나 후기에 들어 있는 구성품은 뺄 수 없어요.';
  end;

  -- 곰과 여우의 이름을 서로 바꾸면 잠깐 같은 이름이 되어 막힌다. 그래서 임시 이름으로 먼저 바꾼다.
  update public.items set name = '~' || id where series_id = p_id;
  update public.items i set name = trim(x.item ->> 'name'), photo_path = x.item ->> 'photo_path', sort_order = x.n
  from jsonb_array_elements(p_items) with ordinality as x (item, n)
  where i.series_id = p_id and i.id = (x.item ->> 'id')::bigint;

  insert into public.items (series_id, name, photo_path, sort_order)
  select p_id, trim(x.item ->> 'name'), x.item ->> 'photo_path', x.n
  from jsonb_array_elements(p_items) with ordinality as x (item, n)
  where x.item ->> 'id' is null;

  return p_id;
end $$;
revoke execute on function public.update_series from public, anon;
grant execute on function public.update_series to authenticated;

-- 2. 삭제. 구성품은 시리즈와 함께 지워진다.
-- 내가 남긴 표시, 후기, 재고는 함께 지우고, 다른 사람이 남긴 것이 하나라도 있으면 아무것도 지우지 않는다.
create or replace function public.delete_series(p_id bigint) returns bigint
language plpgsql security invoker set search_path = '' as $$
begin
  if not exists (select 1 from public.series where id = p_id and created_by = auth.uid()) then
    raise exception '내가 등록한 시리즈만 지울 수 있어요.';
  end if;
  begin
    delete from public.reviews where series_id = p_id and user_id = auth.uid();
    delete from public.stock_reports where series_id = p_id and user_id = auth.uid();
    delete from public.user_items where user_id = auth.uid()
      and item_id in (select id from public.items where series_id = p_id);
    delete from public.series where id = p_id;
  exception when foreign_key_violation then
    raise exception '다른 사람이 표시했거나 후기, 재고를 남긴 시리즈는 지울 수 없어요.';
  end;
  return p_id;
end $$;
revoke execute on function public.delete_series from public, anon;
grant execute on function public.delete_series to authenticated;

commit;
