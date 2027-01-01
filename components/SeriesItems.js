"use client";

import { useSession } from "@/components/Session";
import { request } from "@/lib/client";

// 이름 오른쪽의 자리. ✓와 하트가 번갈아 쓴다. 너비가 같아야 눌러도 칸의 크기가 바뀌지 않는다.
const slotClass = "flex min-h-11 w-10 items-center justify-center";

// 시리즈 상세의 구성품: 완성률, 보유 버튼, 위시 하트
export default function SeriesItems({ items }) {
  const { user, reloadUser, notify } = useSession();

  // 이 구성품이 내 보유(위시) 목록에 있으면 true
  const isOwned = (item) => Boolean(user?.owned_item_ids.includes(item.id));
  const isWished = (item) => Boolean(user?.wish_item_ids.includes(item.id));

  // filter는 조건이 true인 것만 남긴다. 그래서 길이가 곧 보유한 개수다.
  const ownedCount = items.filter(isOwned).length;
  const totalCount = items.length;

  // 완성률을 계산한다.
  const percent = Math.round(ownedCount / totalCount * 100);

  // 표시를 저장한다. status에 "owned"나 "wish"를 주면 그렇게 표시하고, null을 주면 표시를 지운다.
  async function changeStatus(item, status) {
    try {
      if (status) await request(`/api/items/${item.id}/status`, "PUT", { status });
      else await request(`/api/items/${item.id}/status`, "DELETE");
      reloadUser(); // 내 정보를 다시 읽어야 버튼 색과 완성률이 바뀐다.
    } catch (error) {
      notify(error.message);
    }
  }

  // 구성품을 눌렀을 때: 이미 보유했으면 표시를 지우고, 아니면 보유로 표시하세요.
  function toggleOwned(item) {
    if(isOwned(item)){
      changeStatus(item, null);
    } else{
      changeStatus(item, "owned");
    }
  }

  // 하트를 눌렀을 때: 이미 위시면 표시를 지우고, 아니면 위시로 표시하세요.
  function toggleWish(item) {
    if(isWished(item)){
      changeStatus(item, null);
    } else{
      changeStatus(item, "wish");
    }
  }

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
              <button type="button" aria-pressed={isOwned(item)} onClick={() => toggleOwned(item)} className="flex min-h-11 cursor-pointer items-center pl-4">
                {item.name}
                {isOwned(item) && (
                  <span aria-hidden="true" className={slotClass}>
                    ✓
                  </span>
                )}
              </button>
            ) : (
              <span className="px-4">{item.name}</span>
            )}
            {/* 이미 가진 것은 위시할 필요가 없어서 하트를 숨긴다. */}
            {user && !isOwned(item) && (
              <button
                type="button"
                aria-pressed={isWished(item)}
                aria-label={`${item.name} 위시`}
                onClick={() => toggleWish(item)}
                className={`${slotClass} cursor-pointer text-xl text-[#c8234a]`}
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
