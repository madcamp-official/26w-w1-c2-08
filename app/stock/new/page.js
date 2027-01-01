import { Suspense } from "react";
import NeedLogin from "@/components/NeedLogin";
import { NewStock } from "@/components/StockForm";

// 재고 올리기 화면. 주소 끝에 ?series=번호 가 있으면 그 시리즈를 미리 골라 둔다.
export default function NewStockPage() {
  return (
    <main className="mx-auto w-full max-w-2xl px-5 py-10">
      <h1 className="text-3xl font-bold">재고 올리기</h1>
      <Suspense>
        <NeedLogin>
          <NewStock />
        </NeedLogin>
      </Suspense>
    </main>
  );
}
