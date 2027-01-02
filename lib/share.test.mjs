// lib/share.mjs 채점. 실행: node lib/share.test.mjs
import { canOpen, countSeries, shownReviews } from "./share.mjs";

const open = { id: "a1", nickname: "토리", collection_public: true };
const closed = { id: "b2", nickname: "모모", collection_public: false };
const reviews = [
  { id: 1, series_id: 3, is_public: true },
  { id: 2, series_id: 3, is_public: true },
  { id: 3, series_id: 5, is_public: false },
  { id: 4, series_id: 7, is_public: true },
];

const TESTS = [
  ["★ 1 공개한 수집함은 누구나", () => [canOpen(open, "b2"), canOpen(open, null)], [true, true]],
  ["★ 1 비공개는 남에게 안 보이기", () => canOpen(closed, "a1"), false],
  ["★ 1 비공개는 로그인 안 한 사람에게도 안 보이기", () => canOpen(closed, null), false],
  ["★ 1 비공개여도 주인은 보기", () => canOpen(closed, "b2"), true],
  ["★ 1 없는 사람", () => canOpen(null, null), false],
  ["★ 2 공개 후기만", () => shownReviews(reviews).map((review) => review.id), [1, 2, 4]],
  ["★ 3 시리즈 수 세기", () => countSeries(reviews), 3],
  ["★ 3 후기가 없을 때", () => countSeries([]), 0],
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
