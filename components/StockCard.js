"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "@/components/Session";
import StockPhoto, { amountColor, seenColor } from "@/components/StockPhoto";
import { cardLinkClass, EditDelete, linkCardClass, Tag } from "@/components/ui";
import { request } from "@/lib/client";
import { seenText, stockText } from "@/lib/format";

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
export default function StockCard({ stock, onWork, onGoodsType, onDeleted }) {
  const { user } = useSession();
  const { series } = stock;
  const total = series.items.length;
  const left = user ? series.items.filter((item) => !user.owned_item_ids.includes(item.id)).length : null;

  return (
    <li className={`flex flex-col overflow-hidden rounded-2xl bg-white ${linkCardClass}`}>
      <StockPhoto stock={stock} url={stock.photo_url} alt={`${stock.shop_name} 진열대 사진`} />
      <div className="px-5 pt-3 pb-4">
        <div className="flex flex-wrap gap-1.5">
          <Tag round onClick={onWork}>
            {series.works.name}
          </Tag>
          <Tag onClick={onGoodsType}>{series.goods_type}</Tag>
        </div>
        <h2 className="mt-1.5 text-[19px] leading-[27px] wrap-anywhere">
          <Link href={`/series/${stock.series_id}`} className={cardLinkClass}>
            {series.name}
          </Link>
        </h2>
        <p className="text-[15px] wrap-anywhere">
          {stock.shop_name}, {stock.region}
        </p>
        <p className={`text-sm font-semibold ${seenColor(stock)}`}>{seenText(stock)}</p>
        {left !== null && (
          <p className={`mt-1.5 text-sm font-semibold ${left > 0 ? "text-pink" : "text-sub"}`}>
            {left > 0 ? `전 ${total}종 중 ${left}종이 아직 없어요` : "다 모은 시리즈예요"}
          </p>
        )}
        <StockActions stock={stock} onDeleted={onDeleted} />
      </div>
    </li>
  );
}

// 시리즈 상세의 재고 한 줄. 사진을 누르면 크게 열린다.
export function StockRow({ stock, onDeleted }) {
  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-1.5 border-b border-mute px-5 py-3.5 last:border-0">
      <span className={`min-w-21 rounded-lg px-3 py-1 text-center text-[15px] font-semibold text-white ${amountColor(stock)}`}>
        {stockText(stock)}
      </span>
      {stock.photo_url && (
        <a href={stock.photo_url} target="_blank" rel="noreferrer" aria-label={`${stock.shop_name} 진열대 사진 크게 보기`}>
          {/* eslint-disable-next-line @next/next/no-img-element -- 올릴 때 이미 줄인 사진이다. */}
          <img src={stock.photo_url} alt="" loading="lazy" className="size-11 rounded-lg object-cover" />
        </a>
      )}
      <span className="min-w-0 flex-[1_1_140px] font-semibold wrap-anywhere">
        {stock.shop_name}, {stock.region}
      </span>
      <span className={`text-sm ${seenColor(stock)}`}>{seenText(stock)}</span>
      {stock.mine && (
        <div className="w-full">
          <StockActions stock={stock} onDeleted={onDeleted} />
        </div>
      )}
    </li>
  );
}
