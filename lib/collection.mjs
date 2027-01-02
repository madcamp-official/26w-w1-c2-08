// 내 수집함에 보여줄 것을 고르는 함수들. 채점: node lib/collection.test.mjs
//
// 시리즈는 이렇게 생겼다.
// { id: 1, name: "야시장 캔뱃지", items: [{ id: 11, name: "곰" }, { id: 12, name: "여우" }] }
// ownedIds는 내가 가진 구성품의 번호 목록이다. 예: [11, 25]

// 시리즈 하나를 얼마나 모았는지 센다.
// items가 곰(11), 여우(12)이고 ownedIds가 [11]이면  →  { owned: 1, total: 2, percent: 50 }
export function progress(items, ownedIds) {
  // items 중에서 ownedIds에 번호가 들어 있는 것 개수 계산
  const owned = items.filter((item) => ownedIds.includes(item.id)).length;

  const total = items.length;
  return { owned, total, percent: Math.round((owned / total) * 100) };
}

// 모으는 시리즈: 하나라도 가진 시리즈를, 많이 모은 순서로 보여준다.
export function collecting(seriesList, ownedIds) {
  // 시리즈마다 얼마나 모았는지(owned, total, percent)를 붙인다.
  let result = seriesList.map((series) => ({ ...series, ...progress(series.items, ownedIds) }));

  // 모은 시리즈 표시
  result = result.filter((series) => series.owned > 0);

  // percent가 큰 것부터 앞에 오도록
  result.sort((a, b) => b.percent - a.percent);

  return result;
}

// 위시: 하트를 누른 구성품을 시리즈와 짝지어 한 줄로 모은다.
// →  [{ item: { id: 12, name: "여우" }, series: { id: 1, ... } }]
export function wishes(seriesList, wishIds) {
  return seriesList.flatMap((series) => {
    // series.items 중에서 wishIds에 번호가 들어 있는 것만 표시
    const wished = series.items.filter((item) => wishIds.includes(item.id));

    return wished.map((item) => ({ item, series }));
  });
}
