import { check, readBody, readId, removePhoto, route, UserError } from "@/lib/route";
import { readSpot, saveSpot } from "@/lib/shops";
import { listStock, readStock } from "@/lib/stock";

// 내가 올린 재고 하나를 찾는다. 남의 것이면 없는 것으로 본다.
async function findMine(db, userId, id) {
  const [stock] = await listStock(db, userId, (q) => q.eq("id", readId(id)).eq("user_id", userId));
  if (!stock) throw new UserError(404, "내가 올린 재고가 아니에요.");
  return stock;
}

// GET /api/stock/번호 : 수정 화면에 채울 내용
export const GET = route(async ({ db, userId, params }) => ({ stock: await findMine(db, userId, params.id) }));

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
