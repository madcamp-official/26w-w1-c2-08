// 두 위치 사이의 직선거리(m). 네이버를 부르지 않고 우리 코드로 계산한다.
export function distance(a, b) {
  const rad = (degree) => (degree * Math.PI) / 180;
  const h =
    Math.sin(rad(b.lat - a.lat) / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lng - a.lng) / 2) ** 2;
  return 2 * 6371000 * Math.asin(Math.sqrt(h));
}

// 340m, 1.2km, 325km
export function distanceText(meters) {
  if (meters < 995) return `${Math.max(10, Math.round(meters / 10) * 10)}m`;
  return meters < 9950 ? `${(meters / 1000).toFixed(1)}km` : `${Math.round(meters / 1000)}km`;
}

// 재고마다 내 위치에서의 거리(distance)를 더한다. 내 위치나 매장 위치를 모르면 null이다.
export const withDistance = (stock, here) => stock.map((s) => ({ ...s, distance: here && s.spot ? distance(here, s.spot) : null }));

// 가까운 순으로 늘어놓는다. isUseless가 참인 재고(품절, 오래된 정보)는 아래로, 위치를 모르는 매장은 그중에서도 뒤로 간다.
export function nearestFirst(stock, isUseless) {
  return [...stock].sort(
    (a, b) => isUseless(a) - isUseless(b) || (a.distance ?? Infinity) - (b.distance ?? Infinity) || 0
  );
}
