import { Suspense } from "react";
import NeedLogin from "@/components/NeedLogin";
import SeriesForm from "@/components/SeriesForm";

// 시리즈 등록 화면
export default function NewSeriesPage() {
  return (
    <main className="page">
      <h1>시리즈 등록</h1>
      <Suspense>
        <NeedLogin>
          <SeriesForm />
        </NeedLogin>
      </Suspense>
    </main>
  );
}
