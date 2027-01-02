-- 땅따먹기와 프로필(캐릭터, 칭호)의 표와 함수 만들기
-- profile-photos.sql까지 실행한 프로젝트의 SQL Editor에 전체를 붙여넣고 실행한다.
-- 더하기만 해서, 이미 들어 있는 데이터는 그대로 남는다. 여러 번 실행해도 괜찮다.
begin;

-- 예전에 만든 시험판(지역 이름으로 저장하던 것)이 있으면 새로 만든다.
do $$ begin
  if exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'investments' and column_name = 'region') then
    drop table public.investments, public.island_names, public.game_players;
    drop function if exists public.invest(text, integer), public.name_island(text, text), public.island_top(text), public.end_old_names(text);
  end if;
end $$;
drop function if exists public.save_profile(text, text, text, text, bigint, bigint);
alter table public.profiles drop column if exists item_id;

-- 1. 프로필 -------------------------------------------------------------
-- 프로필 그림은 사진(photo_path)이 있으면 사진을, 없으면 고른 기본 캐릭터(basic)를 보여준다. 늘리려면 lib/characters.js에도 더한다.
-- basic과 title은 누구나 볼 수 있지만, 고치는 것은 아래 save_profile 함수로만 한다.
alter table public.profiles
  add column if not exists basic text check (basic in ('별', '여우', '버섯', '곰')),
  add column if not exists title text;

-- 2. 땅따먹기 표 ---------------------------------------------------------
-- 내 팀(작품)
create table if not exists public.game_players (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  work_id bigint not null references public.works (id),
  created_at timestamptz not null default now()
);

-- 섬이 정복된 기록. work_id는 정복한 팀이다.
create table if not exists public.conquests (
  id bigint generated always as identity primary key,
  island smallint not null,
  work_id bigint not null references public.works (id),
  created_at timestamptz not null default now()
);

