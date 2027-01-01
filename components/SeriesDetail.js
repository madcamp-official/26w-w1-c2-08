"use client";

import { useSession } from "@/components/Session";
import SeriesItems from "@/components/SeriesItems";
import SeriesPhoto from "@/components/SeriesPhoto";
import SeriesReviews from "@/components/SeriesReviews";
import SeriesStock from "@/components/SeriesStock";
import { useData } from "@/lib/client";

// 시리즈 상세. 구성품(완성률, 보유, 위시), 매장 재고, 구매 후기는 각각 따로 움직이는 부품이다.
export default function SeriesDetail({ id }) {
  const { user, reloadUser } = useSession();
  const { data, error, reload } = useData("/api/series");
  if (!data) return <p>{error ?? "불러오는 중이에요."}</p>;
  const series = data.series.find((s) => String(s.id) === id);
  if (!series) return <p>없는 시리즈예요.</p>;

  return (
    <>
      <p className="text-[#535B73]">
        {series.works.name} · {series.works.types.join(", ")}
      </p>
      <h1 className="mt-1 text-3xl font-bold">{series.name}</h1>
      <p className="mt-2">
        {series.goods_type} · 전 {series.items.length}종
        {series.price !== null && ` · ${series.price.toLocaleString("ko-KR")}${series.currency}`}
      </p>
      <SeriesPhoto series={series} canEdit={Boolean(user?.series_ids.includes(series.id))} onSaved={reload} />

      <SeriesItems items={series.items} />

      <SeriesStock seriesId={series.id} />
      <SeriesReviews series={series} onSaved={reloadUser} />
    </>
  );
}
