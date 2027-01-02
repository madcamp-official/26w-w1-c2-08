"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import PhotoViewer from "@/components/PhotoViewer";
import { useSession } from "@/components/Session";
import StockPhoto, { amountColor, seenColor } from "@/components/StockPhoto";
import { cardLinkClass, EditDelete, linkCardClass, PinIcon, Tag } from "@/components/ui";
import { request } from "@/lib/client";
import { distanceText } from "@/lib/distance.mjs";
import { isOld, seenText, stockText } from "@/lib/format";

// 내가 올린 재고의 수정, 삭제 버튼. 다른 사람의 재고에는 나오지 않는다.
function StockActions({ stock, onDeleted }) {
  const router = useRouter();
  const { notify } = useSession();
  if (!stock.mine) return null;

  async function remove() {
    try {
      await request(`/api/stock/${stock.id}`, "DELETE");
      notify("재고를 지웠어요.");
      onDeleted();
    } catch (error) {
      notify(error.message);
    }
  }
  return <EditDelete onEdit={() => router.push(`/stock/${stock.id}/edit`)} onDelete={remove} />;
}

// 매장 재고 화면의 카드. 카드를 누르면 시리즈 상세로 가고, 태그를 누르면 목록을 거른다.
// onMap: 핀을 누르면 지도에서 그 매장을 보여주는 함수. 지도를 꺼 두었으면 주지 않는다.
export default function StockCard({ stock, onWork, onGoodsType, onMap, onDeleted }) {
  const { series } = stock;

  return (
    <li className={`flex flex-col overflow-hidden rounded-2xl bg-white ${linkCardClass}`}>
      <StockPhoto stock={stock} url={stock.photo_url} alt={`${stock.shop_name} 진열대 사진`} small />
      <div className="flex flex-1 flex-col px-3 pt-2.5 pb-3 text-sm">
        <div className="flex flex-wrap gap-1">
          <Tag onClick={onWork}>
            {series.works.name}
          </Tag>
          <Tag round onClick={onGoodsType}>{series.goods_type}</Tag>
        </div>
        <h2 className="mt-1.5 text-base leading-[22px] wrap-anywhere">
          <Link href={`/series/${stock.series_id}`} className={cardLinkClass}>
            {series.name}
          </Link>
        </h2>
        <p className="wrap-anywhere">
          {stock.shop_name}, {stock.region}
        </p>
        {stock.spot && (onMap || stock.distance !== null) && (
          <button
            type="button"
            disabled={!onMap}
            aria-label={`${stock.shop_name} 지도에서 보기`}
            title={onMap && "지도에서 보기"}
            onClick={onMap}
            className="relative z-10 -ml-1 flex min-h-7 w-fit items-center gap-0.5 rounded-md px-1 text-[13px] font-semibold enabled:cursor-pointer enabled:hover:bg-bg enabled:active:scale-95"
          >
            <PinIcon />
            {stock.distance !== null && distanceText(stock.distance)}
          </button>
        )}
        <p className={`text-[13px] font-semibold ${seenColor(stock)}`}>{seenText(stock)}</p>
        <div className="mt-auto -mr-2.5 ml-auto">
          <StockActions stock={stock} onDeleted={onDeleted} />
        </div>
      </div>
    </li>
  );
}

// 시리즈 상세의 재고 한 칸. 왼쪽에 사진, 그 옆에 매장과 남은 수량이 나온다. 사진을 누르면 크게 보인다.
// mapLink가 참이면 핀을 눌러 매장 재고의 지도로 간다.
export function StockRow({ stock, mapLink, onDeleted }) {
  return (
    <li className="relative flex gap-2 rounded-2xl bg-white p-1.25">
      {stock.photo_url ? (
        <PhotoViewer
          url={stock.photo_url}
          alt={`${stock.shop_name} 진열대 사진`}
          className="size-18 self-start rounded-xl"
          imageClassName={`size-full object-cover ${isOld(stock) ? "opacity-50 grayscale" : ""}`}
          iconClassName="right-1 bottom-1 size-6"
        />
      ) : (
        <span className="flex size-18 shrink-0 items-center justify-center rounded-xl bg-mute text-xs text-sub">사진 없음</span>
      )}
      <div className="min-w-0 flex-1 text-sm">
        <h3 className={`text-base font-semibold wrap-anywhere ${stock.mine ? "pr-24" : ""}`}>
          {stock.shop_name} <span className="text-sm font-normal text-sub">{stock.region}</span>
        </h3>
        <div className="my-1 flex flex-wrap items-center gap-1">
          <p className={`rounded-md px-2 font-semibold text-white ${amountColor(stock)}`}>{stockText(stock)}</p>
          {stock.spot && mapLink && (
            <Link
              href={`/stock?map=${stock.spot.id}`}
              aria-label={`${stock.shop_name} 지도에서 보기`}
              title="지도에서 보기"
              className="-my-1 inline-flex min-h-7 items-center gap-0.5 rounded-md px-1 font-semibold hover:bg-bg active:scale-95"
            >
              <PinIcon />
              {stock.distance !== null && distanceText(stock.distance)}
            </Link>
          )}
          {stock.spot && !mapLink && stock.distance !== null && <span className="px-1 font-semibold">{distanceText(stock.distance)}</span>}
        </div>
        <p className={seenColor(stock)}>{seenText(stock)}</p>
      </div>
      <div className="absolute -top-1.25 right-0">
        <StockActions stock={stock} onDeleted={onDeleted} />
      </div>
    </li>
  );
}
