// 도감에서 시리즈를 찾고 거르는 함수들. 채점: node lib/search.test.mjs
//
// 시리즈는 이렇게 생겼다.
// { name: "야시장 캔뱃지", goods_type: "캔뱃지", works: { name: "숲속 야시장", types: ["애니", "만화"] },
//   items: [{ id: 11, name: "곰" }, { id: 12, name: "여우" }] }
import { normalize } from "./format.js";

// 검색: 작품 이름, 굿즈 이름, 구성품 이름 중에 검색어가 들어 있으면 true
export function matchesText(series, text) {
  // normalize는 띄어쓰기를 없애고 소문자로 바꾼다. "야시장 캔뱃지" → "야시장캔뱃지"
  const search = normalize(text);
  const words = [series.works.name + series.name, ...series.items.map((item) => item.name)];

  // words 중에 하나라도, normalize한 글자 안에 search가 들어 있으면 true를 반환.
  return words.some((word) => normalize(word).includes(search));
}

// 필터: 고른 작품, 종류, 분류와 모두 맞으면 true. 고르지 않은 것은 빈 글자("")이다.
export function matchesPick(series, { work, goodsType, workType }) {
  // 고르지 않았거나(!work), 고른 것과 같으면 통과한다.
  const sameWork = !work || series.works.name === work;

  // 굿즈 종류(goodsType) 비교
  const sameGoods = !goodsType || series.goods_type === goodsType;

  // 분류(workType)도 비교하세요. series.works.types는 ["애니", "만화"]처럼 목록이에요.
  const sameType = !workType || series.works.types.includes(workType);

  return sameWork && sameGoods && sameType;
}

// 모은 상태: 하나도 없으면 "none", 모으는 중이면 "doing", 다 모았으면 "done"
export function statusOf(series, ownedIds) {
  const owned = series.items.filter((item) => ownedIds.includes(item.id)).length;
  const total = series.items.length;

  // owned와 total을 비교해서 셋 중 하나를 돌려주세요.
  if(owned === 0) return "none";
  if(owned === total) return "done";
  return "doing";
}

// 위의 세 가지를 모두 통과한 시리즈만 남긴다.
export function findSeries(seriesList, filter, ownedIds) {
  return seriesList.filter(
    (series) =>
      matchesText(series, filter.text) &&
      matchesPick(series, filter) &&
      (!filter.status || statusOf(series, ownedIds) === filter.status)
  );
}
