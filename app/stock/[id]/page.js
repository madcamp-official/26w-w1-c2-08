import { Suspense } from "react";
import StockDetail from "@/components/StockDetail";

// 재고 상세 화면
export default function StockPage({ params }) {
  return (
    <main className="page">
      <Suspense fallback={<p>불러오는 중이에요.</p>}>{params.then(({ id }) => <StockDetail key={id} id={id} />)}</Suspense>
    </main>
  );
}
