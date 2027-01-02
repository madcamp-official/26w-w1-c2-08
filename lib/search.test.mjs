// lib/search.mjs 채점. 실행: node lib/search.test.mjs
import { findSeries, matchesPick, matchesText, statusOf } from "./search.mjs";

const badge = {
  name: "야시장 캔뱃지",
  goods_type: "캔뱃지",
  works: { name: "숲속 야시장", types: ["애니", "만화"] },
  items: [{ id: 11, name: "곰" }, { id: 12, name: "여우" }, { id: 13, name: "Star" }],
};
const figure = {
  name: "미니 피규어",
  goods_type: "피규어",
  works: { name: "달빛 베이커리", types: ["게임"] },
  items: [{ id: 21, name: "식빵" }],
};
const all = [badge, figure];
const NONE = { text: "", work: "", goodsType: "", workType: "", status: "" };
const find = (filter, ownedIds = []) => findSeries(all, { ...NONE, ...filter }, ownedIds).map((series) => series.name);

const TESTS = [
  ["★ 1 굿즈 이름으로 찾기", () => [matchesText(badge, "캔뱃지"), matchesText(figure, "캔뱃지")], [true, false]],
  ["★ 1 구성품 이름으로 찾기", () => [matchesText(badge, "여우"), matchesText(figure, "여우")], [true, false]],
  ["★ 1 띄어쓰기와 대소문자 무시", () => [matchesText(badge, "야 시장"), matchesText(badge, "star"), matchesText(figure, "star")], [true, true, false]],
  ["★ 1 검색어가 없으면 모두", () => matchesText(badge, ""), true],
  ["★ 2 굿즈 종류", () => [matchesPick(badge, { goodsType: "피규어" }), matchesPick(figure, { goodsType: "피규어" })], [false, true]],
  ["★ 3 분류", () => [matchesPick(badge, { workType: "만화" }), matchesPick(figure, { workType: "만화" })], [true, false]],
  ["★ 2, 3 안 고르면 모두", () => matchesPick(badge, { goodsType: "", workType: "" }), true],
  ["★ 4 모은 상태", () => [statusOf(badge, []), statusOf(badge, [11]), statusOf(badge, [11, 12, 13])], ["none", "doing", "done"]],
  ["전부 함께", () => find({ text: "곰", workType: "애니", status: "doing" }, [11, 21]), ["야시장 캔뱃지"]],
  ["맞는 것이 없을 때", () => find({ text: "곰", goodsType: "피규어" }), []],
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
