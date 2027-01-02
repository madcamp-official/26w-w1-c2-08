-- 같은 닉네임 막기
-- schema.sql을 실행한 뒤 Supabase의 SQL Editor에 전체를 붙여넣고 실행한다. 다시 실행해도 괜찮다.
-- 저장하고 보여주는 닉네임은 적은 그대로 두고, 같은지 비교할 때만 공백과 보이지 않는 글자를 뺀다.
begin;

-- 1. 비교용 글자 만들기 ---------------------------------------------------
-- 예: '최애 도감', '최애도감', 사이에 보이지 않는 글자를 넣은 것은 모두 '최애도감'이 된다.
-- normalize는 전각 글자(ＡＢＣ)나 풀어 쓴 한글을 보통 글자로 바꾸고, lower는 영어 대문자를 소문자로 바꾼다.
create or replace function public.nickname_key(p_nickname text) returns text
language sql immutable set search_path = '' as $$
  select lower(normalize(regexp_replace(
    normalize(p_nickname, NFKC),
    '[\s\u0001-\u0020\u007F-\u00A0\u00AD\u034F\u061C\u115F\u1160\u1680\u17B4\u17B5\u180B-\u180F\u2000-\u200F\u2028-\u202F\u205F-\u206F\u2800\u3000\u3164\uFE00-\uFE0F\uFEFF\uFFA0\uFFF0-\uFFFB\U0001D173-\U0001D17A\U000E0000-\U000E0FFF]',
    '', 'g'), NFKC));
$$;
grant execute on function public.nickname_key to anon, authenticated;

-- 2. 닉네임 모두 새로 정하기 --------------------------------------------
-- 이미 겹치는 닉네임이 있어서, 처음 실행할 때만 모두 '이름 없음'으로 되돌린다. 다음에 들어오면 닉네임을 묻는 창이 뜬다.
-- 재고와 후기 같은 기록은 그대로 남는다. 아래 3번이 이미 만들어져 있으면 되돌리지 않는다.
do $$
begin
  if to_regclass('public.profiles_nickname_key') is null then
    update public.profiles set nickname = '이름 없음' where nickname <> '이름 없음';
  end if;
end $$;

-- 3. 겹치면 저장하지 않기 -------------------------------------------------
-- 두 사람이 동시에 저장해도 한 명만 된다. '이름 없음'은 아직 닉네임을 정하지 않은 사람이라 여럿이어도 된다.
create unique index if not exists profiles_nickname_key on public.profiles (public.nickname_key(nickname))
  where nickname <> '이름 없음';

-- 닉네임을 바꿀 때 왜 안 되는지 알려준다.
create or replace function public.check_nickname() returns trigger
language plpgsql set search_path = '' as $$
declare v_key text := public.nickname_key(new.nickname);
begin
  if v_key = '' then raise exception '보이는 글자로 닉네임을 적어 주세요.'; end if;
  if v_key = '이름없음' or exists (
    select 1 from public.profiles where id <> new.id and nickname <> '이름 없음' and public.nickname_key(nickname) = v_key
  ) then raise exception '이미 있는 닉네임이에요.'; end if;
  return new;
end $$;
create or replace trigger check_nickname before update of nickname on public.profiles
  for each row when (new.nickname is distinct from old.nickname) execute function public.check_nickname();

-- 4. 가입하면 늘 '이름 없음'으로 시작한다. 닉네임은 로그인한 뒤 화면에서 정한다. ------
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, nickname) values (new.id, '이름 없음');
  return new;
end $$;

commit;
