// 칭호. need만큼 하면 얻는다. 늘리거나 조건을 바꾸면 supabase/game.sql의 save_profile도 똑같이 바꾸고 다시 실행한다.
export const TITLES = {
  firsts: {
    name: "매장 첫 발견",
    unit: "곳",
    steps: [
      { title: "개척자", need: 1 },
      { title: "노련한 개척자", need: 5 },
      { title: "전설의 개척자", need: 10 },
    ],
  },
  conquers: {
    name: "섬 정복",
    unit: "번",
    steps: [
      { title: "정복자", need: 1 },
      { title: "위대한 정복자", need: 5 },
      { title: "전설의 정복자", need: 10 },
    ],
  },
  // 공개 후기만 세고, 같은 시리즈에 여러 번 써도 한 번만 센다.
  reviews: {
    name: "공개 후기를 쓴 시리즈",
    unit: "개",
    steps: [
      { title: "기록가", need: 1 },
      { title: "꼼꼼한 기록가", need: 5 },
      { title: "전설의 기록가", need: 10 },
    ],
  },
};
