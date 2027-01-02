import { check, readBody, readId, removePhoto, route, UserError } from "@/lib/route";
import { listReviews, saveReview } from "@/lib/reviews";

// 내가 쓴 후기 하나를 찾는다. 남의 것이면 없는 것으로 본다.
async function findMine(db, userId, id) {
  const review = check(
    await db.from("reviews").select("id, photo_path").eq("id", readId(id)).eq("user_id", userId).maybeSingle()
  );
  if (!review) throw new UserError(404, "내가 쓴 후기가 아니에요.");
  return review;
}

// GET /api/reviews/번호 : 후기 하나. 다른 사람의 "나만 보기" 후기는 없는 것으로 나온다.
export const GET = route(
  async ({ db, userId, params }) => {
    const [review] = await listReviews(db, userId, (q) => q.eq("id", readId(params.id)));
    if (!review) throw new UserError(404, "지워졌거나 볼 수 없는 후기예요.");
    return { review };
  },
  { login: false }
);

// PUT /api/reviews/번호 : 고치기
export const PUT = route(async ({ db, userId, params, request }) => {
  const old = await findMine(db, userId, params.id);
  const body = await readBody(request);
  await saveReview(db, userId, old.id, body);
  if (old.photo_path !== (body.photo_path || null)) await removePhoto(db, "review-photos", old.photo_path);
  return { id: old.id };
});

// DELETE /api/reviews/번호 : 지우기. 보유 표시는 남는다.
export const DELETE = route(async ({ db, userId, params }) => {
  const old = await findMine(db, userId, params.id);
  check(await db.from("reviews").delete().eq("id", old.id));
  await removePhoto(db, "review-photos", old.photo_path);
  return { id: old.id };
});
