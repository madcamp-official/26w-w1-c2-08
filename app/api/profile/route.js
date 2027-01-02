import { BASIC_CHARACTERS } from "@/lib/characters";
import { check, readBody, readPhotoPath, removePhoto, route, UserError } from "@/lib/route";

// 저장된 내 프로필
async function load(db, userId) {
  const [profile, status] = (
    await Promise.all([
      db.from("profiles").select("nickname, title, photo_path, basic").eq("id", userId).single(),
      db.rpc("game_status"),
    ])
  ).map(check);
  return { ...profile, work_id: status.my_work_id, firsts: status.firsts, conquers: status.conquers, reviews: status.reviews };
}

// GET /api/profile : 내 프로필 화면에 채울 내용
export const GET = route(({ db, userId }) => load(db, userId));

// PUT /api/profile : 닉네임, 칭호, 사진, 캐릭터, 팀을 바꾼다. 보내지 않은 것은 그대로 둔다.
// 칭호를 얻었는지는 DB 함수(supabase/game.sql의 save_profile)에서 확인한다.
export const PUT = route(async ({ db, userId, request }) => {
  const body = await readBody(request);
  const old = await load(db, userId);
  const next = { ...old, ...body };
  if (next.basic !== null && !BASIC_CHARACTERS.some((one) => one.name === next.basic)) throw new UserError(400, "캐릭터를 다시 골라 주세요.");
  if (next.work_id !== null && !Number.isInteger(next.work_id)) throw new UserError(400, "팀을 다시 골라 주세요.");
  const photoPath = readPhotoPath(next.photo_path, userId);

  const id = check(
    await db.rpc("save_profile", {
      p_nickname: next.nickname,
      p_title: next.title,
      p_photo_path: photoPath,
      p_basic: next.basic,
      p_work_id: next.work_id,
    })
  );
  if (old.photo_path !== photoPath) await removePhoto(db, "profile-photos", old.photo_path);
  return { id };
});
