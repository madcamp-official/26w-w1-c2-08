"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import ItemPicture from "@/components/ItemPicture";
import SeriesFilter, { NO_FILTER } from "@/components/SeriesFilter";
import { useSession } from "@/components/Session";
import { buttonClass, cardLinkClass, EmptyBox, linkCardClass, Tag } from "@/components/ui";
import { useData } from "@/lib/client";
import { isOld, isSoldOut } from "@/lib/format";
import { seriesPhotoUrl } from "@/lib/photo";
import { findSeries } from "@/lib/search.mjs";

export default function Home() {
  const { user } = useSession();
  // null은 "아직 안 받음", 빈 배열은 "받았는데 없음"이다. 둘을 구분해야 안내 글이 맞게 나온다.
  const [series, setSeries] = useState(null);
  const [failed, setFailed] = useState(false);
  // 이틀 안에 확인했고 품절이 아닌 매장이 몇 곳인지 센다.
  const { data: stockData } = useData("/api/stock");
  const shopCount = (id) => stockData?.stock.filter((k) => k.series_id === id && !isOld(k) && !isSoldOut(k)).length ?? 0;

  const [filter, setFilter] = useState(NO_FILTER);
  const change = (values) => setFilter({ ...filter, ...values });
  // 이미 고른 태그를 다시 누르면 풀린다.
  const toggle = (key, value) => change({ [key]: filter[key] === value ? "" : value });
  // 모은 상태는 로그인했을 때만 고를 수 있어서, 로그아웃하면 무시한다.
  const shown = findSeries(series ?? [], user ? filter : { ...filter, status: "" }, user?.owned_item_ids ?? []);

  useEffect(() => {
    fetch("/api/series")
      .then((res) => {
        // fetch는 500 응답이 와도 실패로 보지 않아서 직접 확인해야 한다.
        if (!res.ok) throw new Error(`응답 코드 ${res.status}`);
        return res.json();
      })
      .then((data) => setSeries(data.series))
      .catch(() => setFailed(true));
  }, []);

  return (
    <main className="page">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1>도감</h1>
          <p className="mt-1.5 text-sub">모으는 시리즈를 고르세요. 없으면 직접 등록할 수 있어요.</p>
        </div>
        <Link href="/series/new" className={buttonClass}>
          시리즈 등록
        </Link>
      </div>

      {failed && <p className="mt-7">시리즈를 불러오지 못했어요. 잠시 뒤 새로고침해 주세요.</p>}
      {!failed && series === null && <p className="mt-7 text-sub">불러오는 중이에요.</p>}
      {series?.length === 0 && <EmptyBox className="mt-7">아직 등록된 시리즈가 없어요.</EmptyBox>}
      {series?.length > 0 && (
        <>
          <SeriesFilter filter={filter} onChange={change} seriesList={series} user={user} />
          <p aria-live="polite" className="mt-7 text-[15px] text-sub">
            {shown.length > 0 ? `시리즈 ${shown.length}개` : "조건에 맞는 시리즈가 없어요."}
          </p>
          {shown.length === 0 && (
            <button type="button" onClick={() => setFilter(NO_FILTER)} className={`${buttonClass} mt-4`}>
              조건 모두 지우기
            </button>
          )}
        </>
      )}

      <ul className="cards mt-5">
        {shown.map((s) => (
          <SeriesCard
            key={s.id}
            series={s}
            shopCount={shopCount(s.id)}
            onWork={() => toggle("work", s.works.name)}
            onGoodsType={() => toggle("goodsType", s.goods_type)}
          />
        ))}
      </ul>
    </main>
  );
}

// 시리즈 카드. 도감 사진이 없으면 구성품 세 개를 그려서 보여준다.
function SeriesCard({ series: s, shopCount, onWork, onGoodsType }) {
  const { user } = useSession();
  const owned = s.items.filter((item) => user?.owned_item_ids.includes(item.id)).length;
  const percent = Math.round((owned / s.items.length) * 100);

  return (
    <li className={`flex flex-col overflow-hidden rounded-2xl bg-white ${linkCardClass}`}>
      <div className="flex h-32 shrink-0 items-center justify-center gap-2 bg-photo">
        {s.photo_path ? (
          // eslint-disable-next-line @next/next/no-img-element -- 올릴 때 이미 줄인 사진이다.
          <img src={seriesPhotoUrl(s.photo_path)} alt="" loading="lazy" className="size-full object-cover" />
        ) : (
          s.items
            .slice(0, 3)
            .map((item, i) => (
              <ItemPicture key={item.id} name={item.name} index={i} goodsType={s.goods_type} photoPath={item.photo_path} className="size-14 shrink-0" />
            ))
        )}
      </div>
      <div className="flex flex-1 flex-col px-3 pt-2.5 pb-3 text-[13px]">
        <div className="flex flex-wrap gap-1">
          <Tag onClick={onWork}>{s.works.name}</Tag>
          <Tag round onClick={onGoodsType}>{s.goods_type}</Tag>
        </div>
        <h2 className="mt-1.5 text-base leading-[22px] wrap-anywhere">
          <Link href={`/series/${s.id}`} className={cardLinkClass}>
            {s.name}
          </Link>
        </h2>
        <p className="text-sub">
          {s.works.types.join(", ")} · 전 {s.items.length}종{s.price !== null && ` · ${s.price.toLocaleString("ko-KR")}${s.currency}`}
        </p>
        <p className="mb-2 line-clamp-1 text-sub">{s.items.map((i) => i.name).join(", ")}</p>
        {user && (
          <div className="mt-auto h-2 shrink-0 overflow-hidden rounded-[3px] bg-track">
            <div className="h-full bg-pink" style={{ width: `${percent}%` }} />
          </div>
        )}
        <p className="mt-1.5 flex flex-wrap justify-between gap-x-2">
          {user && <span className="font-semibold">{owned > 0 ? `${percent}% 완성` : "아직 시작 전"}</span>}
          <span className="text-sub">{shopCount > 0 ? `매장 ${shopCount}곳에 있음` : "최근 재고 정보 없음"}</span>
        </p>
      </div>
    </li>
  );
}
