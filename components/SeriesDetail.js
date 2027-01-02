"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "@/components/Session";
import SeriesItems from "@/components/SeriesItems";
import SeriesPhoto from "@/components/SeriesPhoto";
import SeriesReviews from "@/components/SeriesReviews";
import SeriesStock from "@/components/SeriesStock";
import { buttonClass } from "@/components/ui";
import { request, useData } from "@/lib/client";

// 시리즈 상세. 구성품(완성률, 보유, 위시), 매장 재고, 구매 후기는 각각 따로 움직이는 부품이다.
export default function SeriesDetail({ id }) {
  const router = useRouter();
  const { user, reloadUser, notify } = useSession();
  const { data, error, reload } = useData("/api/series");
  if (!data) return <p>{error ?? "불러오는 중이에요."}</p>;
  const series = data.series.find((s) => String(s.id) === id);
  if (!series) return <p>없는 시리즈예요.</p>;

  const mine = Boolean(user?.series_ids.includes(series.id));

  async function remove() {
    if (!confirm("이 시리즈를 지울까요? 내가 남긴 보유 표시, 후기, 재고도 함께 지워지고 되돌릴 수 없어요.")) return;
    try {
      await request(`/api/series/${series.id}`, "DELETE");
      notify("시리즈를 지웠어요.");
      reloadUser();
      router.push("/");
    } catch (error) {
      notify(error.message);
    }
  }

  return (
    <>
      <p className="font-title text-2xl text-sub">{series.works.name}</p>
      <h1>{series.name}</h1>
      <p className="mt-1.5 text-sub">
        {series.works.types.join(", ")} · {series.goods_type} · 전 {series.items.length}종
        {series.price !== null && ` · ${series.price.toLocaleString("ko-KR")}${series.currency}`}
        {mine && " · 내가 등록한 시리즈예요"}
      </p>
      {mine && (
        <div className="mt-4 flex gap-2">
          <Link href={`/series/${series.id}/edit`} className={buttonClass}>
            수정
          </Link>
          <button type="button" onClick={remove} className={`${buttonClass} text-danger`}>
            삭제
          </button>
        </div>
      )}

      {/* PC에서는 왼쪽에 내 완성률과 구성품, 오른쪽에 재고와 후기가 나온다. 휴대폰에서는 위아래로 이어진다. */}
      <div className="mt-7 grid items-start gap-8 lg:grid-cols-[340px_minmax(0,1fr)]">
        <div className="space-y-6">
          <SeriesItems items={series.items} goodsType={series.goods_type} />
          <SeriesPhoto series={series} canEdit={mine} onSaved={reload} />
        </div>
        <div className="min-w-0 space-y-8">
          <SeriesStock seriesId={series.id} />
          <SeriesReviews series={series} onSaved={reloadUser} />
        </div>
      </div>
    </>
  );
}
