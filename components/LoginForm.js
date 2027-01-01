"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useRef, useState } from "react";
import { useSession } from "@/components/Session";
import { Choices, Field, inputClass, mainButtonClass } from "@/components/ui";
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

const iconButtonClass = "flex w-11 cursor-pointer items-center justify-center text-[#535B73]";

// 잘못 적은 칸이 있으면 안내를, 없으면 빈 글자를 돌려준다.
function findMistake(mode, { nickname, email, password }) {
  if (mode === "join" && !nickname.trim()) return "닉네임을 적어 주세요.";
  if (!/^\S+@\S+\.\S+$/.test(email)) return "이메일 주소를 다시 확인해 주세요.";
  if (password.length < 8) return "비밀번호는 8자 이상이어야 해요.";
  return "";
}

// 적은 내용을 한 번에 지우는 x 버튼이 있는 입력칸. children은 x 왼쪽에 놓을 버튼이다.
function ClearableInput({ label, value, onChange, children, ...inputProps }) {
  const input = useRef(null);
  function clear() {
    onChange("");
    input.current.focus();
  }
  return (
    <span className="relative block">
      {/* Edge가 따로 넣는 지우기, 보기 버튼은 숨긴다. */}
      <input
        {...inputProps}
        ref={input}
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`${inputClass} ${children ? "pr-22" : "pr-11"} [&::-ms-clear]:hidden [&::-ms-reveal]:hidden`}
      />
      <span className="absolute inset-y-0 right-0 flex">
        {children}
        <button
          type="button"
          aria-label={`${label} 지우기`}
          onClick={clear}
          className={`${iconButtonClass} ${value ? "" : "invisible"}`}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </span>
    </span>
  );
}

export default function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { notify } = useSession();
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const nickname = new FormData(form).get("nickname") ?? "";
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

      form.reset();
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
    <form onSubmit={submit} noValidate className="mt-8 space-y-5 rounded-2xl bg-white p-5">
      <Choices
        options={[
          ["login", "로그인"],
          ["join", "회원가입"],
        ]}
        selected={(value) => value === mode}
        onPick={changeMode}
      />
      {mode === "join" && (
        <Field label="닉네임" hint="다른 사람에게 보이는 이름이에요.">
          <input name="nickname" maxLength={20} autoComplete="nickname" className={inputClass} />
        </Field>
      )}
      <Field label="이메일">
        <ClearableInput label="이메일" name="email" type="email" autoComplete="email" value={email} onChange={setEmail} />
      </Field>
      <Field label="비밀번호" hint="8자 이상">
        <ClearableInput
          label="비밀번호"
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
        <p role="alert" className="font-bold">
          {message}
        </p>
      )}
      <button disabled={busy} className={`${mainButtonClass} w-full`}>
        {mode === "join" ? "가입하기" : "로그인하기"}
      </button>
    </form>
  );
}
