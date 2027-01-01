import { Suspense } from "react";
import SeriesDetail from "@/components/SeriesDetail";

// 시리즈 상세 화면
export default function SeriesPage({ params }) {
  return (
    <main className="page">
      <Suspense fallback={<p>불러오는 중이에요.</p>}>{params.then(({ id }) => <SeriesDetail key={id} id={id} />)}</Suspense>
    </main>
  );
}