-- 정복된 섬에 투자했던 사람들. won은 정복자인지(이긴 팀에서 가장 많이 투자한 한 명), seen은 정복 팝업을 봤는지이다.
create table if not exists public.conquest_players (
  conquest_id bigint not null references public.conquests (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  points integer not null,
  refund integer not null,
  won boolean not null,
  seen boolean not null default false,
  primary key (conquest_id, user_id)
);
create index if not exists conquest_players_user_id_idx on public.conquest_players (user_id);

-- 누가 어느 섬에 몇 점을 투자했는지. work_id는 투자할 때의 팀이라서, 팀을 바꿔도 점수는 원래 팀에 남는다.
-- 섬이 정복되면 conquest_id가 채워지고, 그 점수는 더 이상 땅으로 세지 않는다.
create table if not exists public.investments (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  work_id bigint not null references public.works (id),
  island smallint not null check (island between 1 and 5),
  points integer not null check (points > 0),
  conquest_id bigint references public.conquests (id),
  created_at timestamptz not null default now()
);
create index if not exists investments_user_id_idx on public.investments (user_id);
create index if not exists investments_active_idx on public.investments (island) where conquest_id is null;

-- 섬 대장이 지은 이름. 섬의 주인이 바뀌거나 정복되면 ended_at을 채우고, 그 이름은 다시 쓰지 않는다.
create table if not exists public.island_names (
  id bigint generated always as identity primary key,
  island smallint not null,
  work_id bigint not null references public.works (id),
  name text not null check (char_length(trim(name)) between 1 and 10),
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  ended_at timestamptz
);

-- 3. 권한 ---------------------------------------------------------------
-- 점수는 누구나 본다. 누가 투자했는지(user_id)는 열지 않는다. 나머지 표는 아래 함수로만 읽고 쓴다.
alter table public.game_players enable row level security;
alter table public.conquests enable row level security;
alter table public.conquest_players enable row level security;
alter table public.investments enable row level security;
alter table public.island_names enable row level security;
revoke all on public.game_players, public.conquests, public.conquest_players, public.investments, public.island_names from anon, authenticated;
grant select (id, work_id, island, points, conquest_id, created_at) on public.investments to anon, authenticated;
drop policy if exists "누구나 보기" on public.investments;
create policy "누구나 보기" on public.investments for select using (true);

-- 포인트를 날짜로 세기 때문에, 글을 올린 시각을 마음대로 적거나 고치지 못하게 한다.
create or replace function public.keep_created_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.created_at := case when tg_op = 'INSERT' then now() else old.created_at end;
  return new;
end $$;
create or replace trigger keep_created_at before insert or update on public.stock_reports for each row execute function public.keep_created_at();
create or replace trigger keep_created_at before insert or update on public.reviews for each row execute function public.keep_created_at();
create or replace trigger keep_created_at before insert or update on public.shops for each row execute function public.keep_created_at();

-- 4. 다른 함수에서만 쓰는 함수 ---------------------------------------------
-- 올린 글로 받은 포인트. 따로 저장하지 않고 계산해서, 글을 지우면 포인트도 빠진다.
-- 매장 처음 찍기 30, 3일 넘게 확인 안 된 재고 20, 그 밖의 재고 10, 공개 후기 10. 하루에 100까지.
create or replace function public.game_earned(p_user uuid) returns integer
language sql stable security definer set search_path = '' as $$
  with stock as (
    -- 사진이 있는 재고만 센다. 같은 매장의 같은 시리즈는 하루에 한 번만 센다.
    select distinct on (r.day, r.region, r.shop, r.series_id) r.day,
      case when r.seen_on - (
        select max(o.seen_on) from public.stock_reports o
        where o.series_id = r.series_id and o.region = r.region and o.created_at < r.created_at
          and lower(regexp_replace(o.shop_name, '\s', '', 'g')) = r.shop
      ) > 3 then 20 else 10 end as points
    from (
      select *, (created_at at time zone 'Asia/Seoul')::date as day, lower(regexp_replace(shop_name, '\s', '', 'g')) as shop
      from public.stock_reports where user_id = p_user and photo_path is not null
    ) r
    order by r.day, r.region, r.shop, r.series_id, r.created_at
  ), earned as (
    select day, points from stock
    union all
    select (created_at at time zone 'Asia/Seoul')::date, 10 from public.reviews where user_id = p_user and is_public
    union all
    select (created_at at time zone 'Asia/Seoul')::date, 30 from public.shops where created_by = p_user
  )
  select coalesce(sum(d.points), 0)::integer
  from (select least(sum(points), 100) as points from earned group by day) d
$$;

-- 남은 포인트: 받은 것 + 정복으로 돌려받은 것 - 투자한 것
create or replace function public.game_left(p_user uuid) returns integer
language sql stable security definer set search_path = '' as $$
  select (public.game_earned(p_user)
    + (select coalesce(sum(refund), 0) from public.conquest_players where user_id = p_user)
    - (select coalesce(sum(points), 0) from public.investments where user_id = p_user))::integer
$$;

-- 섬마다 정복에 필요한 점수. 순서대로 섬 1, 2, 3, 4, 5이고, 칸 수 × 10이다.
-- 바꾸려면 숫자만 고치고 이 함수를 다시 실행한다. 화면은 여기서 읽어 가서 다시 배포하지 않아도 된다.
create or replace function public.island_goal(p_island integer) returns integer
language sql immutable set search_path = '' as $$
  select (array[370, 240, 200, 180, 120])[p_island]
$$;

-- 지금 1등인 팀. 점수가 같으면 먼저 그 점수가 된 팀이다.
create or replace function public.island_top(p_island integer) returns bigint
language sql stable security definer set search_path = '' as $$
  select work_id from public.investments where island = p_island and conquest_id is null
  group by work_id order by sum(points) desc, max(id) limit 1
$$;

-- 섬마다, 팀마다 가장 많이 투자한 사람. 팀을 옮긴 사람은 원래 팀의 대장이 될 수 없다.
create or replace function public.island_captains() returns table (island smallint, work_id bigint, user_id uuid)
language sql stable security definer set search_path = '' as $$
  select distinct on (i.island, i.work_id) i.island, i.work_id, i.user_id
  from public.investments i
  join public.game_players g on g.user_id = i.user_id and g.work_id = i.work_id
  where i.conquest_id is null
  group by i.island, i.work_id, i.user_id
  order by i.island, i.work_id, sum(i.points) desc, max(i.id)
$$;
revoke execute on function public.game_earned, public.game_left, public.island_goal, public.island_top, public.island_captains from public, anon, authenticated;

-- 5. 화면에 필요한 것 ----------------------------------------------------
create or replace function public.game_status() returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'goals', (select jsonb_object_agg(n, public.island_goal(n)) from generate_series(1, 5) n),
    -- 팀마다 몇 명인지
    'people', (select coalesce(jsonb_agg(p), '[]') from (
      select work_id, count(*) as people from public.game_players group by work_id) p),
    'captains', (select coalesce(jsonb_agg(c), '[]') from (
      select k.island, k.work_id, f.nickname, coalesce(k.user_id = auth.uid(), false) as mine
      from public.island_captains() k join public.profiles f on f.id = k.user_id) c),
    -- 지금 쓰는 섬 이름. mine은 내가 지은 이름인지이다.
    'names', (select coalesce(jsonb_agg(n), '[]') from (
      select distinct on (island, work_id) island, work_id, name, coalesce(created_by = auth.uid(), false) as mine
      from public.island_names where ended_at is null order by island, work_id, id desc) n),
    'my_work_id', (select work_id from public.game_players where user_id = auth.uid()),
    'left', public.game_left(auth.uid()),
    'firsts', (select count(*) from public.shops where created_by = auth.uid()),
    'conquers', (select count(*) from public.conquest_players where user_id = auth.uid() and won),
    -- 공개 후기를 쓴 시리즈 수. 같은 시리즈에 여러 번 써도 한 번만 센다.
    'reviews', (select count(distinct series_id) from public.reviews where user_id = auth.uid() and is_public),
    -- 아직 못 본 정복 소식. count는 그때까지의 내 정복 횟수이다.
    'news', (select coalesce(jsonb_agg(w order by w.id), '[]') from (
      select c.id, c.island, c.work_id, p.refund, p.won,
        (select f.nickname from public.conquest_players q join public.profiles f on f.id = q.user_id
          where q.conquest_id = c.id and q.won) as conqueror,
        (select count(*) from public.conquest_players q where q.user_id = p.user_id and q.won and q.conquest_id <= c.id) as count
      from public.conquest_players p join public.conquests c on c.id = p.conquest_id
      where p.user_id = auth.uid() and not p.seen) w)
  )
