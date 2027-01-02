"use client";

import { useState } from "react";
import NaverMap, { mapEnabled } from "@/components/NaverMap";
import { buttonClass, Choices, PinIcon } from "@/components/ui";
import { distance } from "@/lib/distance.mjs";
import { normalize, shopKey } from "@/lib/format";
import { REGION_SPOTS, useLocation } from "@/lib/location";

// 고른 지역에서 전에 누가 올린 매장들. 누르면 이름이 채워져서, 같은 매장이 다른 이름으로 쌓이지 않는다.
export function ShopChoices({ shops, region, text, onPick }) {
  const found = shops
    .filter((shop) => shop.region === region && normalize(shop.name).includes(normalize(text)) && shopKey(region, shop.name) !== shopKey(region, text))
    .slice(0, 6);
  if (found.length === 0) return null;
  return <Choices small label="올라온 매장" options={found.map((shop) => [shop.name, shop.name])} selected={() => false} onPick={onPick} />;
}

// 매장 위치 찍기. 꼭 찍지 않아도 된다. 지도는 버튼을 눌렀을 때만 연다.
// shop: 적은 이름의 매장이 전에 올라온 적이 있으면 그 매장 / spot: 지금 찍은 위치
export default function ShopSpot({ region, shop, spot, onPick }) {
  const { here, locate } = useLocation();
  const [open, setOpen] = useState(false);
  if (!mapEnabled) return null;

  const saved = shop && shop.lat !== null ? shop : null;
  const regionSpot = REGION_SPOTS[region] ?? REGION_SPOTS.홍대;
  // 내가 그 지역 가까이에 있으면 내 위치를, 아니면 지역 한가운데를 보여준다.
  const center = saved ?? (here && distance(here, regionSpot) < 20000 ? here : regionSpot);

  function openMap() {
    setOpen(true);
    if (!here) locate({ quiet: true });
  }

  return (
    <div>
      {saved && !open && (
        <p className="flex items-center gap-1.5 text-sm text-ok">
          <PinIcon />
          위치가 저장된 매장이에요.
          {saved.mine && (
            <button type="button" onClick={openMap} className="cursor-pointer px-1.5 py-1 font-medium text-ink underline">
              옮기기
            </button>
          )}
        </p>
      )}
      {!saved && !open && (
        <button type="button" onClick={openMap} className={`${buttonClass} gap-1.5`}>
          <PinIcon />
          {spot ? "찍은 위치 보기" : "매장 위치 찍기"}
        </button>
      )}
      {open && (
        <>
          <NaverMap center={center} pin={spot ?? saved} onPin={onPick} className="h-72" />
          <p className="mt-1.5 text-sm text-sub">지도에서 매장 자리를 눌러 주세요. 한 번 찍어 두면 다음 사람은 안 찍어도 돼요. 내 위치는 저장하지 않아요.</p>
        </>
      )}
    </div>
  );
}
