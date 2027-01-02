// 땅따먹기의 점수를 계산하는 함수들. 채점: node lib/game.test.mjs
// work_id는 팀(작품)의 번호이고, points는 점수이다.

// 점수를 모두 더한다. [{ points: 20 }, { points: 10 }]  →  30
export function sumPoints(list) {
  let total = 0;
  for (const one of list) {
    total += one.points;
  }
  return total;
}

// 점수가 높은 팀부터 늘어놓는다. 맨 앞이 1등이다.
// teams는 [{ work_id: 3, points: 30 }, { work_id: 5, points: 80 }] 모양이다.
export function ranking(teams) {
  const copy = [...teams]; // 원래 목록은 그대로 두고 복사한 것을 정렬한다.
  // 점수가 높은 순으로 정렬. 점수 같을 시 동일 순서 유지
  return copy.sort((a, b) => b.points - a.points);
}

// 섬의 땅을 점수 비율대로 나눈다. size는 섬의 칸 수이다.
// 20칸 섬에서 100점, 60점, 40점  →  10칸, 6칸, 4칸
export function splitLand(teams, size) {
  const total = sumPoints(teams);
  if (total === 0) return teams.map((team) => ({ ...team, cells: 0 }));

  const land = teams.map((team) => {
    // 이 팀이 받을 칸 수를 계산. 소수도 가능.
    const exact = (team.points/total) * size;
    const cells = Math.floor(exact); // 먼저 소수점 아래를 버리고 나눠 준다.
    return { ...team, cells, rest: exact - cells };
  });

  // 버린 만큼 남은 칸은 소수점 아래가 컸던 팀부터 한 칸씩 준다. 그래야 모두 더하면 꼭 size칸이 된다.
  const left = size - land.reduce((sum, team) => sum + team.cells, 0);
  const order = [...land].sort((a, b) => b.rest - a.rest);
  for (let i = 0; i < left; i++) order[i % order.length].cells += 1;
  return land.map(({ rest, ...team }) => team);
}

// 이만큼 투자할 수 있는지: 되면 true, 안 되면 false
// left는 남은 포인트, amount는 투자하려는 포인트이다.
export function canInvest(left, amount) {
  // amount가 1 이상이고, 남은 포인트보다 많지 않으면 투자.
  return amount >= 1 && left >= amount;
}

// 얻은 칭호만 남긴다. steps는 [{ title: "개척자", need: 1 }, { title: "노련한 개척자", need: 5 }] 모양이고,
// count는 지금까지 한 횟수이다. 5곳을 발견했으면 둘 다 얻은 것이다.
export function earnedTitles(steps, count) {
  // 필요한 횟수(need)를 채운 칭호만 남김.
  return steps.filter((step) => count >= step.need);
}
