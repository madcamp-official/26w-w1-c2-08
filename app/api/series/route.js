import { check, readBody, readPhotoPath, readText, route, UserError } from "@/lib/route";
import { getSupabase } from "@/lib/supabase";

// GET /api/series : 도감의 시리즈 목록
export async function GET() {
  try {
    // works(...)와 items(...)는 외래 키로 이어진 테이블을 한 번에 함께 가져온다.
    const { data, error } = await getSupabase()
      .from("series")
      .select("id, name, goods_type, price, currency, photo_path, works(name, types), items(id, name, sort_order, photo_path)")
      .order("id", { ascending: false })
      .order("sort_order", { referencedTable: "items" });
    if (error) throw error;
    return Response.json({ series: data });
  } catch (error) {
    // 자세한 오류는 서버 기록에만 남긴다. 사용자에게 보내면 DB 구조가 드러날 수 있다.
    console.error(error);
    return Response.json({ message: "시리즈를 불러오지 못했습니다." }, { status: 500 });
  }
}

// POST /api/series : 시리즈 등록. 작품이 없으면 작품도 함께 만든다.
// items는 [{ name, photo_path }] 목록이고, 사진은 없어도 된다.
export const POST = route(async ({ db, userId, request }) => {
  const body = await readBody(request);
  const workName = readText(body.work_name);
  const name = readText(body.name);
  const goodsType = readText(body.goods_type);
  const items = (Array.isArray(body.items) ? body.items : []).map((item) => ({
    name: readText(item?.name),
    photo: readPhotoPath(item?.photo_path, userId),
  }));
  if (!workName || !name || !goodsType) throw new UserError(400, "작품, 굿즈 이름, 종류를 적어 주세요.");
  if (items.some((item) => !item.name)) throw new UserError(400, "이름이 빈 구성품이 있어요.");
  const photoPath = readPhotoPath(body.photo_path, userId);
  if (!photoPath) throw new UserError(400, "도감 사진을 넣어 주세요.");

  // 작품, 시리즈, 구성품을 DB 함수 하나로 저장한다. 중간에 실패하면 모두 취소된다.
  const id = check(
    await db.rpc("create_series", {
      p_work_name: workName,
      p_types: body.types ?? [],
      p_name: name,
      p_goods_type: goodsType,
      p_price: body.price ?? null,
      p_currency: body.currency ?? "원",
      p_photo_path: photoPath,
      p_items: items.map((item) => item.name),
      p_item_photos: items.map((item) => item.photo),
    })
  );
  return { id };
});
