import { Suspense } from "react";
import NeedLogin from "@/components/NeedLogin";
import { EditStock } from "@/components/StockForm";

// 재고 수정 화면. 올리기와 같은 입력칸을 쓴다.
export default function EditStockPage({ params }) {
  return (
    <main className="page">
      <h1>재고 수정</h1>
      <Suspense>
        <NeedLogin>{params.then(({ id }) => <EditStock key={id} id={id} />)}</NeedLogin>
      </Suspense>
    </main>
  );
}
