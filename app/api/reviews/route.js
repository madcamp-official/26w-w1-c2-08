import { readBody, readId, route, UserError } from "@/lib/route";
import { listReviews, saveReview } from "@/lib/reviews";

// GET /api/reviews?series=번호 : 그 시리즈의 공개 후기와 내 후기
// GET /api/reviews?mine=1 : 내가 쓴 후기 전부 (내 수집함용)
export const GET = route(
  async ({ db, userId, request }) => {
    const query = new URL(request.url).searchParams;
    if (query.get("mine")) return { reviews: userId ? await listReviews(db, userId, (q) => q.eq("user_id", userId)) : [] };
    if (!query.get("series")) throw new UserError(400, "어느 시리즈인지 알려 주세요.");
    const series = readId(query.get("series"));
    return { reviews: await listReviews(db, userId, (q) => q.eq("series_id", series)) };
  },
  { login: false }
);

// POST /api/reviews : 후기 쓰기
export const POST = route(async ({ db, userId, request }) => ({
  id: await saveReview(db, userId, null, await readBody(request)),
}));
