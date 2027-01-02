import { check, readBody, route, UserError } from "@/lib/route";

// PUT /api/game/news : 정복 소식을 봤다고 표시하기. 다시 뜨지 않는다.
export const PUT = route(async ({ db, request }) => {
  const { id } = await readBody(request);
  if (!Number.isInteger(id)) throw new UserError(400, "어떤 소식인지 알려 주세요.");
  return { id: check(await db.rpc("see_conquest", { p_id: id })) };
});
