import { ranking, splitLand, sumPoints } from "@/lib/game.mjs";
import { ISLANDS, islandGoal, islandSize } from "@/lib/islands";
import { check, UserError } from "@/lib/route";

// 땅따먹기 화면에 필요한 것을 모두 모은다. 점수 계산은 lib/game.mjs에서 한다.
export async function loadGame(db, userId) {
  const [investments, works, status] = (
    await Promise.all([
      // 정복이 끝난 점수(conquest_id가 있는 것)는 읽지 않는다.
      db.from("investments").select("work_id, island, points").is("conquest_id", null).order("id"),
      db.from("works").select("id, name"),
      db.rpc("game_status"),
    ])
  ).map(check);
  const workName = new Map(works.map((work) => [work.id, work.name]));

  const islands = Object.keys(ISLANDS).map(Number).map((id) => {
    const teams = splitLand(ranking(groupByTeam(investments.filter((one) => one.island === id))), islandSize(id));
    const ofTop = (one) => one.island === id && one.work_id === teams[0]?.work_id;
    const name = status.names.find(ofTop); // 1등 팀이 지은 이름만 보인다.
    const captain = status.captains.find(ofTop);
    return {
      id,
      size: islandSize(id),
      goal: islandGoal(id),
      name: name?.name ?? null,
      captain: captain?.nickname ?? null,
      captain_is_me: captain?.mine ?? false,
      // 대장은 이름을 한 번만 짓는다. 앞 대장이 지은 이름이면 새 대장이 다시 지을 수 있다.
      can_name: Boolean(captain?.mine && !name?.mine),
      teams: teams.map((team) => ({ ...team, name: workName.get(team.work_id) })),
    };
  });

  // 투자가 아직 없어도 사람이 있는 팀은 순위에 넣는다.
  const teamIds = new Set([...status.people, ...investments].map((one) => one.work_id));
  const teams = [...teamIds].map((work_id) => {
    const mine = (one) => one.work_id === work_id;
    return {
      work_id,
      name: workName.get(work_id),
      people: status.people.find(mine)?.people ?? 0,
      points: sumPoints(investments.filter(mine)),
      cells: islands.flatMap((island) => island.teams.filter(mine)).reduce((sum, team) => sum + team.cells, 0),
    };
  });

  return {
    islands,
    teams,
    me: userId && {
      work_id: status.my_work_id,
      // 글을 지우면 받은 포인트가 줄어서 0보다 작아질 수 있다. 화면에는 0으로 보여준다.
      points: Math.max(0, status.left),
      firsts: status.firsts,
      conquers: status.conquers,
      news: status.news.map((one) => ({ ...one, team: workName.get(one.work_id) })),
    },
  };
}

// 투자를 팀별로 묶는다. 점수가 같으면 먼저 그 점수가 된 팀이 앞에 오도록, 마지막 투자가 빠른 순서로 늘어놓는다.
function groupByTeam(investments) {
  const groups = new Map();
  for (const one of investments) {
    const list = groups.get(one.work_id) ?? [];
    groups.delete(one.work_id); // 지웠다가 다시 넣으면 맨 뒤로 간다.
    groups.set(one.work_id, [...list, one]);
  }
  return [...groups].map(([work_id, list]) => ({ work_id, points: sumPoints(list) }));
}

// 화면에서 보낸 섬 번호가 지도에 있는지 확인한다.
export function readIsland(value) {
  if (!Number.isInteger(value) || !Object.hasOwn(ISLANDS, value)) throw new UserError(400, "섬을 다시 골라 주세요.");
  return value;
}
