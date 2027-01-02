"use client";

import { useEffect, useRef, useState } from "react";
import Avatar from "@/components/Avatar";
import { useSession } from "@/components/Session";
import { buttonClass } from "@/components/ui";
import { request } from "@/lib/client";
import { discardPhoto, uploadPhoto } from "@/lib/photo";

// 머리글의 내 프로필 사진과 닉네임. 누르면 프로필 사진을 바꾸는 창이 열린다.
export default function ProfileButton() {
  const { user } = useSession();
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        aria-label={`${user.nickname} 님, 프로필 사진 바꾸기`}
        onClick={() => setOpen(true)}
        className="-mx-1.5 flex min-h-11 cursor-pointer items-center gap-2 rounded-lg px-1.5 text-sm hover:bg-bg active:scale-95"
      >
        <Avatar path={user.photo_path} className="size-8" />
        {/* 휴대폰에서는 자리가 좁아서 사진만 보여준다. */}
        <span className="hidden max-w-40 truncate sm:inline">{user.nickname}</span>
      </button>
      {open && <ProfileDialog onClose={() => setOpen(false)} />}
    </>
  );
}

function ProfileDialog({ onClose }) {
  const { user, reloadUser, notify } = useSession();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const dialog = useRef(null);
  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);

  // 고르면 바로 저장한다. file이 없으면 기본 그림으로 돌아간다.
  async function save(file) {
    setBusy(true);
    setError("");
    let path = null;
    try {
      if (file) path = await uploadPhoto("profile-photos", file, { square: 320 });
      await request("/api/me", "PUT", { photo_path: path });
      reloadUser();
      notify(file ? "프로필 사진을 바꿨어요." : "기본 그림으로 바꿨어요.");
      onClose();
    } catch (error) {
      if (path) discardPhoto("profile-photos", path);
      setError(error.message);
      setBusy(false);
    }
  }

  function pick(e) {
    const file = e.target.files[0];
    e.target.value = ""; // 같은 사진을 다시 골라도 알아차리게 한다.
    if (file) save(file);
  }

  return (
    <dialog
      ref={dialog}
      aria-label="프로필 사진"
      // 사진 고르기를 취소한 신호도 여기로 올라와서, 이 창에서 생긴 것만 받는다.
      onCancel={(e) => e.target === e.currentTarget && onClose()}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className="m-auto w-72 rounded-2xl bg-white text-ink backdrop:bg-[#3b4256]/75"
    >
      <div className="relative flex flex-col items-center px-5 pt-8 pb-5">
        <button type="button" aria-label="닫기" onClick={onClose} className="absolute top-1.5 right-1.5 flex size-11 cursor-pointer items-center justify-center rounded-full hover:bg-bg">
          <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
        <Avatar path={user.photo_path} className="size-28" />
        <p className="mt-2.5 max-w-full truncate font-semibold">{user.nickname}</p>
        <span className={`${buttonClass} relative mt-4 w-full focus-within:outline-2 focus-within:outline-offset-2`}>
          {busy ? "저장하는 중" : user.photo_path ? "사진 바꾸기" : "사진 고르기"}
          <input type="file" accept="image/*" aria-label="프로필 사진 고르기" disabled={busy} onChange={pick} className="absolute inset-0 size-full cursor-pointer opacity-0" />
        </span>
        {user.photo_path && (
          <button type="button" disabled={busy} onClick={() => save(null)} className="mt-1.5 min-h-11 w-full cursor-pointer text-sm font-medium text-sub hover:text-ink">
            기본 그림으로
          </button>
        )}
        {error && (
          <p role="alert" className="mt-2 text-sm text-danger">
            {error}
          </p>
        )}
      </div>
    </dialog>
  );
}
