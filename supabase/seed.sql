-- 연습용 예시 데이터. schema.sql을 실행한 다음 한 번만 실행한다.
-- 작품 이름은 지어낸 것이다.
begin;

insert into public.works (name, types) values
  ('숲속 야시장', array['애니', '만화']),
  ('달빛 베이커리', array['게임']);

-- 번호(id)를 직접 적지 않고 작품 이름으로 찾아 연결한다.
insert into public.series (work_id, name, goods_type, price, currency)
select w.id, v.name, v.goods_type, v.price, v.currency
from (values
  ('숲속 야시장', '랜덤 아크릴 스탠드', '아크릴 스탠드', 8000, '원'),
  ('숲속 야시장', '야시장 캔뱃지', '캔뱃지', 500, '엔'),
  ('달빛 베이커리', '미니 피규어', '피규어', null, '원')
) as v (work_name, name, goods_type, price, currency)
join public.works w on w.name = v.work_name;

insert into public.items (series_id, name, sort_order)
select s.id, n.name, n.ord
from (values
  ('랜덤 아크릴 스탠드', '곰,여우,개구리,버섯,유령,고슴도치,부엉이,별'),
  ('야시장 캔뱃지', '곰,여우,개구리,유령,별'),
  ('미니 피규어', '크루아상,식빵,머핀,도넛')
) as v (series_name, names)
join public.series s on s.name = v.series_name
cross join lateral unnest(string_to_array(v.names, ',')) with ordinality as n (name, ord);

commit;
