import { Suspense } from "react";
import NeedLogin from "@/components/NeedLogin";
import { EditStock } from "@/components/StockForm";

// 재고 수정 화면. 올리기와 같은 입력칸을 쓴다.
export default function EditStockPage({ params }) {
  return (
    <main className="mx-auto w-full max-w-2xl px-5 py-10">
      <h1 className="text-3xl font-bold">재고 수정</h1>
      <Suspense>
        <NeedLogin>{params.then(({ id }) => <EditStock key={id} id={id} />)}</NeedLogin>
      </Suspense>
    </main>
  );
}
