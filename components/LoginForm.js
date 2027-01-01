"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useSession } from "@/components/Session";
import { buttonClass, Choices, ClearableInput, Field, iconButtonClass, mainButtonClass } from "@/components/ui";
import { getBrowserSupabase } from "@/lib/supabase-browser";

// Supabase가 보내는 오류 이름을 사용자가 이해할 안내로 바꾼다.
const ERRORS = {
  invalid_credentials: "이메일이나 비밀번호가 맞지 않아요.",
  user_already_exists: "이미 가입한 이메일이에요. 로그인해 주세요.",
  email_exists: "이미 가입한 이메일이에요. 로그인해 주세요.",
  email_not_confirmed: "메일로 받은 확인 링크를 먼저 눌러 주세요.",
  email_address_invalid: "이메일 주소를 다시 확인해 주세요.",
  weak_password: "비밀번호를 더 길고 복잡하게 적어 주세요.",
  over_email_send_rate_limit: "확인 메일을 너무 많이 보냈어요. 잠시 뒤 다시 해 주세요.",
};

// 잘못 적은 칸이 있으면 안내를, 없으면 빈 글자를 돌려준다.
function findMistake(mode, { nickname, email, password }) {
  if (mode === "join" && !nickname.trim()) return "닉네임을 적어 주세요.";
  if (!/^\S+@\S+\.\S+$/.test(email)) return "이메일 주소를 다시 확인해 주세요.";
  if (password.length < 8) return "비밀번호는 8자 이상이어야 해요.";
  return "";
}

export default function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { notify } = useSession();
  const [mode, setMode] = useState("login");
  const [nickname, setNickname] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    const mistake = findMistake(mode, { nickname, email, password });
    setMessage(mistake);
    if (mistake) return;

    setBusy(true);
    try {
      const { auth } = getBrowserSupabase();
      const { data, error } =
        mode === "join"
          ? await auth.signUp({ email, password, options: { data: { nickname }, emailRedirectTo: location.origin } })
          : await auth.signInWithPassword({ email, password });
      if (error) return setMessage(ERRORS[error.code] ?? "잠시 뒤 다시 시도해 주세요.");
      if (!data.session) return setMessage("메일로 확인 링크를 보냈어요. 링크를 누르면 가입이 끝나요.");

      setNickname("");
      setEmail("");
      setPassword("");
      setShowPassword(false);
      notify(mode === "join" ? "가입했어요." : "로그인했어요.");
      // 로그인이 필요해서 온 경우에는 하던 화면으로 돌아간다. 다른 사이트 주소는 무시한다.
      const next = new URL(searchParams.get("next") ?? "/stock", location.origin);
      router.push(next.origin === location.origin ? next.pathname + next.search : "/stock");
    } catch (error) {
      console.error(error);
      setMessage("잠시 뒤 다시 시도해 주세요.");
    } finally {
      setBusy(false);
    }
  }

  function changeMode(value) {
    setMode(value);
    setMessage("");
  }

  // 칸이 비면 눈 버튼도 사라지므로, 다음에 적는 비밀번호는 다시 가린다.
  function changePassword(value) {
    setPassword(value);
    if (!value) setShowPassword(false);
  }

  return (
    <form onSubmit={submit} noValidate className="flex min-w-0 flex-[0_1_400px] flex-col gap-[18px] rounded-2xl bg-white p-7 max-sm:basis-full">
      <Choices
        fill
        options={[
          ["login", "로그인"],
          ["join", "회원가입"],
        ]}
        selected={(value) => value === mode}
        onPick={changeMode}
      />
      {mode === "join" && (
        <Field label="닉네임" hint="다른 사람에게 보이는 이름이에요.">
          <ClearableInput label="닉네임" name="nickname" maxLength={20} autoComplete="nickname" value={nickname} onChange={setNickname} />
        </Field>
      )}
      <Field label="이메일">
        <ClearableInput label="이메일" placeholder="name@example.com" name="email" type="email" autoComplete="email" value={email} onChange={setEmail} />
      </Field>
      <Field label="비밀번호">
        <ClearableInput
          label="비밀번호"
          placeholder="8자 이상"
          name="password"
          type={showPassword ? "text" : "password"}
          autoComplete={mode === "join" ? "new-password" : "current-password"}
          value={password}
          onChange={changePassword}
        >
          <button
            type="button"
            aria-label="비밀번호 보기"
            aria-pressed={showPassword}
            onClick={() => setShowPassword(!showPassword)}
            className={`${iconButtonClass} ${password ? "" : "invisible"}`}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
              <circle cx="12" cy="12" r="3" />
              {!showPassword && <path d="M4 4l16 16" />}
            </svg>
          </button>
        </ClearableInput>
      </Field>
      {message && (
        <p role="alert" className="text-sm font-medium text-danger">
          {message}
        </p>
      )}
      <button disabled={busy} className={`${mainButtonClass} w-full`}>
        {mode === "join" ? "가입하기" : "로그인하기"}
      </button>
      <Link href="/stock" className={`${buttonClass} w-full`}>
        로그인 없이 둘러보기
      </Link>
    </form>
  );
}
