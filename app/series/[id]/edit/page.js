import { Suspense } from "react";
import NeedLogin from "@/components/NeedLogin";
import SeriesEdit from "@/components/SeriesEdit";

// 시리즈 수정 화면
export default function EditSeriesPage({ params }) {
  return (
    <main className="page">
      <h1>시리즈 수정</h1>
      <Suspense>
        <NeedLogin>{params.then(({ id }) => <SeriesEdit key={id} id={id} />)}</NeedLogin>
      </Suspense>
    </main>
  );
}
