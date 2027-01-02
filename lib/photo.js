import { getBrowserSupabase } from "@/lib/supabase-browser";

// 사진을 줄여서 올리고, 저장된 위치를 돌려준다.
// 새 그림으로 다시 그리기 때문에 사진에 담긴 촬영 위치 같은 정보는 사라진다.
// square에 크기를 주면 가운데를 그 크기의 정사각형으로 자른다.
export async function uploadPhoto(bucket, file, { square } = {}) {
  const db = getBrowserSupabase();
  const { data } = await db.auth.getSession();
  if (!data.session) throw new Error("로그인해 주세요.");

  const path = `${data.session.user.id}/${crypto.randomUUID()}.jpg`;
  const { error } = await db.storage.from(bucket).upload(path, await shrink(file, square), { contentType: "image/jpeg" });
  if (error) throw new Error("사진을 올리지 못했어요. 다시 시도해 주세요.");
  return path;
}

// 도감 사진의 주소. 공개 저장소라서 누구나 볼 수 있다.
export const seriesPhotoUrl = (path) => getBrowserSupabase().storage.from("series-photos").getPublicUrl(path).data.publicUrl;

// 프로필 사진의 주소. 공개 저장소라서 누구나 볼 수 있다.
export const profilePhotoUrl = (path) => getBrowserSupabase().storage.from("profile-photos").getPublicUrl(path).data.publicUrl;

// 내용 저장에 실패했을 때, 먼저 올려 둔 사진을 지운다.
export const discardPhoto = (bucket, path) => getBrowserSupabase().storage.from(bucket).remove([path]);

// 긴 쪽을 1280칸 이하로 줄인 JPG로 바꾼다. square가 있으면 정사각형으로 자른다.
async function shrink(file, square) {
  try {
    const image = await createImageBitmap(file);
    const scale = square ? square / Math.min(image.width, image.height) : Math.min(1, 1280 / Math.max(image.width, image.height));
    const width = Math.max(1, Math.round(image.width * scale));
    const height = Math.max(1, Math.round(image.height * scale));
    const canvas = document.createElement("canvas");
    canvas.width = square ?? width;
    canvas.height = square ?? height;
    const context = canvas.getContext("2d");
    // 투명한 부분은 JPG에서 검게 나와서 흰색을 먼저 칠한다.
    context.fillStyle = "#fff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, (canvas.width - width) / 2, (canvas.height - height) / 2, width, height);
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.8));
    if (!blob) throw new Error();
    return blob;
  } catch {
    throw new Error("이 사진은 열 수 없어요. JPG나 PNG로 올려 주세요.");
  }
}
