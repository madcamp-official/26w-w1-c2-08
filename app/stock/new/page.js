import { Suspense } from "react";
import NeedLogin from "@/components/NeedLogin";
import { NewStock } from "@/components/StockForm";

// 재고 올리기 화면. 주소 끝에 ?series=번호 가 있으면 그 시리즈를 미리 골라 둔다.
export default function NewStockPage() {
  return (
    <main className="page">
      <h1>재고 올리기</h1>
      <Suspense>
        <NeedLogin>
          <NewStock />
        </NeedLogin>
      </Suspense>
    </main>
  );
}