$$;
revoke execute on function public.game_status from public;
grant execute on function public.game_status to anon, authenticated;

-- 6. 투자하기와 정복 ------------------------------------------------------
create or replace function public.invest(p_island integer, p_points integer) returns bigint
language plpgsql security definer set search_path = '' as $$
declare
  v_work_id bigint;
  v_id bigint;
  v_conquest_id bigint;
  v_conqueror uuid;
begin
  -- for update: 버튼을 빠르게 두 번 눌러도 차례로 처리해서, 가진 것보다 많이 쓸 수 없다.
  select work_id into v_work_id from public.game_players where user_id = auth.uid() for update;
  if v_work_id is null then raise exception '먼저 팀을 골라 주세요.'; end if;
  if public.island_goal(p_island) is null then raise exception '섬을 다시 골라 주세요.'; end if;
  if p_points is null or p_points < 1 then raise exception '1포인트부터 투자할 수 있어요.'; end if;
  if p_points > public.game_left(auth.uid()) then raise exception '포인트가 모자라요.'; end if;

  -- 같은 섬에 여러 사람이 동시에 투자해도 차례로 처리해서, 정복이 두 번 일어나지 않는다.
  perform pg_advisory_xact_lock(202701, p_island);
  insert into public.investments (user_id, work_id, island, points)
  values (auth.uid(), v_work_id, p_island, p_points) returning id into v_id;

  if (select sum(points) from public.investments where island = p_island and work_id = v_work_id and conquest_id is null)
    >= public.island_goal(p_island) then
    insert into public.conquests (island, work_id) values (p_island, v_work_id) returning id into v_conquest_id;
    -- 정복자는 이긴 팀의 섬 대장, 곧 그 섬에 가장 많이 투자한 한 명이다.
    select k.user_id into v_conqueror from public.island_captains() k where k.island = p_island and k.work_id = v_work_id;
    -- 투자한 모두가 30%를 돌려받고, 정복 횟수는 정복자만 하나 늘어난다.
    insert into public.conquest_players (conquest_id, user_id, points, refund, won)
    select v_conquest_id, user_id, sum(points), floor(sum(points) * 0.3), user_id = v_conqueror
    from public.investments where island = p_island and conquest_id is null group by user_id;
    update public.investments set conquest_id = v_conquest_id where island = p_island and conquest_id is null;
    update public.island_names set ended_at = now() where island = p_island and ended_at is null;
  else
    -- 1등이 바뀌었으면 전 주인이 지은 이름을 끝낸다.
    update public.island_names set ended_at = now()
    where island = p_island and ended_at is null and work_id is distinct from public.island_top(p_island);
  end if;
  return v_id;
end $$;

-- 정복 팝업을 봤다고 표시한다.
create or replace function public.see_conquest(p_id bigint) returns bigint
language sql security definer set search_path = '' as $$
  update public.conquest_players set seen = true where conquest_id = p_id and user_id = auth.uid() returning conquest_id
