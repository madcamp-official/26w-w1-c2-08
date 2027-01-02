"use client";

import Link from "next/link";
import { useState } from "react";
import { useSession } from "@/components/Session";
import { buttonClass } from "@/components/ui";
import { request } from "@/lib/client";

// 내 수집함의 공개 설정
export default function ShareSetting() {
  const { user, reloadUser, notify } = useSession();
  const [busy, setBusy] = useState(false);
  const isPublic = user.collection_public;
  const path = `/collection/${user.id}`;

  async function toggle() {
    setBusy(true);
    try {
      await request("/api/me", "PUT", { collection_public: !isPublic });
      notify(isPublic ? "수집함을 비공개로 바꿨어요." : "수집함을 공개했어요.");
      reloadUser();
    } catch (error) {
      notify(error.message);
    } finally {
      setBusy(false);
    }
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(location.origin + path);
      notify("주소를 복사했어요.");
    } catch {
      notify("복사하지 못했어요. 미리보기를 열어 주소창의 주소를 복사해 주세요.");
    }
  }

  return (
    <section aria-label="공개 설정" className="mt-7 rounded-2xl bg-white p-5">
      <label className="flex min-h-11 w-fit cursor-pointer items-center gap-3 font-semibold">
        <input type="checkbox" checked={isPublic} disabled={busy} onChange={toggle} className="size-5 accent-ink" />
        수집함 공개하기
      </label>
      <p className="text-sm text-sub">
        {isPublic
          ? "누구나 내 이름과 공개한 구매 후기를 모아 볼 수 있어요. 완성률, 위시, 나만 보기 후기는 보이지 않아요."
          : "지금은 나만 볼 수 있어요. 공개하면 공개한 구매 후기만 다른 사람에게 보여요."}
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Link href={path} className={buttonClass}>
          미리보기
        </Link>
        {isPublic && (
          <button type="button" onClick={copy} className={buttonClass}>
            주소 복사
          </button>
        )}
      </div>
    </section>
  );
}
