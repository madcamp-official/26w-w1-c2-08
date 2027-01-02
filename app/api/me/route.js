import { check, readBody, route, UserError } from "@/lib/route";

// GET /api/me : 로그인한 사람의 닉네임, 내 작품, 보유하거나 위시한 구성품, 등록한 시리즈. 로그인하지 않았으면 user가 null이다.
export const GET = route(
  async ({ db, userId }) => {
    if (!userId) return { user: null };
    const [profile, marks, favorites, registered] = (
      await Promise.all([
        db.from("profiles").select("id, nickname, collection_public").eq("id", userId).maybeSingle(),
        db.from("user_items").select("item_id, status, wished, items(series(works(id, name)))"),
        db.from("favorite_works").select("works(id, name)"),
        db.from("series").select("id, works(id, name)").eq("created_by", userId),
      ])
    ).map(check);
    if (!profile) return { user: null };

    // 내 작품: 보유나 위시로 표시했거나, 직접 등록했거나, 직접 추가한 작품
    const works = [...marks.map((m) => m.items.series.works), ...registered.map((s) => s.works), ...favorites.map((f) => f.works)];
    return {
      user: {
        ...profile,
        works: [...new Map(works.map((w) => [w.id, w])).values()],
        owned_item_ids: marks.filter((m) => m.status === "owned").map((m) => m.item_id),
        wish_item_ids: marks.filter((m) => m.wished || m.status === "wish").map((m) => m.item_id),
        series_ids: registered.map((s) => s.id),
      },
    };
  },
  { login: false }
);

// PUT /api/me : 내 수집함을 공개할지 바꾼다.
export const PUT = route(async ({ db, userId, request }) => {
  const { collection_public } = await readBody(request);
  if (typeof collection_public !== "boolean") throw new UserError(400, "공개할지 골라 주세요.");
  check(await db.from("profiles").update({ collection_public }).eq("id", userId));
  return { id: userId };
});
