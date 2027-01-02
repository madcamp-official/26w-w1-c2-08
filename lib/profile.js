import { BASIC_CHARACTERS } from "@/lib/characters";

// 다른 사람에게도 보이는 프로필에 필요한 칸. 다른 표에서 함께 읽을 때는 `profiles(${PROFILE_COLUMNS})`로 쓴다.
export const PROFILE_COLUMNS = "nickname, title, photo_path, basic";

// DB에서 읽은 줄을 화면에서 쓰는 모양으로 바꾼다.
// character는 사진을 안 올렸을 때 보여줄 기본 캐릭터이고, 고른 적이 없으면 null이다.
export const toProfile = ({ nickname, title, photo_path, basic }) => ({
  nickname,
  title,
  photo_path,
  character: BASIC_CHARACTERS.find((one) => one.name === basic) ?? null,
});
