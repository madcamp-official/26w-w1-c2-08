"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { buttonClass } from "@/components/ui";
import { getBrowserSupabase } from "@/lib/supabase-browser";

const FAILED = "로그인하지 못했어요. 다시 눌러 주세요.";
// 카카오에는 닉네임만 요청한다. 적지 않으면 Supabase가 이메일까지 요청해서, 비즈 앱이 아닌 우리 앱은 오류가 난다.
// 구글에는 계정을 고르는 화면을 항상 보여달라고 한다. 여럿이 쓰는 컴퓨터에서 남의 계정으로 들어가지 않게 한다.
const QUERY = { kakao: { scope: "profile_nickname" }, google: { prompt: "select_account" } };

// 카카오와 구글 로그인. 처음이면 가입도 함께 된다.
export default function LoginButtons() {
  const searchParams = useSearchParams();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(searchParams.has("failed") ? FAILED : "");

  async function login(provider) {
    setBusy(true);
    setMessage("");
    try {
      // 로그인이 끝나면 app/auth/callback으로 돌아온다. next는 그다음에 갈 화면이다.
      const redirectTo = new URL("/auth/callback", location.origin);
      redirectTo.searchParams.set("next", searchParams.get("next") ?? "/stock");
      const { error } = await getBrowserSupabase().auth.signInWithOAuth({
        provider,
        options: { redirectTo: redirectTo.href, queryParams: QUERY[provider] },
      });
      if (error) throw error;
    } catch (error) {
      console.error(error);
      setMessage(FAILED);
    }
    setBusy(false); // 뒤로 가기로 돌아왔을 때 다시 누를 수 있어야 한다.
  }

  const style = "flex min-h-13 w-full cursor-pointer items-center justify-center gap-2.5 rounded-xl px-4 font-semibold active:scale-[0.98] disabled:cursor-default disabled:opacity-60";
  return (
    <div className="flex min-w-0 flex-[0_1_400px] flex-col gap-3 rounded-2xl bg-white p-7 max-sm:basis-full">
      {/* 버튼 색과 그림은 카카오와 구글이 정한 것이라 바꾸지 않는다. */}
      <button type="button" disabled={busy} onClick={() => login("kakao")} className={`${style} bg-[#FEE500] text-black/85 hover:brightness-95`}>
        <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5 text-black" fill="currentColor">
          <path d="M12 3C6.5 3 2 6.5 2 10.8c0 2.8 1.9 5.2 4.7 6.6l-.9 3.5c-.1.4.3.7.6.5l4.2-2.8c.5 0 .9.1 1.4.1 5.5 0 10-3.5 10-7.9S17.5 3 12 3z" />
        </svg>
        카카오 로그인
      </button>
      <button type="button" disabled={busy} onClick={() => login("google")} className={`${style} border border-[#747775] bg-white text-[#1F1F1F] hover:bg-bg`}>
        <svg viewBox="0 0 48 48" aria-hidden="true" className="size-5">
          <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
          <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
          <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
          <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
        </svg>
        Google 계정으로 로그인
      </button>
      {message && (
        <p role="alert" className="text-sm font-medium text-danger">
          {message}
        </p>
      )}
      <Link href="/stock" className={`${buttonClass} mt-3 w-full`}>
        로그인 없이 둘러보기
      </Link>
    </div>
  );
}
