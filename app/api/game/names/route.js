import { readIsland } from "@/lib/game-data";
import { check, readBody, readText, route } from "@/lib/route";

// POST /api/game/names : 섬 이름 짓기. 섬 대장인지, 쓸 수 있는 이름인지는 DB 함수(supabase/game.sql의 name_island)에서 확인한다.
export const POST = route(async ({ db, request }) => {
  const body = await readBody(request);
  return { id: check(await db.rpc("name_island", { p_island: readIsland(body.island), p_name: readText(body.name) })) };
});
