"use client";

import { useRef, useState } from "react";
import { useSession } from "@/components/Session";
import { request } from "@/lib/client";

// 시리즈 상세의 구성품: 완성률, 보유 버튼, 위시 하트
export default function SeriesItems({ items }) {
  const { user, reloadUser, notify } = useSession();

  // 방금 눌러서 아직 서버에 저장되지 않은 표시. 예: { 14: { owned: true, wished: false } }
  const [changed, setChanged] = useState({});
  const [saving, setSaving] = useState(0); // 저장 중인 개수
  const queue = useRef(Promise.resolve());

  // 서버의 내용을 새로 받았고 저장도 모두 끝났으면, 이제 서버의 내용을 보여준다.
  // 저장에 실패한 표시는 이때 원래대로 돌아온다.
  const [seenUser, setSeenUser] = useState(user);
  if (user !== seenUser) {
    setSeenUser(user);
    if (saving === 0) setChanged({});
  }

  // 서버에 저장된 표시. 보유와 위시는 따로라서 둘 다 true일 수 있다.
  const savedMark = (id) => ({
    owned: Boolean(user?.owned_item_ids.includes(id)),
    wished: Boolean(user?.wish_item_ids.includes(id)),
  });

  // 방금 누른 것이 있으면 그것을 먼저 보여준다. 그래서 저장을 기다리지 않고 바로 색이 바뀐다.
  const markOf = (item) => changed[item.id] ?? savedMark(item.id);
  const isOwned = (item) => markOf(item).owned;
  const isWished = (item) => markOf(item).wished;

  // filter는 조건이 true인 것만 남긴다. 그래서 길이가 곧 보유한 개수다.
  const ownedCount = items.filter(isOwned).length;
  const totalCount = items.length;

  // 완성률을 계산한다.
  const percent = Math.round(ownedCount / totalCount * 100);

  // 표시를 저장한다. mark는 { owned, wished }이고, 둘 다 false면 표시가 지워진다.
  function changeMark(item, mark) {
    setChanged((old) => ({ ...old, [item.id]: mark })); // 화면부터 바꾼다.
    setSaving((n) => n + 1);
    // 빠르게 여러 번 눌러도 누른 순서대로 저장되도록, 앞의 저장이 끝나면 이어서 보낸다.
    queue.current = queue.current.then(async () => {
      try {
        await request(`/api/items/${item.id}/status`, "PUT", mark);
      } catch (error) {
        notify(error.message);
      }
      setSaving((n) => n - 1);
      reloadUser();
    });
  }

  // 구성품을 누르면 보유만, 하트를 누르면 위시만 바꾼다. 다른 하나는 그대로 둔다.
  const toggleOwned = (item) => changeMark(item, { owned: !isOwned(item), wished: isWished(item) });
  const toggleWish = (item) => changeMark(item, { owned: isOwned(item), wished: !isWished(item) });

  return (
    <section className="mt-8 rounded-2xl bg-white p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-lg font-bold">구성품</h2>
        {user && (
          <p>
            {ownedCount} / {totalCount}종 · <strong>{percent}%</strong>
          </p>
        )}
      </div>

      {user ? (
        <>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#e9edf5]">
            <div className="h-full bg-[#c8234a] transition-[width]" style={{ width: `${percent}%` }} />
          </div>
          <p className="mt-3 text-sm text-[#535B73]">가진 것을 누르면 보유로 표시돼요. 갖고 싶은 것은 하트를 누르세요.</p>
        </>
      ) : (
        <p className="mt-2 text-sm text-[#535B73]">로그인하면 가진 것을 표시하고 완성률을 볼 수 있어요.</p>
      )}

      <ul className="mt-3 flex flex-wrap gap-2">
        {items.map((item) => (
          <li
            key={item.id}
            className={`flex min-h-11 items-center overflow-hidden rounded-xl ${isOwned(item) ? "bg-[#1b2036] text-white" : "bg-[#e9edf5]"}`}
          >
            {user ? (
              <button type="button" aria-pressed={isOwned(item)} onClick={() => toggleOwned(item)} className="min-h-11 cursor-pointer pl-4">
                {item.name}
              </button>
            ) : (
              <span className="px-4">{item.name}</span>
            )}
            {user && (
              <button
                type="button"
                aria-pressed={isWished(item)}
                aria-label={`${item.name} 위시`}
                onClick={() => toggleWish(item)}
                className={`min-h-11 w-10 cursor-pointer text-xl ${isOwned(item) ? "text-[#ff9db0]" : "text-[#c8234a]"}`}
              >
                {isWished(item) ? "♥" : "♡"}
              </button>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
