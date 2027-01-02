import { shopKey } from "@/lib/format";
import { check, route } from "@/lib/route";
import { listShops } from "@/lib/shops";

// GET /api/shops : 재고를 올릴 때 고를 매장 목록. 위치를 아직 안 찍은 매장은 lat과 lng가 null이다.
export const GET = route(
  async ({ db, userId }) => {
    const shops = new Map((await listShops(db, userId)).map((shop) => [shopKey(shop.region, shop.name), shop]));
    for (const { region, shop_name: name } of check(await db.from("stock_reports").select("region, shop_name"))) {
      const key = shopKey(region, name);
      if (!shops.has(key)) shops.set(key, { region, name, lat: null, lng: null, mine: false });
    }
    return { shops: [...shops.values()] };
  },
  { login: false }
);
