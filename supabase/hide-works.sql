-- 저절로 내 작품에 들어간 작품(보유, 위시, 시리즈 등록)도 뺄 수 있게 한다.
-- schema.sql을 실행한 뒤에 한 번 실행한다. 지우는 데이터는 없고, 두 번 실행해도 괜찮다.
-- hidden이 true면 내 작품에서 뺀 작품이다. 보유와 위시 기록은 그대로 남는다.
alter table public.favorite_works add column if not exists hidden boolean not null default false;
