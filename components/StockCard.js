"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import PhotoViewer from "@/components/PhotoViewer";
import { useSession } from "@/components/Session";
import StockPhoto, { amountColor, seenColor } from "@/components/StockPhoto";
import { cardLinkClass, EditDelete, linkCardClass, Tag } from "@/components/ui";
import { request } from "@/lib/client";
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

// 시리즈 상세의 재고 한 줄. 왼쪽에 사진, 그 옆에 매장과 남은 수량이 나온다. 사진을 누르면 크게 보인다.
export function StockRow({ stock, onDeleted }) {
  return (
    <li className="flex gap-4 border-b border-mute p-4 last:border-0 sm:gap-5 sm:p-5">
      {stock.photo_url ? (
        <PhotoViewer
          url={stock.photo_url}
          alt={`${stock.shop_name} 진열대 사진`}
          className="size-26 self-start rounded-xl sm:size-30"
          imageClassName={`size-full object-cover ${isOld(stock) ? "opacity-50 grayscale" : ""}`}
          iconClassName="right-1.5 bottom-1.5 size-7"
        />
      ) : (
        <span className="flex size-26 shrink-0 items-center justify-center rounded-xl bg-mute text-sm text-sub sm:size-30">사진 없음</span>
      )}
      <div className="flex min-w-0 flex-1 flex-col justify-center gap-x-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <p className="text-sm text-sub">{stock.region}</p>
          <h3 className="text-[19px] leading-[27px] font-semibold wrap-anywhere">{stock.shop_name}</h3>
          <p className={`mt-1.5 w-fit rounded-lg px-2.5 py-0.5 font-title text-[22px] leading-7 text-white ${amountColor(stock)}`}>
            {stockText(stock)}
          </p>
          <p className={`mt-1.5 text-sm ${seenColor(stock)}`}>{seenText(stock)}</p>
        </div>
        <StockActions stock={stock} onDeleted={onDeleted} />
      </div>
    </li>
  );
}
