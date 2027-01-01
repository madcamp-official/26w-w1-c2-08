-- 보유로 표시해도 위시(하트)가 남게 한다.
-- schema.sql과 reviews-and-photos.sql을 실행한 뒤에 한 번 실행한다. 지우는 데이터는 없고, 두 번 실행해도 괜찮다.
-- status는 그대로 두고 하트를 따로 적는 칸을 더한다. 보유하면서 하트도 누른 줄은 status가 'owned', wished가 true다.
alter table public.user_items add column if not exists wished boolean not null default false;

-- 이미 누른 하트를 새 칸에 옮겨 적는다.
update public.user_items set wished = true where status = 'wish';
