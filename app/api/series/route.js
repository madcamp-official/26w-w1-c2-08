import { getSupabase } from "@/lib/supabase";

// GET /api/series : 도감의 시리즈 목록
export async function GET() {
  try {
    // works(...)와 items(...)는 외래 키로 이어진 테이블을 한 번에 함께 가져온다.
    const { data, error } = await getSupabase()
      .from("series")
      .select("id, name, goods_type, price, currency, photo_path, works(name, types), items(id, name, sort_order)")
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
