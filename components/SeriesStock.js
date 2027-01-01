"use client";

import Link from "next/link";
import StockCard from "@/components/StockCard";
import { buttonClass } from "@/components/ui";
import { useData } from "@/lib/client";

// 시리즈 상세의 매장 재고 목록
export default function SeriesStock({ seriesId }) {
  const { data, error, reload } = useData(`/api/stock?series=${seriesId}`);
  return (
    <section className="mt-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-bold">매장 재고</h2>
        <Link href={`/stock/new?series=${seriesId}`} className={buttonClass}>
          재고 올리기
        </Link>
      </div>
      {!data && <p className="mt-4">{error ?? "불러오는 중이에요."}</p>}
      {data?.stock.length === 0 && <p className="mt-4">아직 올라온 재고가 없어요.</p>}
      <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {data?.stock.map((stock) => (
          <StockCard key={stock.id} stock={stock} onDeleted={reload} />
        ))}
      </ul>
    </section>
  );
}
