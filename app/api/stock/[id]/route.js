import { shopKey } from "@/lib/format";
import { check, readBody, readId, removePhoto, route, UserError } from "@/lib/route";
import { readSpot, saveSpot } from "@/lib/shops";
import { latestOnly, listStock, readStock } from "@/lib/stock";

// 내가 올린 재고 하나를 찾는다. 남의 것이면 없는 것으로 본다.
async function findMine(db, userId, id) {
  const [stock] = await listStock(db, userId, (q) => q.eq("id", readId(id)).eq("user_id", userId));
  if (!stock) throw new UserError(404, "내가 올린 재고가 아니에요.");
  return stock;
}

// GET /api/stock/번호 : 재고 하나와, 같은 매장에 있는 다른 시리즈의 재고(others). 누구나 볼 수 있다.
export const GET = route(
  async ({ db, userId, params }) => {
    const [stock] = await listStock(db, userId, (q) => q.eq("id", readId(params.id)));
    if (!stock) throw new UserError(404, "지워졌거나 없는 재고예요.");
    const key = shopKey(stock.region, stock.shop_name);
    const nearby = latestOnly(await listStock(db, userId, (q) => q.eq("region", stock.region)));
    return { stock, others: nearby.filter((s) => s.series_id !== stock.series_id && shopKey(s.region, s.shop_name) === key) };
  },
  { login: false }
);

// PUT /api/stock/번호 : 고치기
export const PUT = route(async ({ db, userId, params, request }) => {
  const old = await findMine(db, userId, params.id);
  const body = await readBody(request);
  const stock = readStock(body, userId);
  await saveSpot(db, userId, stock, readSpot(body.spot));
  check(await db.from("stock_reports").update(stock).eq("id", old.id));
  if (old.photo_path !== stock.photo_path) await removePhoto(db, "stock-photos", old.photo_path);
  return { id: old.id };
});

// DELETE /api/stock/번호 : 지우기
export const DELETE = route(async ({ db, userId, params }) => {
  const old = await findMine(db, userId, params.id);
  check(await db.from("stock_reports").delete().eq("id", old.id));
  await removePhoto(db, "stock-photos", old.photo_path);
  return { id: old.id };
});
