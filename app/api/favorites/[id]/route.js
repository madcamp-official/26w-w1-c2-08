import { check, readBody, readId, route, UserError } from "@/lib/route";

// PUT /api/favorites/작품번호 : 작품을 내 작품에 넣기(hidden: false). 저절로 들어간 작품은 hidden: true로 뺀다.
export const PUT = route(async ({ db, userId, params, request }) => {
  const work_id = readId(params.id);
  const { hidden } = await readBody(request);
  if (typeof hidden !== "boolean") throw new UserError(400, "작품을 다시 골라 주세요.");
  check(await db.from("favorite_works").upsert({ user_id: userId, work_id, hidden }, { onConflict: "user_id,work_id" }));
  return { id: work_id };
});

// DELETE /api/favorites/작품번호 : 직접 넣은 작품 빼기
export const DELETE = route(async ({ db, userId, params }) => {
  const work_id = readId(params.id);
  check(await db.from("favorite_works").delete().eq("user_id", userId).eq("work_id", work_id));
  return { id: work_id };
});
