// lib/collection.mjs 채점. 실행: node lib/collection.test.mjs
import { collecting, progress, wishes } from "./collection.mjs";

const badge = { id: 1, name: "캔뱃지", items: [{ id: 11, name: "곰" }, { id: 12, name: "여우" }, { id: 13, name: "별" }, { id: 14, name: "유령" }] };
const stand = { id: 2, name: "아크릴 스탠드", items: [{ id: 21, name: "곰" }, { id: 22, name: "부엉이" }] };
const figure = { id: 3, name: "피규어", items: [{ id: 31, name: "식빵" }] };
const all = [badge, stand, figure];
const names = (list) => list.map((series) => series.name);

const TESTS = [
  ["★ 1 가진 개수 세기", () => progress(badge.items, [11, 13]).owned, 2],
  ["★ 1 완성률", () => progress(badge.items, [11]).percent, 25],
  ["★ 1 다른 시리즈의 것은 세지 않기", () => progress(badge.items, [11, 21, 31]).owned, 1],
  ["★ 2 가진 것이 없는 시리즈 빼기", () => names(collecting(all, [11])), ["캔뱃지"]],
  ["★ 2 아무것도 없을 때", () => names(collecting(all, [])), []],
  ["★ 3 많이 모은 순서", () => names(collecting(all, [11, 21, 31])), ["피규어", "아크릴 스탠드", "캔뱃지"]],
  ["★ 4 하트 누른 것만", () => wishes(all, [12, 22]).map((w) => w.item.name), ["여우", "부엉이"]],
  ["★ 4 어느 시리즈인지", () => wishes(all, [22]).map((w) => w.series.name), ["아크릴 스탠드"]],
];

let passed = 0;
for (const [name, run, answer] of TESTS) {
  let result;
  try {
    result = run();
  } catch (error) {
    result = `오류: ${error.message}`;
  }
  const ok = JSON.stringify(result) === JSON.stringify(answer);
  if (ok) passed++;
  console.log(`${ok ? "통과" : "실패"}  ${name}`);
  if (!ok) console.log(`      나와야 하는 것: ${JSON.stringify(answer)}\n      실제로 나온 것: ${JSON.stringify(result)}`);
}
console.log(`\n${TESTS.length}개 중 ${passed}개 통과`);
