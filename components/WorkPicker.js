"use client";

import { useRef, useState } from "react";
import { useSession } from "@/components/Session";
import { Choices, ClearableInput } from "@/components/ui";
import { request, useData } from "@/lib/client";
import { normalize } from "@/lib/format";

// 태그 추가 버튼. 글자 없이 태그에 작은 +가 붙은 아이콘만 나온다. label은 마우스를 대거나 화면을 소리로 들을 때 나오는 이름이다.
export function AddTagButton({ label, open, onClick }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-expanded={open}
      onClick={onClick}
      className={`flex size-11 cursor-pointer items-center justify-center rounded-full border-[1.5px] text-pink transition hover:border-pink hover:bg-[#ffe3e9] active:scale-90 ${
        open ? "border-pink bg-[#ffe3e9]" : "border-edge bg-white"
      }`}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true" className="size-7" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 6.5H8.8a2 2 0 0 0-1.5.7L2.8 12.5l4.5 5.3a2 2 0 0 0 1.5.7h8.7a2 2 0 0 0 2-2v-2.6" />
        <path d="M18.5 3v6.6M15.2 6.3h6.6" />
        <circle cx="9" cy="12.5" r="1.4" fill="currentColor" stroke="none" />
      </svg>
    </button>
  );
}

// 도감에 있는 작품을 눌러 내 작품에 넣고, 넣은 작품(검은색)을 다시 눌러 뺀다.
// 보유, 위시, 시리즈 등록 때문에 이미 내 작품인 것은 여기서 뺄 수 없어서 나오지 않는다.
// onRemoved: 뺀 작품의 이름을 알린다. 그 작품으로 거르고 있었으면 바깥 화면이 푼다.
export default function WorkPicker({ onRemoved }) {
  const { user, reloadUser, notify } = useSession();
  const { data, error } = useData("/api/works");
  const [text, setText] = useState("");
  // 누르자마자 색이 바뀌도록, 누른 결과를 먼저 적어 둔다. 예: { 3: true }
  const [changed, setChanged] = useState({});
  const saving = useRef(new Set()); // 저장 중인 작품. 그동안은 다시 눌러도 무시한다.

  const isAdded = (id) => changed[id] ?? user.favorite_work_ids.includes(id);
  const isMine = (id) => user.works.some((work) => work.id === id);
  const works = (data?.works ?? []).filter(({ id }) => !isMine(id) || user.favorite_work_ids.includes(id) || id in changed);
  const found = works.filter((work) => normalize(work.name).includes(normalize(text)));

  async function toggle(id) {
    if (saving.current.has(id)) return;
    saving.current.add(id);
    const add = !isAdded(id);
    setChanged((old) => ({ ...old, [id]: add }));
    try {
      await request(`/api/favorites/${id}`, add ? "PUT" : "DELETE");
      if (!add) onRemoved(works.find((work) => work.id === id).name);
      reloadUser();
    } catch (error) {
      setChanged((old) => ({ ...old, [id]: !add }));
      notify(error.message);
    }
    saving.current.delete(id);
  }

  return (
    <div role="group" aria-label="작품 추가" className="space-y-3 rounded-xl bg-bg p-3">
      <ClearableInput label="추가할 작품 검색" placeholder="작품 검색" value={text} onChange={setText} className="max-w-80" />
      <div className="max-h-60 overflow-y-auto">
        {!data && <p className="text-[15px] text-sub">{error ?? "불러오는 중이에요."}</p>}
        {data && found.length === 0 && <p className="text-[15px] text-sub">추가할 작품이 없어요.</p>}
        <Choices round options={found.map((work) => [work.id, work.name])} selected={isAdded} onPick={toggle} />
      </div>
    </div>
  );
}
