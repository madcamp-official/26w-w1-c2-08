"use client";

import { useRef, useState } from "react";
import ItemPicture from "@/components/ItemPicture";
import { FullPhoto } from "@/components/PhotoViewer";
import { useSession } from "@/components/Session";
import { photoBoxClass, pressableBoxClass } from "@/components/ui";
import { request } from "@/lib/client";
import { seriesPhotoUrl } from "@/lib/photo";

// 시리즈 상세의 구성품: 완성률, 보유 버튼, 위시 하트
export default function SeriesItems({ items, goodsType }) {
  const { user, reloadUser, notify } = useSession();

  // 방금 눌러서 아직 서버에 저장되지 않은 표시. 예: { 14: { owned: true, wished: false } }
  const [changed, setChanged] = useState({});
  const [viewing, setViewing] = useState(null); // 크게 보고 있는 구성품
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
    <section aria-label="구성품">
      {user ? (
        <div className="rounded-2xl bg-ink p-6 text-white">
          <p className="flex items-center justify-between gap-2">
            <span className="font-semibold">내 완성률</span>
            <span className="text-sm text-[#c3cae0]">나만 볼 수 있어요</span>
          </p>
          <div className="mt-2 flex items-end justify-between gap-2">
            <strong className="font-title text-[64px] leading-[72px] font-normal">{percent}%</strong>
            <p className="pb-1 text-right">
              {ownedCount}종 보유
              <span className="block text-[15px] text-[#ff9db0]">
                {totalCount - ownedCount}종 남음, 위시 {items.filter(isWished).length}종
              </span>
            </p>
          </div>
          {/* 구성품 하나가 막대 한 칸이다. */}
          <div aria-hidden="true" className={`mt-3 flex ${totalCount > 16 ? "gap-px" : "gap-1"}`}>
            {items.map((item, i) => (
              <span key={item.id} className={`h-3 flex-1 rounded-[3px] ${i < ownedCount ? "bg-[#ff6b88]" : "bg-[#434b68]"}`} />
            ))}
          </div>
        </div>
      ) : (
        <p className="rounded-2xl bg-white p-5">로그인하면 가진 것을 표시하고 완성률을 볼 수 있어요.</p>
      )}
      {user && <p className="mt-5 text-[15px] text-sub">가진 굿즈를 누르고, 갖고 싶은 굿즈에는 하트를 눌러요.</p>}

      {/* 사진이 칸의 위쪽과 양옆을 꽉 채우고, 이름은 아래에 나온다. 등록한 사진이 없으면 캐릭터를 그린다.
          가진 것은 색 있는 사진과 흰 이름 칸, 아직 없는 것은 회색 사진과 회색 이름 칸으로 나온다. */}
      <ul className="mt-4 grid grid-cols-4 gap-2.5">
        {items.map((item, i) => {
          const on = !user || isOwned(item);
          const tileClass = `flex h-full w-full flex-col overflow-hidden rounded-xl text-sm font-medium ${on ? "bg-white" : "bg-mute text-sub"}`;
          const content = (
            <>
              <ItemPicture name={item.name} index={i} goodsType={goodsType} photoPath={item.photo_path} faded={!on} className={`aspect-square w-full shrink-0 rounded-none! ${item.photo_path ? "" : `p-2 ${on ? "bg-photo" : ""}`}`} />
              <span className="flex w-full flex-1 items-center justify-center px-1 py-1.5 text-center leading-5 wrap-anywhere">{item.name}</span>
            </>
          );
          return (
            <li key={item.id} className={`relative rounded-xl ${photoBoxClass} ${user ? pressableBoxClass : ""}`}>
              {user ? (
                <button type="button" aria-pressed={isOwned(item)} onClick={() => toggleOwned(item)} className={`${tileClass} cursor-pointer`}>
                  {content}
                </button>
              ) : (
                <div className={tileClass}>{content}</div>
              )}
              {user && (
                <button
                  type="button"
                  aria-pressed={isWished(item)}
                  aria-label={`${item.name} 위시`}
                  onClick={() => toggleWish(item)}
                  className="absolute top-0 right-0 flex size-9 cursor-pointer items-center justify-center text-pink"
                >
                  {/* 어두운 사진 위에서도 하트가 잘 보이게 흰 동그라미를 깐다. */}
                  <span className="flex size-6.5 items-center justify-center rounded-full bg-white/90">
                    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4.5" fill={isWished(item) ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round">
                      <path d="M12 20S4 15 4 9.2A4.2 4.2 0 0 1 12 7a4.2 4.2 0 0 1 8 2.2C20 15 12 20 12 20z" />
                    </svg>
                  </span>
                </button>
              )}
              {/* 올린 사진이 있으면 사진 오른쪽 아래의 버튼으로 크게 본다. 바깥 상자는 사진과 같은 크기이고, 버튼만 눌린다. */}
              {item.photo_path && (
                <div className="pointer-events-none absolute inset-x-0 top-0 flex aspect-square items-end justify-end">
                  <button
                    type="button"
                    aria-label={`${item.name} 사진 크게 보기`}
                    onClick={() => setViewing(item)}
                    className="pointer-events-auto flex size-9 cursor-pointer items-center justify-center text-ink"
                  >
                    <span className="flex size-6 items-center justify-center rounded-full bg-white/90">
                      <svg viewBox="0 0 24 24" aria-hidden="true" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M3 10V3h7M3 3l7.5 7.5M21 14v7h-7M21 21l-7.5-7.5" />
                      </svg>
                    </span>
                  </button>
                </div>
              )}
            </li>
          );
        })}
      </ul>
      {viewing && <FullPhoto url={seriesPhotoUrl(viewing.photo_path)} alt={`${viewing.name} 사진`} onClose={() => setViewing(null)} />}
    </section>
  );
}
