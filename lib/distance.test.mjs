import assert from "node:assert/strict";
import { test } from "node:test";
import { distance, distanceText, nearestFirst, withDistance } from "./distance.mjs";

const hongdae = { lat: 37.5572, lng: 126.9245 };
const busan = { lat: 35.1577, lng: 129.0591 };

test("거리를 계산한다", () => {
  assert.equal(distance(hongdae, hongdae), 0);
  assert.ok(Math.abs(distance(hongdae, { lat: 37.5495, lng: 126.9139 }) - 1268) < 20);
  assert.ok(Math.abs(distance(hongdae, busan) / 1000 - 327) < 5);
});

test("거리를 짧게 적는다", () => {
  assert.deepEqual([3, 344, 994, 996, 1240, 9960, 325400].map(distanceText), ["10m", "340m", "990m", "1.0km", "1.2km", "10km", "325km"]);
});

test("가까운 순으로 놓고, 품절과 위치를 모르는 매장은 뒤로 보낸다", () => {
  const stock = withDistance(
    [
      { id: "모름", spot: null },
      { id: "부산", spot: busan },
      { id: "품절", spot: hongdae, out: true },
      { id: "홍대", spot: hongdae },
    ],
    hongdae
  );
  assert.deepEqual(nearestFirst(stock, (s) => Boolean(s.out)).map((s) => s.id), ["홍대", "부산", "모름", "품절"]);
});
