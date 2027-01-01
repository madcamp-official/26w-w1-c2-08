"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "@/components/Session";
import { cardLinkClass, EditDelete, linkCardClass } from "@/components/ui";
import { request } from "@/lib/client";
import { isOld, isSoldOut, seenText, stockText } from "@/lib/format";

// 재고 카드 하나. 매장 재고 화면과 시리즈 상세에서 함께 쓴다.
// onWork와 onGoodsType을 주면 시리즈 이름과 태그도 보여주고, 카드를 누르면 시리즈 상세로 간다. 이틀 이상 지난 정보는 흐리게 나온다.
export default function StockCard({ stock, onWork, onGoodsType, onDeleted }) {
  const router = useRouter();
  const { notify } = useSession();
  const { series } = stock;
  const old = isOld(stock);

  async function remove() {
    try {
      await request(`/api/stock/${stock.id}`, "DELETE");
      notify("재고를 지웠어요.");
      onDeleted();
    } catch (error) {
      notify(error.message);
    }
  }

  return (
    <li className={`flex flex-col overflow-hidden rounded-2xl bg-white ${onWork ? linkCardClass : ""} ${old ? "text-[#535B73]" : ""}`}>
      {stock.photo_url && (
        // 올릴 때 이미 줄인 사진이라 next/image로 다시 줄이지 않는다.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={stock.photo_url}
          alt={`${stock.shop_name} 진열대 사진`}
          loading="lazy"
          className={`h-44 w-full object-cover ${old ? "opacity-50 grayscale" : ""}`}
        />
      )}
      <div className="p-5">
        <p
          className={`inline-block rounded-lg px-3 py-1 text-lg font-bold ${
            old || isSoldOut(stock) ? "bg-[#e9edf5] text-[#535B73]" : "bg-[#1b2036] text-white"
          }`}
        >
          {stockText(stock)}
        </p>
        {onWork && (
          <>
            <div className="mt-2 flex flex-wrap gap-x-3">
              <Tag onClick={onWork}>{series.works.name}</Tag>
              <Tag onClick={onGoodsType}>{series.goods_type}</Tag>
            </div>
            <h2 className="text-lg font-bold">
              <Link href={`/series/${stock.series_id}`} className={cardLinkClass}>
                {series.name}
              </Link>
            </h2>
          </>
        )}
        <p className="mt-2 wrap-anywhere">
          {stock.region} · {stock.shop_name}
        </p>
        <p className="text-sm text-[#535B73]">{seenText(stock)}</p>
        {stock.mine && (
          <div className="relative z-10 w-fit">
            <EditDelete onEdit={() => router.push(`/stock/${stock.id}/edit`)} onDelete={remove} />
          </div>
        )}
      </div>
    </li>
  );
}

function Tag({ onClick, children }) {
  return (
    <button onClick={onClick} className="relative z-10 min-h-10 cursor-pointer text-sm text-[#535B73] underline underline-offset-4">
      {children}
    </button>
  );
}
