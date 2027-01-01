-- 최애도감 테이블 만들기
-- Supabase의 SQL Editor에 전체를 붙여넣고 한 번만 실행한다.
-- begin ~ commit으로 묶어서, 중간에 오류가 나면 아무것도 만들어지지 않는다.
begin;

-- 1. 사용자 -------------------------------------------------------------
-- 이메일과 비밀번호는 Supabase가 auth.users에 따로 보관한다. 여기에는 닉네임만 둔다.
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  nickname text not null check (char_length(trim(nickname)) between 1 and 20),
  collection_public boolean not null default false,
  created_at timestamptz not null default now()
);

-- 2. 도감 ---------------------------------------------------------------
create table public.works (
  id bigint generated always as identity primary key,
  name text not null check (char_length(trim(name)) between 1 and 50),
  -- 띄어쓰기와 대소문자만 다른 이름을 같은 작품으로 보려고 비교용 이름을 자동으로 만든다.
  name_key text generated always as (lower(regexp_replace(name, '\s', '', 'g'))) stored unique,
  types text[] not null check (
    cardinality(types) >= 1 and types <@ array['애니', '만화', '게임', '기타']
  ),
  created_by uuid default auth.uid() references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);

create table public.series (
  id bigint generated always as identity primary key,
  work_id bigint not null references public.works (id),
  name text not null check (char_length(trim(name)) between 1 and 80),
  name_key text generated always as (lower(regexp_replace(name, '\s', '', 'g'))) stored,
  goods_type text not null,
  price integer check (price >= 0),
  currency text not null default '원' check (currency in ('원', '엔')),
  created_by uuid default auth.uid() references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  unique (work_id, name_key)
);

create table public.items (
  id bigint generated always as identity primary key,
  series_id bigint not null references public.series (id) on delete cascade,
  name text not null check (char_length(trim(name)) between 1 and 50),
  sort_order integer not null default 0,
  unique (series_id, name)
);

-- 3. 내 기록 ------------------------------------------------------------
-- 한 사람이 구성품 하나에 한 줄만 가진다. 보유해도 위시가 남도록 keep-wish.sql이 wished 칸을 더한다.
-- items를 지울 때 cascade를 쓰지 않아서, 누군가 표시한 구성품은 지워지지 않는다.
create table public.user_items (
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  item_id bigint not null references public.items (id),
  status text not null check (status in ('owned', 'wish')),
  created_at timestamptz not null default now(),
  primary key (user_id, item_id)
);

create table public.favorite_works (
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  work_id bigint not null references public.works (id) on delete cascade,
  primary key (user_id, work_id)
);

-- 4. 매장 재고 ----------------------------------------------------------
create table public.stock_reports (
  id bigint generated always as identity primary key,
  series_id bigint not null references public.series (id),
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  region text not null check (trim(region) <> ''),
  shop_name text not null check (trim(shop_name) <> ''),
  quantity integer check (quantity >= 0),
  level text check (level in ('많음', '적음', '품절')),
  photo_path text,
  -- 서버 시계는 한국보다 9시간 느려서, 한국 날짜로 바꿔 비교해야 오전에도 "오늘"을 고를 수 있다.
  seen_on date not null check (seen_on <= (now() at time zone 'Asia/Seoul')::date),
  created_at timestamptz not null default now(),
  check (quantity is null or level is null),
  check (quantity is not null or level is not null or photo_path is not null)
);

-- 5. 구매 후기 ----------------------------------------------------------
create table public.reviews (
  id bigint generated always as identity primary key,
  series_id bigint not null references public.series (id),
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  body text,
  photo_path text,
  region text,
  shop_name text,
  -- 'month'면 그달 1일을 저장하고 화면에는 연도와 달만 보여준다.
  bought_precision text not null default 'unknown' check (bought_precision in ('day', 'month', 'unknown')),
  bought_on date check (bought_on <= (now() at time zone 'Asia/Seoul')::date),
  is_public boolean not null default true,
  created_at timestamptz not null default now(),
  check (coalesce(trim(body), '') <> '' or photo_path is not null),
  check ((bought_precision = 'unknown') = (bought_on is null))
);

create table public.review_items (
  review_id bigint not null references public.reviews (id) on delete cascade,
  item_id bigint not null references public.items (id),
  primary key (review_id, item_id)
);

-- 자주 찾는 칸에 색인을 만들어 목록을 빨리 불러온다.
create index on public.stock_reports (series_id, seen_on desc);
create index on public.reviews (series_id, created_at desc);
create index on public.user_items (item_id);

