// 누구나 쓸 수 있는 기본 캐릭터. 그림은 components/ItemPicture.js에서 이름으로 찾는다.
// 늘리려면 supabase/game.sql의 profiles.basic에도 이름을 더하고 다시 실행한다.
export const BASIC_CHARACTERS = [
  { name: "별", goods_type: "아크릴 스탠드" },
  { name: "여우", goods_type: "아크릴 스탠드" },
  { name: "버섯", goods_type: "아크릴 스탠드" },
  { name: "곰", goods_type: "아크릴 스탠드" },
];
