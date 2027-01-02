// lib/game.mjs 채점. 실행: node lib/game.test.mjs
import { canInvest, earnedTitles, ranking, splitLand, sumPoints } from "./game.mjs";

const teams = [
  { work_id: 3, points: 60 },
  { work_id: 5, points: 100 },
  { work_id: 8, points: 40 },
];
const cells = (points, size) => splitLand(points.map((p, i) => ({ work_id: i + 1, points: p })), size).map((team) => team.cells);
const steps = [{ title: "개척자", need: 1 }, { title: "노련한 개척자", need: 5 }, { title: "전설의 개척자", need: 10 }];
const titles = (count) => earnedTitles(steps, count).map((step) => step.title);

const TESTS = [
  ["★ 1 점수 더하기", () => sumPoints([{ points: 20 }, { points: 10 }, { points: 50 }]), 80],
  ["★ 1 아무것도 없으면 0", () => sumPoints([]), 0],
  ["★ 2 점수 높은 순", () => ranking(teams).map((team) => team.work_id), [5, 3, 8]],
  ["★ 2 100점이 60점보다 앞", () => ranking([{ work_id: 1, points: 60 }, { work_id: 2, points: 100 }, { work_id: 3, points: 9 }]).map((team) => team.points), [100, 60, 9]],
  ["★ 2 원래 목록은 그대로", () => (ranking(teams), teams.map((team) => team.work_id)), [3, 5, 8]],
  ["★ 3 비율대로 나누기", () => cells([100, 60, 40], 20), [10, 6, 4]],
  ["★ 3 모두 더하면 섬의 칸 수", () => cells([100, 90, 30, 20, 10], 37).reduce((a, b) => a + b, 0), 37],
  ["★ 3 혼자면 섬 전체", () => cells([1], 12), [12]],
  ["★ 4 가진 만큼 투자", () => [canInvest(40, 10), canInvest(40, 40)], [true, true]],
  ["★ 4 모자라면 안 됨", () => canInvest(40, 50), false],
  ["★ 4 0이나 음수는 안 됨", () => [canInvest(40, 0), canInvest(40, -10)], [false, false]],
  ["★ 5 한 곳이면 첫 칭호만", () => titles(1), ["개척자"]],
  ["★ 5 딱 5곳이면 두 번째까지", () => titles(5), ["개척자", "노련한 개척자"]],
  ["★ 5 아직 없을 때", () => titles(0), []],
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
