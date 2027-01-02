import { check, readBody, readPhotoPath, removePhoto, route, UserError } from "@/lib/route";

// GET /api/me : 로그인한 사람의 닉네임, 프로필 사진, 내 작품, 보유하거나 위시한 구성품, 등록한 시리즈. 로그인하지 않았으면 user가 null이다.
export const GET = route(
  async ({ db, userId }) => {
    if (!userId) return { user: null };
    const [profile, marks, favorites, registered] = (
      await Promise.all([
        db.from("profiles").select("id, nickname, photo_path, collection_public").eq("id", userId).maybeSingle(),
        db.from("user_items").select("item_id, status, wished, items(series(works(id, name)))"),
        db.from("favorite_works").select("hidden, works(id, name)"),
        db.from("series").select("id, works(id, name)").eq("created_by", userId),
      ])
    ).map(check);
    if (!profile) return { user: null };

    // 내 작품: 보유나 위시로 표시했거나 시리즈를 등록해서 저절로 들어간 작품(auto)과, 직접 추가한 작품. 직접 뺀 작품(hidden)은 나오지 않는다.
    const auto = [...marks.map((m) => m.items.series.works), ...registered.map((s) => s.works)];
    const hidden = favorites.filter((f) => f.hidden).map((f) => f.works.id);
    const works = [...auto, ...favorites.map((f) => f.works)].filter((w) => !hidden.includes(w.id));
    return {
      user: {
        ...profile,
        works: [...new Map(works.map((w) => [w.id, w])).values()],
        owned_item_ids: marks.filter((m) => m.status === "owned").map((m) => m.item_id),
        wish_item_ids: marks.filter((m) => m.wished || m.status === "wish").map((m) => m.item_id),
        auto_work_ids: [...new Set(auto.map((w) => w.id))],
        series_ids: registered.map((s) => s.id),
      },
    };
  },
  { login: false }
);

// PUT /api/me : 프로필 사진이나, 내 수집함을 공개할지를 바꾼다. photo_path가 null이면 기본 그림으로 돌아간다.
export const PUT = route(async ({ db, userId, request }) => {
  const body = await readBody(request);
  if ("photo_path" in body) {
    const photo_path = readPhotoPath(body.photo_path, userId);
    const old = check(await db.from("profiles").select("photo_path").eq("id", userId).single());
    check(await db.from("profiles").update({ photo_path }).eq("id", userId));
    if (old.photo_path !== photo_path) await removePhoto(db, "profile-photos", old.photo_path);
    return { id: userId };
  }
  const { collection_public } = body;
  if (typeof collection_public !== "boolean") throw new UserError(400, "공개할지 골라 주세요.");
  check(await db.from("profiles").update({ collection_public }).eq("id", userId));
  return { id: userId };
});
