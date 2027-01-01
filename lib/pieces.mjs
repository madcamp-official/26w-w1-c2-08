// 확장자가 .mjs라서 사이트에서도 쓰고, 터미널에서 바로 채점할 수도 있다. (lib/pieces.test.mjs)

// 구성품 칸에 적은 글을 이름 목록으로 바꾼다.
// "곰, 여우, , 곰"  →  ["곰", "여우"]
// "8"              →  ["1번", "2번", "3번", "4번", "5번", "6번", "7번", "8번"]
export function parsePieces(text) {
  // 구성품 쉼표로 분리
  let names = text.split(/[,\n]/);

  // 이름마다 앞뒤 빈칸을 지우고, 빈 이름은 버림.
  names = names.map((name) => name.trim());
  names = names.filter((name) => name !== "");

  // 같은 이름은 하나만 남기기.
  names = [...new Set(names)];

  //  숫자 하나만 적었으면 그 수 뒤에 "번" 붙이기
  if(names.length === 1 && /^\d+$/.test(names[0])){
    const count = Math.min(Number(names[0]), 100);
    names = [];
    for(let i = 1; i <= count; i++){
      names.push(`${i}번`);
    }
  }

  return names;
}
