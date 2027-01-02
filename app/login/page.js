import { Suspense } from "react";
import ItemPicture from "@/components/ItemPicture";
import LoginButtons from "@/components/LoginButtons";

export default function LoginPage() {
  return (
    <main className="flex min-h-dvh flex-wrap content-center items-center justify-center gap-x-22 gap-y-10 px-4 py-12 sm:px-8">
      <div className="min-w-0 flex-[0_1_460px]">
        <h1 className="text-6xl sm:text-[84px]">최애도감</h1>
        <p className="mt-5 text-xl leading-8">아직 없는 굿즈가 지금 어느 매장에 남아 있는지 찾아보세요.</p>
        <div className="mt-5 flex gap-3">
          {["곰", "여우", "버섯", "유령"].map((name) => (
            <ItemPicture key={name} name={name} goodsType="아크릴 스탠드" className="w-16 shrink-0 sm:w-24" />
          ))}
        </div>
      </div>
      <Suspense>
        <LoginButtons />
      </Suspense>
    </main>
  );
}
