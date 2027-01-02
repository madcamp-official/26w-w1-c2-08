"use client";

import { useEffect, useRef, useState } from "react";
import { useSession } from "@/components/Session";
import { buttonClass, ClearableInput, mainButtonClass } from "@/components/ui";
import { request } from "@/lib/client";

// 섬 대장이 이름을 짓는 팝업. 새로 대장이 되면 땅따먹기에 들어올 때 저절로 뜬다.
export default function NameDialog({ island, onClose, onNamed }) {
  const { user, notify } = useSession();
  const dialog = useRef(null);
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  // showModal로 열어야 뒤 화면이 눌리지 않고, Esc로 닫을 수 있다.
  useEffect(() => {
    dialog.current.showModal();
  }, []);

  async function save(e) {
    e.preventDefault();
    setBusy(true);
    try {
      await request("/api/game/names", "POST", { island: island.id, name });
      notify(`섬 ${island.id}의 이름을 지었어요.`);
      onNamed();
    } catch (error) {
      setError(error.message);
      setBusy(false);
    }
  }

  return (
    <dialog
      ref={dialog}
      aria-labelledby="name-dialog-title"
      onClose={onClose}
      className="m-auto w-[min(420px,calc(100vw-32px))] rounded-2xl bg-white p-6 text-ink backdrop:bg-ink/50"
    >
      <h2 id="name-dialog-title" className="font-title text-3xl font-normal">
        {user?.nickname} 님은 대장입니다!
      </h2>
      <p className="mt-1.5 mb-4 text-sub">
        섬 {island.id}에 우리 팀에서 가장 많이 투자했어요. 섬 이름을 지어 주세요.
      </p>
      <form onSubmit={save}>
        <ClearableInput label="섬 이름" maxLength={10} placeholder="예: 달빛 항구" value={name} onChange={setName} />
        <p className="mt-1.5 text-[13px] text-sub">10자까지 쓸 수 있어요. 한 번 지으면 대장이나 섬의 주인이 바뀔 때까지 바꿀 수 없어요.</p>
        {error && (
          <p role="alert" className="mt-2 text-sm font-medium text-danger">
            {error}
          </p>
        )}
        <div className="mt-4 flex gap-2">
          <button type="button" onClick={() => dialog.current.close()} className={buttonClass}>
            나중에
          </button>
          <button disabled={busy || !name.trim()} className={`${mainButtonClass} flex-1`}>
            이 이름으로 짓기
          </button>
        </div>
      </form>
    </dialog>
  );
}
