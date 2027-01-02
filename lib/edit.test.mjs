// lib/edit.mjs 채점. 실행: node lib/edit.test.mjs
import { addPieces, hasSameName, removePiece, renamePiece } from "./edit.mjs";

const make = () => [{ id: 11, name: "곰" }, { id: 12, name: "여우" }, { id: 13, name: "별" }];
const names = (list) => list.map((piece) => piece.name);
// 원래 목록이 바뀌지 않았는지 확인한다.
const keeps = (run) => {
  const list = make();
  run(list);
  return names(list);
};

const TESTS = [
  ["★ 1 가운데 빼기", () => names(removePiece(make(), 1)), ["곰", "별"]],
  ["★ 1 첫 번째 빼기", () => names(removePiece(make(), 0)), ["여우", "별"]],
  ["★ 1 원래 목록은 그대로", () => keeps((list) => removePiece(list, 1)), ["곰", "여우", "별"]],
  ["★ 2 이름 바꾸기", () => names(renamePiece(make(), 1, "늑대")), ["곰", "늑대", "별"]],
  ["★ 2 번호(id)는 그대로", () => renamePiece(make(), 1, "늑대")[1], { id: 12, name: "늑대" }],
  ["★ 2 원래 목록은 그대로", () => keeps((list) => renamePiece(list, 1, "늑대")), ["곰", "여우", "별"]],
  ["★ 3 더하기", () => addPieces(make(), "유령, 버섯").slice(3), [{ id: null, name: "유령" }, { id: null, name: "버섯" }]],
  ["★ 3 이미 있는 이름 빼기", () => names(addPieces(make(), "곰, 유령")), ["곰", "여우", "별", "유령"]],
  ["★ 4 겹치는 이름이 있을 때", () => hasSameName([{ name: "곰" }, { name: "여우" }, { name: "곰 " }]), true],
  ["★ 4 겹치는 이름이 없을 때", () => hasSameName(make()), false],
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
