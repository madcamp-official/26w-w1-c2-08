"use client";

import { useSession } from "@/components/Session";
import SeriesPhoto from "@/components/SeriesPhoto";
import SeriesReviews from "@/components/SeriesReviews";
import SeriesStock from "@/components/SeriesStock";
import { useData } from "@/lib/client";

// 시리즈 상세. 보유 표시, 완성률, 하트는 아직 없다. 구성품 목록 자리에 넣으면 된다.
// 매장 재고와 구매 후기는 각각 따로 움직이는 부품이라, 이 파일을 바꿔도 그대로 쓸 수 있다.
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

      <section className="mt-8 rounded-2xl bg-white p-5">
        <h2 className="text-lg font-bold">구성품</h2>
        <ul className="mt-3 flex flex-wrap gap-2">
          {series.items.map((item) => {
            const owned = user?.owned_item_ids.includes(item.id);
            return (
              <li key={item.id} className={`rounded-lg px-3 py-1 ${owned ? "bg-[#1b2036] text-white" : "bg-[#e9edf5]"}`}>
                {item.name}
                {owned && " ✓ 보유"}
              </li>
            );
          })}
        </ul>
      </section>

      <SeriesStock seriesId={series.id} />
      <SeriesReviews series={series} onSaved={reloadUser} />
    </>
  );
}
