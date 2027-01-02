import { check, readPhotoPath, readText } from "@/lib/route";

const COLUMNS =
  "id, series_id, user_id, body, photo_path, region, shop_name, bought_precision, bought_on, is_public, created_at, profiles(nickname, photo_path, collection_public), series(name, goods_type, works(name, types)), review_items(items(id, name, sort_order, photo_path))";

// 후기를 최근에 쓴 순서로 읽는다. 다른 사람의 "나만 보기" 후기는 DB가 걸러서 오지 않는다.
export async function listReviews(db, userId, filter) {
  const rows = check(await filter(db.from("reviews").select(COLUMNS)).order("created_at", { ascending: false }));

  // 후기 사진은 비공개 저장소에 있어서 10분 동안만 열리는 주소를 만든다.
  const paths = rows.map((row) => row.photo_path).filter(Boolean);
  const urls = paths.length ? check(await db.storage.from("review-photos").createSignedUrls(paths, 600)) : [];

  return rows.map(({ user_id, profiles, review_items, ...row }) => ({
    ...row,
    nickname: profiles.nickname,
    profile_photo: profiles.photo_path,
    // 수집함을 공개한 사람이면 이름을 눌러 수집함으로 갈 수 있게 번호를 보낸다.
    collection_id: profiles.collection_public ? user_id : null,
    items: review_items.map((r) => r.items).sort((a, b) => a.sort_order - b.sort_order),
    photo_url: urls.find((u) => u.path === row.photo_path)?.signedUrl ?? null,
    mine: user_id === userId,
  }));
}

// 저장은 DB 함수 하나로 처리한다. 후기와 보유 표시 중 하나가 실패하면 둘 다 저장되지 않는다.
export async function saveReview(db, userId, id, body) {
  return check(
    await db.rpc("save_review", {
      p_id: id,
      p_series_id: body.series_id ?? null,
      p_item_ids: body.item_ids ?? [],
      p_body: readText(body.body),
      p_photo_path: readPhotoPath(body.photo_path, userId),
      p_region: readText(body.region),
      p_shop_name: readText(body.shop_name),
      p_bought_precision: body.bought_precision ?? "unknown",
      p_bought_on: readText(body.bought_on),
      p_is_public: body.is_public !== false,
      p_stock_quantity: body.stock_quantity ?? null,
      p_stock_level: readText(body.stock_level),
    })
  );
}
