import { check, readBody, readId, route } from "@/lib/route";
import { readSpot, saveSpot } from "@/lib/shops";
import { latestOnly, listStock, readStock } from "@/lib/stock";

// GET /api/stock : 매장 재고. 같은 매장의 같은 시리즈는 가장 최근 것만
// GET /api/stock?series=번호 : 그 시리즈의 재고만
// GET /api/stock?mine=1 : 내가 올린 재고 전부 (내 수집함용)
export const GET = route(
  async ({ db, userId, request }) => {
    const query = new URL(request.url).searchParams;
    if (query.get("mine")) return { stock: userId ? await listStock(db, userId, (q) => q.eq("user_id", userId)) : [] };
    const series = query.get("series");
    return { stock: latestOnly(await listStock(db, userId, (q) => (series ? q.eq("series_id", readId(series)) : q))) };
  },
  { login: false }
);

// POST /api/stock : 재고 올리기. 매장 위치(spot)를 찍었으면 함께 저장한다.
export const POST = route(async ({ db, userId, request }) => {
  const body = await readBody(request);
  const stock = readStock(body, userId);
  await saveSpot(db, userId, stock, readSpot(body.spot));
  return check(await db.from("stock_reports").insert(stock).select("id").single());
});
