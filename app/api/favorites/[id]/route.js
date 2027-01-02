import { check, readId, route } from "@/lib/route";

// PUT /api/favorites/작품번호 : 작품을 내 작품에 직접 추가하기. 이미 있으면 그대로 둔다.
export const PUT = route(async ({ db, userId, params }) => {
  const work_id = readId(params.id);
  check(await db.from("favorite_works").upsert({ user_id: userId, work_id }, { onConflict: "user_id,work_id", ignoreDuplicates: true }));
  return { id: work_id };
});

// DELETE /api/favorites/작품번호 : 직접 추가한 작품 빼기. 보유나 위시 때문에 나온 작품은 계속 나온다.
export const DELETE = route(async ({ db, userId, params }) => {
  const work_id = readId(params.id);
  check(await db.from("favorite_works").delete().eq("user_id", userId).eq("work_id", work_id));
  return { id: work_id };
});
