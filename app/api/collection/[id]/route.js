import { PROFILE_COLUMNS, toProfile } from "@/lib/profile";
import { listReviews } from "@/lib/reviews";
import { check, route, UserError } from "@/lib/route";
import { canOpen, shownReviews } from "@/lib/share.mjs";

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

// GET /api/collection/사용자번호 : 그 사람의 프로필과 공개한 수집함. 이름, 프로필 그림, 칭호, 공개 후기만 보낸다.
// 수집함을 공개하지 않았으면 reviews가 null이다. 이름과 사진은 그 사람의 공개 후기에 이미 나오는 것이라 보낸다.
// 완성률과 위시는 보내지 않는다. 화면에서 숨기기만 하면 응답을 열어 보고 알 수 있기 때문이다.
export const GET = route(
  async ({ db, userId, params }) => {
    const owner = UUID.test(params.id)
      ? check(await db.from("profiles").select(`id, collection_public, ${PROFILE_COLUMNS}`).eq("id", params.id).maybeSingle())
      : null;
    if (!owner) throw new UserError(404, "없는 사용자예요.");
    const reviews = canOpen(owner, userId) ? shownReviews(await listReviews(db, userId, (q) => q.eq("user_id", owner.id))) : null;
    return { ...toProfile(owner), is_public: owner.collection_public, mine: owner.id === userId, reviews };
  },
  { login: false }
);
