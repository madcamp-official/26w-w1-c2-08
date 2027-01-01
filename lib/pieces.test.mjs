// parsePieces가 맞는지 확인한다. 실행: node lib/pieces.test.mjs
import { parsePieces } from "./pieces.mjs";

const numbers = (n) => Array.from({ length: n }, (_, i) => `${i + 1}번`);
const CASES = [
  ["★ 1 쉼표로 나누기", "곰,여우", ["곰", "여우"]],
  ["★ 1 줄바꿈으로도 나누기", "곰\n여우,별", ["곰", "여우", "별"]],
  ["★ 2 앞뒤 빈칸 지우기", " 곰 ,  아기 여우", ["곰", "아기 여우"]],
  ["★ 2 빈 이름 버리기", "곰,, ,여우,", ["곰", "여우"]],
  ["★ 2 아무것도 안 적었을 때", "", []],
  ["★ 3 겹치는 이름 합치기", "곰, 여우, 곰", ["곰", "여우"]],
  ["★ 4 숫자만 적었을 때", "8", numbers(8)],
  ["★ 4 너무 큰 숫자", "500", numbers(100)],
  ["★ 4 숫자가 여러 개면 이름으로 보기", "1, 2", ["1", "2"]],
  ["★ 4 숫자가 섞인 이름", "곰2", ["곰2"]],
];

let passed = 0;
for (const [title, input, expected] of CASES) {
  const result = parsePieces(input);
  const ok = JSON.stringify(result) === JSON.stringify(expected);
  if (ok) passed += 1;
  console.log(`${ok ? "통과" : "실패"}  ${title}`);
  if (!ok) {
    const show = (value) => JSON.stringify(value)?.slice(0, 70);
    console.log(`      넣은 것: ${show(input)}\n      나와야 함: ${show(expected)}\n      나온 것:   ${show(result)}`);
  }
}
console.log(`\n${CASES.length}개 중 ${passed}개 통과`);
