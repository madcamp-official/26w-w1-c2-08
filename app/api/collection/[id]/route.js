import { listReviews } from "@/lib/reviews";
import { check, route, UserError } from "@/lib/route";
import { canOpen, shownReviews } from "@/lib/share.mjs";

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

// GET /api/collection/사용자번호 : 공개한 수집함. 이름과 공개 후기만 보낸다.
// 완성률과 위시는 보내지 않는다. 화면에서 숨기기만 하면 응답을 열어 보고 알 수 있기 때문이다.
export const GET = route(
  async ({ db, userId, params }) => {
    const owner = UUID.test(params.id)
      ? check(await db.from("profiles").select("id, nickname, collection_public").eq("id", params.id).maybeSingle())
      : null;
    // 없는 사람과 비공개를 같은 안내로 답한다. 다르게 답하면 그 사람이 있는지 알 수 있다.
    if (!canOpen(owner, userId)) throw new UserError(404, "공개하지 않은 수집함이에요.");
    const reviews = shownReviews(await listReviews(db, userId, (q) => q.eq("user_id", owner.id)));
    return { nickname: owner.nickname, is_public: owner.collection_public, mine: owner.id === userId, reviews };
  },
  { login: false }
);
