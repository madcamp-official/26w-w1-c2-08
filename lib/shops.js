import { shopKey } from "@/lib/format";
import { check, UserError } from "@/lib/route";

// 위치가 저장된 매장 전부
export async function listShops(db, userId) {
  const rows = check(await db.from("shops").select("id, region, name, lat, lng, created_by"));
  return rows.map(({ created_by, ...shop }) => ({ ...shop, mine: created_by !== null && created_by === userId }));
}

// 화면에서 보낸 위치를 확인한다. 안 찍었으면 null이다.
export function readSpot(value) {
  if (value == null) return null;
  const { lat, lng } = value;
  const inKorea = typeof lat === "number" && typeof lng === "number" && lat >= 33 && lat <= 39 && lng >= 124 && lng <= 132;
  if (!inKorea) throw new UserError(400, "매장 위치를 다시 찍어 주세요.");
  return { lat, lng };
}

// 매장 위치를 저장한다. 이미 있으면 내가 찍은 것만 옮기고, 남이 찍은 것은 그대로 둔다.
export async function saveSpot(db, userId, { region, shop_name }, spot) {
  if (!spot) return;
  const old = (await listShops(db, userId)).find((shop) => shopKey(shop.region, shop.name) === shopKey(region, shop_name));
  if (old?.mine) check(await db.from("shops").update(spot).eq("id", old.id));
  if (old) return;
  const { error } = await db.from("shops").insert({ region, name: shop_name, ...spot, created_by: userId });
  // 23505는 그사이 다른 사람이 같은 매장을 찍었다는 뜻이라 괜찮다.
  if (error && error.code !== "23505") check({ error });
}
