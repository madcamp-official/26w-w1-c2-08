import { Suspense } from "react";
import NeedLogin from "@/components/NeedLogin";
import SeriesForm from "@/components/SeriesForm";

// 시리즈 등록 화면
export default function NewSeriesPage() {
  return (
    <main className="mx-auto w-full max-w-2xl px-5 py-10">
      <h1 className="font-title text-4xl">시리즈 등록</h1>
      <p className="mt-2 text-[#535B73]">등록하면 모든 사람의 도감에 보여요.</p>
      <Suspense>
        <NeedLogin>
          <SeriesForm />
        </NeedLogin>
      </Suspense>
    </main>
  );
}
