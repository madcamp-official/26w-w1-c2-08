"use client";

import { useEffect, useRef, useState } from "react";
import { useSession } from "@/components/Session";
import { ClearableInput, Field, mainButtonClass } from "@/components/ui";
import { request } from "@/lib/client";

// 가입할 때 DB(schema.sql의 handle_new_user)가 넣는 임시 닉네임
const NO_NAME = "이름 없음";

// 처음 로그인한 사람에게 닉네임을 묻는 창. 카카오나 구글의 이름은 본명일 수 있어서 가져오지 않는다.
export default function NicknameDialog() {
  const { user } = useSession();
  return user?.nickname === NO_NAME ? <Ask /> : null;
}

function Ask() {
  const { reloadUser, notify } = useSession();
  const dialog = useRef(null);
  const [nickname, setNickname] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);

  async function save(e) {
    e.preventDefault();
    const name = nickname.trim();
    if (!name || name === NO_NAME) return setError("닉네임을 적어 주세요.");
    setBusy(true);
    setError("");
    try {
      await request("/api/profile", "PUT", { nickname: name });
      notify("가입했어요.");
      reloadUser();
    } catch (error) {
      setError(error.message);
      setBusy(false);
    }
  }

  return (
    <dialog
      ref={dialog}
      aria-labelledby="nickname-dialog-title"
      onKeyDown={(e) => e.key === "Escape" && e.preventDefault()} // 닉네임을 정해야 닫힌다.
      onCancel={(e) => e.preventDefault()}
      className="m-auto w-[min(380px,calc(100vw-32px))] rounded-2xl bg-white p-6 text-ink backdrop:bg-ink/50"
    >
      <form onSubmit={save} noValidate>
        <h2 id="nickname-dialog-title" className="mb-4">
          반가워요!
        </h2>
        <Field label="닉네임" hint="다른 사람에게 보이는 이름이에요.">
          <ClearableInput label="닉네임" name="nickname" maxLength={20} autoComplete="off" value={nickname} onChange={setNickname} />
        </Field>
        {error && (
          <p role="alert" className="mt-2 text-sm font-medium text-danger">
            {error}
          </p>
        )}
        <button disabled={busy} className={`${mainButtonClass} mt-4 w-full`}>
          시작하기
        </button>
      </form>
    </dialog>
  );
}
