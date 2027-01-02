"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import ItemPicture from "@/components/ItemPicture";
import NaverMap, { mapEnabled } from "@/components/NaverMap";
import { ExpandIcon, FullPhoto } from "@/components/PhotoViewer";
import { useSession } from "@/components/Session";
import { StockActions } from "@/components/StockCard";
import { amountColor, seenColor } from "@/components/StockPhoto";
import { buttonClass, Tag } from "@/components/ui";
import { useData } from "@/lib/client";
import { distance, distanceText } from "@/lib/distance.mjs";
import { isOld, priceText, seenText, stockText } from "@/lib/format";
import { useLocation } from "@/lib/location";
import { seriesPhotoUrl } from "@/lib/photo";

// 재고 상세. 매장 재고의 카드를 누르면 나온다. 왼쪽에 재고, 오른쪽에 매장 위치와 그 매장의 다른 재고가 있다.
export default function StockDetail({ id }) {
  const router = useRouter();
  const { user } = useSession();
  const { data, error } = useData(`/api/stock/${id}`);
  const stock = data?.stock;
  const series = stock?.series;
  const missing = user && series ? series.items.filter((item) => !user.owned_item_ids.includes(item.id)).length : 0;

  return (
    <>
      <Link href="/stock" className="-ml-2 inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2 text-[15px] font-medium hover:bg-white active:scale-95">
        <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M15 5l-7 7l7 7" />
        </svg>
        매장 재고로
      </Link>
      {!stock && <p className="mt-4">{error ?? "불러오는 중이에요."}</p>}
      {stock && (
        <div className="mt-3 grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
          <article className="overflow-hidden rounded-2xl bg-white">
            <Photo stock={stock} />
            <div className="p-5 sm:px-7">
              <div className="flex flex-wrap gap-1.5">
                <Tag>{series.works.name}</Tag>
                <Tag round>{series.goods_type}</Tag>
              </div>
              <h1 className="mt-2 mb-4 text-3xl sm:text-4xl">{series.name}</h1>
              <dl>
                {series.price !== null && <Row name="정가">{priceText(series)}</Row>}
                <Row name="남은 수량">{stockText(stock)}</Row>
                <Row name="확인한 날" className={seenColor(stock)}>
                  {seenText(stock)}
                </Row>
                <Row name="올린 사람" className="font-normal">
                  {stock.nickname}
                </Row>
                {user && (
                  <Row name="내 컬렉션" className={missing > 0 ? "text-pink" : "text-ok"}>
                    {missing > 0 ? `전 ${series.items.length}종 중 ${missing}종이 아직 없어요` : "다 모았어요"}
                  </Row>
                )}
              </dl>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <Link href={`/series/${stock.series_id}`} className={buttonClass}>
                  도감에서 시리즈 보기
                </Link>
                <StockActions stock={stock} onDeleted={() => router.push("/stock")} />
              </div>
            </div>
          </article>
          <aside aria-label="매장 정보" className="min-w-0 space-y-4">
            <Shop stock={stock} />
            {data.others.length > 0 && <Others stocks={data.others} />}
          </aside>
        </div>
      )}
    </>
  );
}

