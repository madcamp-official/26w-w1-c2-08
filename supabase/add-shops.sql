-- 매장 위치를 저장하는 표를 더한다.
-- schema.sql을 실행한 뒤에 한 번 실행한다. 표를 더하기만 해서, 이미 들어 있는 데이터는 그대로 남는다.
-- 재고와는 지역과 매장 이름으로 이어진다. 그래서 한 사람이 위치를 찍으면 같은 매장의 재고에 모두 쓰인다.
begin;

create table public.shops (
  id bigint generated always as identity primary key,
  region text not null check (trim(region) <> ''),
  name text not null check (char_length(trim(name)) between 1 and 40),
  -- 띄어쓰기나 대소문자만 다르면 같은 매장으로 본다.
  name_key text generated always as (lower(regexp_replace(name, '\s', '', 'g'))) stored,
  -- 우리나라 안의 위치만 받는다.
  lat double precision not null check (lat between 33 and 39),
  lng double precision not null check (lng between 124 and 132),
  created_by uuid default auth.uid() references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  unique (region, name_key)
);

-- 누구나 보고, 로그인한 사람이 추가하고, 찍은 사람만 옮긴다.
alter table public.shops enable row level security;
revoke all on public.shops from anon, authenticated;
grant select on public.shops to anon, authenticated;
grant insert, update (lat, lng) on public.shops to authenticated;
create policy "누구나 보기" on public.shops for select using (true);
create policy "매장 위치 추가" on public.shops for insert to authenticated
  with check (created_by = (select auth.uid()));
create policy "내가 찍은 위치 수정" on public.shops for update to authenticated
  using (created_by = (select auth.uid())) with check (created_by = (select auth.uid()));

commit;
