import { Suspense } from "react";
import LoginForm from "@/components/LoginForm";

export default function LoginPage() {
  return (
    <main className="mx-auto w-full max-w-md px-5 py-10">
      <h1 className="text-3xl font-bold">최애도감</h1>
      <p className="mt-2 text-[#535B73]">로그인하면 어느 기기에서든 내 기록을 이어서 볼 수 있어요.</p>
      <Suspense>
        <LoginForm />
      </Suspense>
    </main>
  );
}
