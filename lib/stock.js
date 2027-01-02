import { shopKey } from "@/lib/format";
import { check, readPhotoPath, readText, UserError } from "@/lib/route";
import { listShops } from "@/lib/shops";

const COLUMNS =
  "id, series_id, user_id, region, shop_name, quantity, level, photo_path, seen_on, created_at, profiles(nickname), series(name, goods_type, price, currency, photo_path, works(id, name, types), items(id, name, sort_order, photo_path))";

// 재고를 최근에 본 순서로 읽는다. filter로 어떤 재고인지 좁힌다.
// spot은 매장 위치 { id, lat, lng }이고, 아직 아무도 안 찍었으면 null이다.
export async function listStock(db, userId, filter = (query) => query) {
  const [stock, shops] = await Promise.all([
    filter(db.from("stock_reports").select(COLUMNS))
      .order("seen_on", { ascending: false })
      .order("created_at", { ascending: false }),
    listShops(db, userId),
  ]);
  const rows = check(stock);
  const spots = new Map(shops.map(({ id, region, name, lat, lng }) => [shopKey(region, name), { id, lat, lng }]));
  return rows.map(({ user_id, profiles, photo_path, ...row }) => ({
    ...row,
    nickname: profiles.nickname,
    photo_path,
    photo_url: photo_path && db.storage.from("stock-photos").getPublicUrl(photo_path).data.publicUrl,
    mine: user_id === userId,
    spot: spots.get(shopKey(row.region, row.shop_name)) ?? null,
  }));
}

// 같은 매장의 같은 시리즈는 가장 최근에 본 것만 남긴다. rows는 최근 순서여야 한다.
// 매장 이름은 띄어쓰기나 대소문자만 다르면 같은 매장으로 본다.
export function latestOnly(rows) {
  const seen = new Set();
  return rows.filter((row) => {
    const key = `${row.series_id}|${shopKey(row.region, row.shop_name)}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

// 화면에서 보낸 내용을 DB에 넣을 모양으로 바꾼다.
export function readStock(body, userId) {
  const stock = {
    series_id: body.series_id,
    region: readText(body.region),
    shop_name: readText(body.shop_name),
    quantity: body.quantity ?? null,
    level: readText(body.level),
    seen_on: readText(body.seen_on),
    photo_path: readPhotoPath(body.photo_path, userId),
  };
  if (!stock.series_id || !stock.region || !stock.shop_name) throw new UserError(400, "시리즈, 지역, 매장 이름을 적어 주세요.");
  if (stock.quantity === null && !stock.level && !stock.photo_path) throw new UserError(400, "수량과 사진 중 하나는 필요해요.");
  return stock;
}
