// 땅따먹기의 섬. 번호가 작을수록 크다.
// area: 지도에서의 자리 / rows: 위에서부터 줄마다 [왼쪽을 반 칸씩 몇 번 띄울지, 칸 수]
// 모양을 바꿔 칸 수가 달라지면 supabase/game.sql의 island_goal도 칸 수 × 10으로 고치고 다시 실행한다.
export const ISLANDS = {
  1: { area: "mid", rows: [[3, 4], [2, 5], [1, 6], [0, 7], [1, 6], [2, 5], [3, 4]] },
  2: { area: "rt", rows: [[1, 5], [0, 6], [1, 6], [2, 4], [3, 3]] },
  3: { area: "rb", rows: [[3, 2], [2, 4], [1, 5], [0, 5], [1, 4]] },
  4: { area: "lt", rows: [[2, 3], [1, 4], [0, 5], [1, 4], [2, 2]] },
  5: { area: "lb", rows: [[1, 3], [0, 4], [1, 3], [2, 2]] },
};

export const islandSize = (id) => ISLANDS[id].rows.reduce((sum, [, count]) => sum + count, 0);
export const islandGoal = (id) => islandSize(id) * 10; // 한 팀이 이만큼 모으면 섬을 정복한다.

// 칸마다 가운데 위치. 왼쪽에서 오른쪽으로, 위아래를 오가며 이어지게 늘어놓아서 같은 팀의 땅이 한데 모인다.
export function hexCenters(id) {
  const column = (hex) => Math.floor((hex.x - 10) / 20);
  return ISLANDS[id].rows
    .flatMap(([indent, count], row) => Array.from({ length: count }, (_, i) => ({ x: 10 + indent * 10 + i * 20, y: 12 + row * 17.3 })))
    .sort((a, b) => column(a) - column(b) || (column(a) % 2 ? b.y - a.y : a.y - b.y) || a.x - b.x);
}

// 육각형들을 그리는 SVG 길
export const hexPath = (hexes) => hexes.map(({ x, y }) => `M${x} ${(y - 11.5).toFixed(1)}l10 5.8v11.5l-10 5.8l-10 -5.8v-11.5Z`).join("");

// 팀 색. 흰 글자가 잘 보이는 색만 쓴다.
const COLORS = ["#1b7146", "#74309a", "#b85208", "#0b6b7d", "#b0246b", "#3b4fc0", "#6b5a00", "#8a3324", "#2f6d1f", "#5a4a8a"];
export const ETC_COLOR = "#7a839b"; // "그 외" 팀

// 팀 번호마다 색을 정한다. 번호로 정해서 순위가 바뀌어도 색은 그대로다. 색이 겹치면 비어 있는 다음 색을 쓴다.
export function teamColors(teams) {
  const used = new Set();
  const colors = {};
  const ids = [...new Set(teams.map((team) => team.work_id))].sort((a, b) => a - b); // 같은 팀이 두 번 들어와도 색은 하나다.
  for (const work_id of ids) {
    let n = work_id % COLORS.length;
    for (let i = 0; i < COLORS.length && used.has(n); i++) n = (n + 1) % COLORS.length;
    used.add(n);
    colors[work_id] = COLORS[n];
  }
  return colors;
}