-- 6. 가입하면 프로필 자동 생성 -------------------------------------------
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, nickname)
  values (new.id, coalesce(nullif(left(trim(new.raw_user_meta_data ->> 'nickname'), 20), ''), '이름 없음'));
  return new;
end $$;
revoke execute on function public.handle_new_user() from public, anon, authenticated;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- 7. 권한 ---------------------------------------------------------------
-- grant: 이 테이블에 이 동작을 "시도"할 수 있는가
-- policy: 시도했을 때 "어느 줄"까지 되는가
-- anon은 로그인하지 않은 사람, authenticated는 로그인한 사람이다.
alter table public.profiles enable row level security;
alter table public.works enable row level security;
alter table public.series enable row level security;
alter table public.items enable row level security;
alter table public.user_items enable row level security;
alter table public.favorite_works enable row level security;
alter table public.stock_reports enable row level security;
alter table public.reviews enable row level security;
alter table public.review_items enable row level security;

revoke all on all tables in schema public from anon, authenticated;
grant select on public.profiles, public.works, public.series, public.items,
  public.stock_reports, public.reviews, public.review_items to anon, authenticated;
grant update (nickname, collection_public) on public.profiles to authenticated;
grant insert on public.works to authenticated;
grant insert, update, delete on public.series, public.items,
  public.stock_reports, public.reviews, public.review_items to authenticated;
grant select, insert, update, delete on public.user_items, public.favorite_works to authenticated;

-- 누구나 볼 수 있는 것
create policy "누구나 보기" on public.profiles for select using (true);
create policy "누구나 보기" on public.works for select using (true);
create policy "누구나 보기" on public.series for select using (true);
create policy "누구나 보기" on public.items for select using (true);
create policy "누구나 보기" on public.stock_reports for select using (true);

-- 후기는 공개한 것과 내 것만 보인다.
create policy "공개 후기와 내 후기 보기" on public.reviews for select
  using (is_public or user_id = (select auth.uid()));
create policy "보이는 후기의 구성품 보기" on public.review_items for select
  using (exists (select 1 from public.reviews r where r.id = review_id));

-- 쓰기는 본인 것만 된다.
create policy "내 프로필 수정" on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));
create policy "작품 추가" on public.works for insert to authenticated
  with check (created_by = (select auth.uid()));

create policy "시리즈 등록" on public.series for insert to authenticated
  with check (created_by = (select auth.uid()));
create policy "내 시리즈 수정" on public.series for update to authenticated
  using (created_by = (select auth.uid())) with check (created_by = (select auth.uid()));
create policy "내 시리즈 삭제" on public.series for delete to authenticated
  using (created_by = (select auth.uid()));

create policy "내 시리즈의 구성품 추가" on public.items for insert to authenticated
  with check (exists (select 1 from public.series s where s.id = series_id and s.created_by = (select auth.uid())));
create policy "내 시리즈의 구성품 수정" on public.items for update to authenticated
  using (exists (select 1 from public.series s where s.id = series_id and s.created_by = (select auth.uid())))
  with check (exists (select 1 from public.series s where s.id = series_id and s.created_by = (select auth.uid())));
create policy "내 시리즈의 구성품 삭제" on public.items for delete to authenticated
  using (exists (select 1 from public.series s where s.id = series_id and s.created_by = (select auth.uid())));

create policy "내 보유와 위시" on public.user_items for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "내 작품" on public.favorite_works for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create policy "내 재고 쓰기" on public.stock_reports for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy "내 재고 수정" on public.stock_reports for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "내 재고 삭제" on public.stock_reports for delete to authenticated
  using (user_id = (select auth.uid()));

create policy "내 후기 쓰기" on public.reviews for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy "내 후기 수정" on public.reviews for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "내 후기 삭제" on public.reviews for delete to authenticated
  using (user_id = (select auth.uid()));

-- 후기에는 그 시리즈에 속한 구성품만 넣을 수 있다.
create policy "내 후기의 구성품 추가" on public.review_items for insert to authenticated
  with check (exists (
    select 1 from public.reviews r join public.items i on i.series_id = r.series_id
    where r.id = review_id and i.id = item_id and r.user_id = (select auth.uid())));
create policy "내 후기의 구성품 삭제" on public.review_items for delete to authenticated
  using (exists (select 1 from public.reviews r where r.id = review_id and r.user_id = (select auth.uid())));

commit;
