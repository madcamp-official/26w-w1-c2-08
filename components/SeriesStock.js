"use client";

import Link from "next/link";
import { useState } from "react";
import { mapEnabled } from "@/components/NaverMap";
import { StockRow } from "@/components/StockCard";
import { buttonClass, EmptyBox, PinIcon } from "@/components/ui";
import { useData } from "@/lib/client";
import { nearestFirst, withDistance } from "@/lib/distance.mjs";
import { isOld, isSoldOut } from "@/lib/format";
import { useLocation } from "@/lib/location";

// 시리즈 상세의 매장 재고 목록
export default function SeriesStock({ seriesId }) {
  const { data, error, reload } = useData(`/api/stock?series=${seriesId}`);
  const { here, locate } = useLocation();
  const [near, setNear] = useState(false); // 가까운 순으로 보는지
  const all = withDistance(data?.stock ?? [], here);
  const shown = near ? nearestFirst(all, (stock) => isSoldOut(stock) || isOld(stock)) : all;
  return (
    <section>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <h2>매장 재고</h2>
          {all.length > 0 && (
            <button
              type="button"
              aria-pressed={near}
              onClick={async () => setNear(!near && Boolean(here ?? (await locate())))}
              className={`flex min-h-9 cursor-pointer items-center gap-1 rounded-full border px-3 text-sm transition hover:border-ink active:scale-95 sm:min-h-8 ${
                near ? "border-ink bg-ink text-white" : "border-edge bg-white"
              }`}
            >
              <PinIcon />
              가까운 순
            </button>
          )}
        </div>
        <Link href={`/stock/new?series=${seriesId}`} className={buttonClass}>
          재고 올리기
        </Link>
      </div>
      {!data && <p className="mt-3 text-sub">{error ?? "불러오는 중이에요."}</p>}
      {data?.stock.length === 0 && <EmptyBox className="mt-3">아직 올라온 재고가 없어요.</EmptyBox>}
      {shown.length > 0 && (
        <ul className="mt-3 grid gap-1.25 sm:grid-cols-2">
          {shown.map((stock) => (
            <StockRow key={stock.id} stock={stock} mapLink={mapEnabled} onDeleted={reload} />
          ))}
        </ul>
      )}
    </section>
  );
}
