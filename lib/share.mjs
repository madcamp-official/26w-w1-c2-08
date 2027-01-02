// 공개한 수집함에서 누구에게 무엇을 보여줄지 정하는 함수들. 채점: node lib/share.test.mjs

// 이 수집함을 열어도 되는지: 되면 true, 안 되면 false
// owner는 수집함 주인이다. 예: { id: "a1", nickname: "토리", collection_public: true }. 없는 사람이면 null이다.
// viewerId는 보려는 사람의 번호이다. 로그인하지 않았으면 null이다.
export function canOpen(owner, viewerId) {
  if (!owner) return false;

  // 공개한 수집함이거나, 보려는 사람이 주인이면 열람 가능.
  return owner.collection_public || viewerId === owner.id;
}

// 수집함에 보여줄 후기: "나만 보기" 후기를 뺀다.
// 후기는 이렇게 생겼다. { id: 1, series_id: 3, body: "예뻐요", is_public: true }
export function shownReviews(reviews) {
  // 공개한 후기만 표시
  return reviews.filter((review) => review.is_public);
}

// 후기를 남긴 시리즈가 몇 개인지 센다. 같은 시리즈에 후기를 여러 개 써도 한 개로 센다.
export function countSeries(reviews) {
  // 후기마다 series_id를 꺼내고, 겹치지 않게 카운트
  return new Set(reviews.map((review) => review.series_id)).size;
}
