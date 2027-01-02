import { readIsland } from "@/lib/game-data";
import { check, readBody, route, UserError } from "@/lib/route";

// POST /api/game/investments : 섬에 투자하기. 남은 포인트 확인과 정복은 DB 함수(supabase/game.sql의 invest)에서 한다.
export const POST = route(async ({ db, request }) => {
  const body = await readBody(request);
  const island = readIsland(body.island);
  if (!Number.isInteger(body.points) || body.points < 1) throw new UserError(400, "투자할 포인트를 골라 주세요.");
  return { id: check(await db.rpc("invest", { p_island: island, p_points: body.points })) };
});
