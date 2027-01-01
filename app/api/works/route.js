import { check, route } from "@/lib/route";

// GET /api/works : 도감에 있는 작품 목록 (시리즈를 등록할 때 이름으로 찾기)
export const GET = route(
  async ({ db }) => ({ works: check(await db.from("works").select("id, name, types").order("name")) }),
  { login: false }
);
