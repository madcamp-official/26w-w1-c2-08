import { Suspense } from "react";
import ReviewDetail from "@/components/ReviewDetail";

// 구매 후기 상세 화면
export default function ReviewPage({ params }) {
  return (
    <main className="page">
      <Suspense fallback={<p>불러오는 중이에요.</p>}>{params.then(({ id }) => <ReviewDetail key={id} id={id} />)}</Suspense>
    </main>
  );
}
