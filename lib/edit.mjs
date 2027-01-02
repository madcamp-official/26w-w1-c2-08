// 시리즈를 고칠 때 구성품 목록을 바꾸는 함수들. 채점: node lib/edit.test.mjs
//
// 목록은 이렇게 생겼다. 새로 더한 구성품은 아직 DB에 없어서 id가 null이다.
// [{ id: 11, name: "곰" }, { id: 12, name: "여우" }, { id: null, name: "별" }]
//
// 원래 목록을 직접 바꾸지 말고 새 목록을 만들어 돌려준다. 그래야 React가 바뀐 것을 알고 화면을 다시 그린다.
import { parsePieces } from "./pieces.mjs";

// 빼기: index번째 구성품을 뺀 새 목록
export function removePiece(list, index) {
  // index번째만 빼고 모두 남기기
  return list.filter((piece, i) => i !== index);
}

// 이름 바꾸기: index번째 구성품의 이름만 바꾼 새 목록
export function renamePiece(list, index, name) {
  // 이름을 바꾸고, 아니면 그대로 두기
  return list.map((piece, i) => (i === index)?{...piece, name}: piece);
}

// 더하기: 쉼표로 적은 글(text)의 구성품을 뒤에 붙인 새 목록
export function addPieces(list, text) {
  const names = parsePieces(text); // 등록할 때 쓴 함수와 같다. "별, 유령" → ["별", "유령"]

  // names 중에서 list에 이미 있는 이름을 뺌.
  const fresh = names.filter((name) => !list.some((piece) => name === piece.name))

  return [...list, ...fresh.map((name) => ({ id: null, name }))];
}

// 이름이 겹치는지: 같은 이름이 두 개 이상 있으면 true
export function hasSameName(list) {
  const names = list.map((piece) => piece.name.trim());

  // names에 같은 이름이 있는지 확인
  return new Set(names).size !== names.length;
}
