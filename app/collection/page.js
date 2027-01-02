import { Suspense } from "react";
import Collection from "@/components/Collection";
import NeedLogin from "@/components/NeedLogin";

// 내 수집함 화면. 본인만 볼 수 있다.
export default function CollectionPage() {
  return (
    <main className="mx-auto w-full max-w-5xl px-5 py-10">
      <h1 className="text-3xl font-bold">내 수집함</h1>
      <p className="mt-2 text-[#535B73]">완성률과 위시는 나만 볼 수 있어요.</p>
      <Suspense>
        <NeedLogin>
          <Collection />
        </NeedLogin>
      </Suspense>
    </main>
  );
}