$$;

-- 7. 섬 이름 짓기 --------------------------------------------------------
create or replace function public.name_island(p_island integer, p_name text) returns bigint
language plpgsql security definer set search_path = '' as $$
declare
  v_top bigint;
  v_id bigint;
begin
  if auth.uid() is null then raise exception '로그인해 주세요.'; end if;
  if char_length(trim(coalesce(p_name, ''))) not between 1 and 10 then raise exception '이름은 1자부터 10자까지 지을 수 있어요.'; end if;
  -- 막을 말을 늘리려면 | 뒤에 이어 적는다.
  if lower(regexp_replace(p_name, '[^가-힣ㄱ-ㅎa-zA-Z]', '', 'g')) ~ '씨발|시발|씨바|ㅅㅂ|ㅆㅂ|병신|ㅂㅅ|지랄|개새|새끼|좆|꺼져|섹스|느금|fuck|shit|bitch|sex|nigg' then
    raise exception '쓸 수 없는 말이 들어 있어요.';
  end if;

  perform pg_advisory_xact_lock(202701, p_island);
  v_top := public.island_top(p_island);
  if not exists (select 1 from public.island_captains() k where k.island = p_island and k.work_id = v_top and k.user_id = auth.uid()) then
    raise exception '섬 대장만 이름을 지을 수 있어요.';
  end if;
  -- 지금 이름을 내가 지었으면 더 바꿀 수 없다. 대장이나 주인이 바뀌면 새 대장이 지을 수 있다.
  if auth.uid() = (
    select created_by from public.island_names
    where island = p_island and work_id = v_top and ended_at is null order by id desc limit 1
  ) then raise exception '이름은 한 번만 지을 수 있어요. 대장이나 섬의 주인이 바뀌면 새로 지을 수 있어요.'; end if;

  insert into public.island_names (island, work_id, name, created_by)
  values (p_island, v_top, trim(p_name), auth.uid()) returning id into v_id;
  return v_id;
end $$;

-- 8. 프로필 저장 ---------------------------------------------------------
-- 칭호는 얻은 것만 고를 수 있다. 하나라도 안 되면 아무것도 저장하지 않는다.
create or replace function public.save_profile(
  p_nickname text, p_title text, p_photo_path text, p_basic text, p_work_id bigint
) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  v_old public.profiles;
  v_firsts bigint := (select count(*) from public.shops where created_by = auth.uid());
  v_conquers bigint := (select count(*) from public.conquest_players where user_id = auth.uid() and won);
  v_reviews bigint := (select count(distinct series_id) from public.reviews where user_id = auth.uid() and is_public);
begin
  select * into v_old from public.profiles where id = auth.uid() for update;
  if v_old.id is null then raise exception '로그인해 주세요.'; end if;
  if char_length(trim(coalesce(p_nickname, ''))) not between 1 and 20 then raise exception '닉네임은 1자부터 20자까지 쓸 수 있어요.'; end if;
  -- 칭호를 늘리거나 조건을 바꾸면 lib/titles.js도 똑같이 바꾼다. 이미 쓰고 있는 칭호는 그대로 둘 수 있다.
  if p_title is distinct from v_old.title and p_title is not null and not exists (
    select 1 from (values
      ('개척자', v_firsts, 1), ('노련한 개척자', v_firsts, 5), ('전설의 개척자', v_firsts, 10),
      ('정복자', v_conquers, 1), ('위대한 정복자', v_conquers, 5), ('전설의 정복자', v_conquers, 10),
      ('기록가', v_reviews, 1), ('꼼꼼한 기록가', v_reviews, 5), ('전설의 기록가', v_reviews, 10)
    ) as t (name, now, need) where t.name = p_title and t.now >= t.need
  ) then raise exception '아직 얻지 못한 칭호예요.'; end if;
  if p_work_id is not null and not exists (select 1 from public.works where id = p_work_id) then
    raise exception '도감에 없는 작품이에요.';
  end if;

  update public.profiles set nickname = trim(p_nickname), title = p_title, photo_path = p_photo_path, basic = p_basic
  where id = auth.uid();
  if p_work_id is not null then
    insert into public.game_players (user_id, work_id) values (auth.uid(), p_work_id)
    on conflict (user_id) do update set work_id = excluded.work_id;
  end if;
  return auth.uid();
end $$;

revoke execute on function public.invest, public.see_conquest, public.name_island, public.save_profile from public, anon;
grant execute on function public.invest, public.see_conquest, public.name_island, public.save_profile to authenticated;

commit;
