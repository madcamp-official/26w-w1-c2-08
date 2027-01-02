import CrownIcon from "@/components/CrownIcon";
import { ETC_COLOR, hexCenters, hexPath, ISLANDS } from "@/lib/islands";

const EMPTY_COLOR = "#f1f4f9"; // 주인 없는 땅

// 섬에서 색을 칠할 팀: 상위 3팀과 우리 팀. 나머지는 "그 외"로 묶는다.
export function shownTeams(island, myTeamId) {
  const shown = island.teams.filter((team, i) => i < 3 || team.work_id === myTeamId);
  return { shown, rest: island.teams.filter((team) => !shown.includes(team)) };
}

// 섬 지도. 넓으면 가운데에 가장 큰 섬이 있고 양옆에 둘씩, 좁으면 위아래로 놓인다.
// --u는 섬 그림의 크기이다. 지도 너비에 맞춰 모든 섬이 같은 비율로 커지고 작아진다.
export default function IslandMap({ islands, colors, myTeamId, selected, onPick }) {
  return (
    <div className="@container relative bg-[#b3cbea] px-[2%] pt-5 pb-7">
      <div className="grid grid-cols-2 gap-y-[18px] [--u:.345cqw] [grid-template-areas:'lt_rt'_'mid_mid'_'lb_rb'] @[560px]:grid-cols-[auto_auto_auto] @[560px]:justify-between @[560px]:[--u:.232cqw] @[560px]:[grid-template-areas:'lt_mid_rt'_'lb_mid_rb']">
        {islands.map((island) => (
          <Island
            key={island.id}
            island={island}
            colors={colors}
            myTeamId={myTeamId}
            selected={island.id === selected}
            onPick={() => onPick(island.id)}
          />
        ))}
      </div>
    </div>
  );
}

function Island({ island, colors, myTeamId, selected, onPick }) {
  const { id, teams } = island;
  const hexes = hexCenters(id);
  const top = teams[0];
  const { shown, rest } = shownTeams(island, myTeamId);

  // 칸을 앞에서부터 팀 순서대로 나눠 칠한다.
  const restCells = rest.reduce((sum, team) => sum + team.cells, 0);
  const groups = top ? [...shown.map((team) => [colors[team.work_id], team.cells]), [ETC_COLOR, restCells]] : [[EMPTY_COLOR, hexes.length]];
  let start = 0;
  const parts = groups.map(([color, cells]) => {
    const path = hexPath(hexes.slice(start, start + cells));
    start += cells;
    return { color, path };
  });

  const width = Math.max(...hexes.map((hex) => hex.x)) + 16;
  const height = Math.max(...hexes.map((hex) => hex.y)) + 52; // 위쪽 30은 깃발이 설 자리다.
  const pole = top && hexes[Math.floor(top.cells / 2)]; // 깃발은 1등 팀 땅의 가운데쯤에 꽂는다.
  const title = island.name ?? `섬 ${id}`;

  return (
    <button
      type="button"
      aria-pressed={selected}
      aria-label={`${title}, ${island.name ? `섬 ${id}, ` : ""}${top ? `${top.name} 팀이 1등, 섬 대장 ${island.captain ?? "없음"}` : "주인 없음"}`}
      onClick={onPick}
      style={{ gridArea: ISLANDS[id].area }}
      className="flex cursor-pointer flex-col items-center self-center justify-self-center"
    >
      <svg viewBox={`-3 -30 ${width} ${height}`} aria-hidden="true" className="block h-auto overflow-visible" style={{ width: `calc(var(--u) * ${width})` }}>
        <path d={hexPath(hexes)} fill="#8299bd" transform="translate(0 8)" />
        <path d={hexPath(hexes)} fill="#8299bd" stroke="#8299bd" strokeWidth="5" strokeLinejoin="round" />
        {parts.map((part) => (
          <path key={part.color} d={part.path} fill={part.color} stroke="#fff" strokeWidth="1.4" strokeLinejoin="round" />
        ))}
        {pole && (
          <g transform={`translate(${pole.x} ${pole.y})`}>
            <path d="M0 0V-34" stroke="#1b2036" strokeWidth="3" strokeLinecap="round" />
            <path d="M0 -34H27L21.5 -25.5L27 -17H0Z" fill={colors[top.work_id]} stroke="#fff" strokeWidth="2" strokeLinejoin="round" />
            <text x="10.5" y="-21" textAnchor="middle" fontSize="12" fontWeight="600" fill="#fff">
              {[...top.name][0]}
            </text>
          </g>
        )}
      </svg>
      <span className={`mt-1 max-w-[150px] rounded-[10px] border-2 bg-white px-3 py-1 ${selected ? "border-ink" : "border-white"}`}>
        <span className="block truncate leading-[22px] font-semibold">{title}</span>
        <span className="flex items-center justify-center gap-1 text-[13px] leading-[18px] font-semibold" style={{ color: top ? colors[top.work_id] : "#535b73" }}>
          {island.captain && <CrownIcon className="size-3.5" />}
          <span className="truncate">{top ? (island.captain ?? "대장 없음") : "주인 없음"}</span>
        </span>
      </span>
    </button>
  );
}
