import { check, readBody, readId, readPhotoPath, readText, removePhoto, route, UserError } from "@/lib/route";

// 등록한 사람인지는 DB 함수(supabase/edit-series.sql)에서도 다시 확인한다.

// PUT /api/series/번호 : 내가 등록한 시리즈 수정. 작품과 도감 사진은 바꾸지 않는다.
// items는 [{ id, name, photo_path }] 목록이다. 새로 더한 구성품은 id가 없다.
export const PUT = route(async ({ db, userId, params, request }) => {
  const id = readId(params.id);
  const body = await readBody(request);
  const name = readText(body.name);
  const goodsType = readText(body.goods_type);
  const items = (Array.isArray(body.items) ? body.items : []).map((item) => ({
    id: Number.isSafeInteger(item?.id) ? item.id : null,
    name: readText(item?.name),
    photo_path: readPhotoPath(item?.photo_path, userId),
  }));
  if (!name || !goodsType) throw new UserError(400, "굿즈 이름과 종류를 적어 주세요.");
  if (items.some((item) => !item.name)) throw new UserError(400, "이름이 빈 구성품이 있어요.");

  const old = check(await db.from("items").select("photo_path").eq("series_id", id));
  check(
    await db.rpc("update_series", {
      p_id: id,
      p_name: name,
      p_goods_type: goodsType,
      p_price: body.price ?? null,
      p_currency: body.currency ?? "원",
      p_items: items,
    })
  );
  // 저장에 성공한 뒤에, 더 쓰지 않는 구성품 사진을 지운다.
  const used = items.map((item) => item.photo_path);
  await removePhotos(db, "series-photos", old.filter((item) => !used.includes(item.photo_path)));
  return { id };
});

// DELETE /api/series/번호 : 내가 등록한 시리즈 삭제
export const DELETE = route(async ({ db, userId, params }) => {
  const id = readId(params.id);
  // 지우고 나면 사진이 어디 있었는지 알 수 없어서 먼저 적어 둔다.
  const mine = (table) => db.from(table).select("photo_path").eq("series_id", id).eq("user_id", userId);
  const [series, items, stock, reviews] = (
    await Promise.all([
      db.from("series").select("photo_path").eq("id", id),
      db.from("items").select("photo_path").eq("series_id", id),
      mine("stock_reports"),
      mine("reviews"),
    ])
  ).map(check);

  check(await db.rpc("delete_series", { p_id: id }));
  await removePhotos(db, "series-photos", [...series, ...items]);
  await removePhotos(db, "stock-photos", stock);
  await removePhotos(db, "review-photos", reviews);
  return { id };
});

const removePhotos = (db, bucket, rows) => Promise.all(rows.map((row) => removePhoto(db, bucket, row.photo_path)));