// 진열대 사진과 남은 수량. 사진이 없으면 도감 사진을, 그것도 없으면 구성품을 보여준다.
// 사진은 잘리지 않게 통째로 보여주고, 남는 자리는 같은 사진을 흐리게 깔아 채운다.
// 오른쪽 아래의 확장 아이콘을 누르면 사진이 크게 보인다.
function Photo({ stock }) {
  const [viewing, setViewing] = useState(false);
  const { series } = stock;
  const url = stock.photo_url ?? (series.photo_path && seriesPhotoUrl(series.photo_path));
  const alt = stock.photo_url ? `${stock.shop_name} 진열대 사진` : `${series.name} 도감 사진`;
  const faded = stock.photo_url && isOld(stock) ? "opacity-50 grayscale" : "";
  const items = [...series.items].sort((a, b) => a.sort_order - b.sort_order).slice(0, 3);
  // 도감에서 가져온 사진을 매장에서 찍은 사진으로 오해하지 않게 적어 둔다.
  const fromBook = !stock.photo_url && (url || items.some((item) => item.photo_path));
  return (
    <div className="relative flex h-56 items-center justify-center gap-5 overflow-hidden bg-photo sm:h-65 sm:gap-8">
      {url ? (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element -- 올릴 때 이미 줄인 사진이다. */}
          <img src={url} alt="" className={`absolute inset-0 size-full scale-110 object-cover blur-xl ${faded || "opacity-60"}`} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={url} alt={alt} className={`absolute inset-0 size-full object-contain ${faded}`} />
          <button
            type="button"
            aria-label={`${alt} 크게 보기`}
            onClick={() => setViewing(true)}
            className="group/expand absolute right-1 bottom-1 flex size-12 cursor-zoom-in items-center justify-center"
          >
            <ExpandIcon className="size-8" />
          </button>
        </>
      ) : (
        items.map((item, i) => (
          <ItemPicture key={item.id} name={item.name} index={i} goodsType={series.goods_type} photoPath={item.photo_path} className={item.photo_path ? "h-36 w-auto max-w-[28%] sm:h-44" : "size-20 shrink-0 sm:size-24"} />
        ))
      )}
      {fromBook && <p className="absolute top-3 left-3 rounded-md bg-white/90 px-2 text-sm leading-6 font-medium">도감 사진</p>}
      <p className={`absolute bottom-4 left-4 rounded-lg px-3.5 py-1 font-title text-3xl leading-10 text-white ${amountColor(stock)}`}>{stockText(stock)}</p>
      {viewing && <FullPhoto url={url} alt={alt} onClose={() => setViewing(false)} />}
    </div>
  );
}

function Row({ name, className = "", children }) {
  return (
    <div className="flex gap-4 border-t border-track py-2.5">
      <dt className="w-20 shrink-0 text-[15px] text-sub">{name}</dt>
      <dd className={`min-w-0 font-semibold wrap-anywhere ${className}`}>{children}</dd>
    </div>
  );
}

// 매장 위치 지도, 이름, 거리. 지도는 화면을 열 때 한 번 부른다.
function Shop({ stock }) {
  const { spot } = stock;
  const { here, locate } = useLocation();
  const showMap = Boolean(spot) && mapEnabled;

  // 전에 위치를 허용한 사람에게만 거리를 바로 보여준다. 화면을 열자마자 허용할지 묻지는 않는다.
  useEffect(() => {
    if (!spot || here) return;
    navigator.permissions?.query({ name: "geolocation" }).then(
      ({ state }) => state === "granted" && locate({ quiet: true }),
      () => {}
    );
  }, [spot, here, locate]);

  return (
    <section className="overflow-hidden rounded-2xl bg-white">
      {showMap && <NaverMap center={spot} pin={spot} className="h-56 rounded-none" />}
      <div className="p-4 sm:px-5">
        <h2 className="wrap-anywhere">{stock.shop_name}</h2>
        <p className="text-[15px] text-sub">
          {stock.region}
          {spot && here && (
            <>
              , 내 위치에서 <b className="font-semibold text-ink">{distanceText(distance(here, spot))}</b>
            </>
          )}
        </p>
        {!spot && <p className="mt-2 text-sm text-sub">아직 위치를 모르는 매장이에요.</p>}
        {showMap && (
          <Link href={`/stock?map=${spot.id}`} className={`${buttonClass} mt-3 w-full`}>
            근처 매장도 보기
          </Link>
        )}
      </div>
    </section>
  );
}

function Others({ stocks }) {
  return (
    <section className="rounded-2xl bg-white px-4 pt-4 pb-1.5 sm:px-5">
      <h2 className="mb-2 text-lg leading-6">이 매장의 다른 재고</h2>
      <ul>
        {stocks.map((stock) => (
          <li key={stock.id} className="border-t border-track">
            <Link href={`/stock/${stock.id}`} className="-mx-2 flex items-center justify-between gap-3 rounded-lg px-2 py-2.5 hover:bg-bg active:bg-bg">
              <span className="min-w-0">
                <b className="block font-semibold wrap-anywhere">{stock.series.name}</b>
                <span className="block text-sm text-sub">{[stock.series.works.name, priceText(stock.series)].filter(Boolean).join(", ")}</span>
              </span>
              <span className={`shrink-0 rounded-md px-2 text-sm leading-6 font-semibold text-white ${amountColor(stock)}`}>{stockText(stock)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
