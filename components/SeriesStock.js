"use client";

import Link from "next/link";
import { StockRow } from "@/components/StockCard";
import { buttonClass, EmptyBox } from "@/components/ui";
import { useData } from "@/lib/client";

// 시리즈 상세의 매장 재고 목록
export default function SeriesStock({ seriesId }) {
  const { data, error, reload } = useData(`/api/stock?series=${seriesId}`);
  return (
    <section>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2>매장 재고</h2>
        <Link href={`/stock/new?series=${seriesId}`} className={buttonClass}>
          재고 올리기
        </Link>
      </div>
      {!data && <p className="mt-3 text-sub">{error ?? "불러오는 중이에요."}</p>}
      {data?.stock.length === 0 && <EmptyBox className="mt-3">아직 올라온 재고가 없어요.</EmptyBox>}
      {data?.stock.length > 0 && (
        <ul className="mt-3 overflow-hidden rounded-2xl bg-white">
          {data.stock.map((stock) => (
            <StockRow key={stock.id} stock={stock} onDeleted={reload} />
          ))}
        </ul>
      )}
    </section>
  );
}
