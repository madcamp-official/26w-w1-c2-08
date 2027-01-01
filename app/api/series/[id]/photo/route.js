import { check, readBody, readId, readPhotoPath, removePhoto, route, UserError } from "@/lib/route";

// PUT /api/series/번호/photo : 도감 사진 올리기와 바꾸기. photo_path를 비워 보내면 사진을 뺀다.
// 시리즈를 등록한 사람만 할 수 있다.
export const PUT = route(async ({ db, userId, params, request }) => {
  const photo_path = readPhotoPath((await readBody(request)).photo_path, userId);
  const old = check(
    await db.from("series").select("id, photo_path").eq("id", readId(params.id)).eq("created_by", userId).maybeSingle()
  );
  if (!old) throw new UserError(403, "시리즈를 등록한 사람만 사진을 바꿀 수 있어요.");
  check(await db.from("series").update({ photo_path }).eq("id", old.id));
  if (old.photo_path !== photo_path) await removePhoto(db, "series-photos", old.photo_path);
  return { id: old.id };
});
