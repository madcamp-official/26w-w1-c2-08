"use client";

import { useEffect, useRef, useState } from "react";
import CrownIcon from "@/components/CrownIcon";
import { useSession } from "@/components/Session";
import TeamFlag from "@/components/TeamFlag";
import { buttonClass, mainButtonClass } from "@/components/ui";
import { request } from "@/lib/client";
import { TITLES } from "@/lib/titles";

// 내가 투자한 섬이 정복됐다는 소식. 한 번 보면 다시 뜨지 않는다.
export default function ConquestDialog({ news, color, goal, onSeen }) {
  const { reloadUser, notify } = useSession();
  const dialog = useRef(null);
  const [busy, setBusy] = useState(false);
  // 이번 정복으로 횟수를 딱 채웠으면 새 칭호를 얻은 것이다.
  const title = news.won && TITLES.conquers.steps.find((step) => step.need === news.count)?.title;
  useEffect(() => {
    dialog.current.showModal();
  }, []);

  async function close(wear) {
    setBusy(true);
    try {
      if (wear) {
        await request("/api/profile", "PUT", { title });
        reloadUser();
        notify(`이제 ${title} 칭호가 보여요.`);
      }
      await request("/api/game/news", "PUT", { id: news.id });
    } catch (error) {
      notify(error.message);
    }
    onSeen();
  }

  return (
    <dialog
      ref={dialog}
      aria-labelledby="conquest-title"
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) close(false);
      }}
      className="m-auto w-[min(440px,calc(100vw-32px))] rounded-2xl bg-white text-ink backdrop:bg-ink/50"
    >
      <div className="flex items-center gap-4 p-6 text-white" style={{ background: color }}>
        <TeamFlag name={news.team} color={color} className="h-20 w-16" />
        <div>
          <h2 id="conquest-title" className="font-title text-3xl font-normal">
            섬 {news.island} 정복!
          </h2>
          <p>
            {news.team} 팀이 {goal}점을 채웠어요
          </p>
        </div>
      </div>
      <div className="px-6 pt-2 pb-6">
        <dl>
          <div className="flex justify-between gap-3 py-3">
            <dt>돌려받은 포인트</dt>
            <dd className="text-lg font-semibold text-pink">+{news.refund}</dd>
          </div>
          {news.conqueror && (
            <div className="flex items-center justify-between gap-3 border-t border-mute py-3">
              <dt className="shrink-0">정복자</dt>
              <dd className="flex min-w-0 items-center gap-1.5 text-lg font-semibold">
                <CrownIcon />
                <span className="truncate">{news.conqueror}</span>
              </dd>
            </div>
          )}
          {news.won && (
            <div className="flex justify-between gap-3 border-t border-mute py-3">
              <dt>내 정복 횟수</dt>
              <dd className="text-lg font-semibold">{news.count}번</dd>
            </div>
          )}
        </dl>
        {title && (
          <div className="rounded-xl bg-[#fff3c9] p-4 text-center text-[#6b4a00]">
            <p className="text-sm">새 칭호를 얻었어요</p>
            <p className="font-title text-3xl">{title}</p>
          </div>
        )}
        <div className="mt-4 flex gap-2">
          {title && (
            <button type="button" disabled={busy} onClick={() => close(true)} className={`${buttonClass} flex-1`}>
              이 칭호 쓰기
            </button>
          )}
          <button type="button" disabled={busy} onClick={() => close(false)} className={`${mainButtonClass} flex-1`}>
            확인
          </button>
        </div>
        <p className="mt-3 text-[13px] text-sub">섬은 처음으로 돌아갔어요. 이제 누구나 다시 차지할 수 있어요.</p>
      </div>
    </dialog>
  );
}
