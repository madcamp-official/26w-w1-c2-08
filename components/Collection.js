"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import ItemPicture from "@/components/ItemPicture";
import ReviewForm from "@/components/ReviewForm";
import { useSession } from "@/components/Session";
import ShareSetting from "@/components/ShareSetting";
import { cardLinkClass, EditDelete, linkCardClass } from "@/components/ui";
import { request, useData } from "@/lib/client";
import { collecting, wishes } from "@/lib/collection.mjs";
import { boughtText, seenText, stockText } from "@/lib/format";

// 키보드로 카드를 고를 때 테두리를 보여준다. 이 화면의 카드 제목은 h3이다.
const cardClass = `${linkCardClass} rounded-2xl bg-white has-[h3_a:focus-visible]:ring-2 has-[h3_a:focus-visible]:ring-[#1b2036]`;

// 내 수집함: 모으는 시리즈, 위시, 내가 쓴 후기, 내가 올린 재고
export default function Collection() {
  const { user, reloadUser } = useSession();
  const { data, error } = useData("/api/series");
  if (!data) return <p className="mt-8">{error ?? "불러오는 중이에요."}</p>;

  // 무엇을 보여줄지는 lib/collection.mjs에서 고른다.
  const mySeries = collecting(data.series, user.owned_item_ids);
  const myWishes = wishes(data.series, user.wish_item_ids);

  return (
    <>
      <ShareSetting />
      <Section title="모으는 시리즈" count={mySeries.length} empty="아직 없어요. 시리즈 상세에서 가진 구성품을 눌러 보세요.">
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {mySeries.map((series) => (
            <SeriesCard key={series.id} series={series} ownedIds={user.owned_item_ids} />
          ))}
        </ul>
      </Section>

      <Section title="위시" count={myWishes.length} empty="아직 없어요. 갖고 싶은 구성품의 하트를 눌러 보세요.">
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {myWishes.map(({ item, series }) => (
            <WishCard key={item.id} item={item} series={series} owned={user.owned_item_ids.includes(item.id)} onRemoved={reloadUser} />
          ))}
        </ul>
      </Section>

      <MyReviews seriesList={data.series} onSaved={reloadUser} />
      <MyStock />
    </>
  );
}

// 제목과 개수, 비었을 때의 안내가 있는 한 칸. count가 undefined면 아직 불러오는 중이다.
function Section({ title, count, empty, error, children }) {
  return (
    <section className="mt-10">
      <h2 className="mb-4 text-xl font-bold">
        {title} {count}
      </h2>
      {count === undefined && <p>{error ?? "불러오는 중이에요."}</p>}
      {count === 0 && <p className="text-[#535B73]">{empty}</p>}
      {count > 0 && children}
    </section>
  );
}

function SeriesCard({ series, ownedIds }) {
  const left = series.items.filter((item) => !ownedIds.includes(item.id)).map((item) => item.name);
  return (
    <li className={`${cardClass} p-5`}>
      <p className="text-sm text-[#535B73]">{series.works.name}</p>
      <h3 className="mt-1 text-lg font-bold">
        <Link href={`/series/${series.id}`} className={cardLinkClass}>
          {series.name}
        </Link>
      </h3>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#e9edf5]">
        <div className="h-full bg-[#c8234a]" style={{ width: `${series.percent}%` }} />
      </div>
      <p className="mt-2 text-sm">
        {series.owned} / {series.total}종 · <b>{series.percent}%</b>
      </p>
      <p className="mt-2 line-clamp-2 text-sm text-[#535B73]">{left.length > 0 ? `남은 것: ${left.join(", ")}` : "다 모았어요!"}</p>
    </li>
  );
}

function WishCard({ item, series, owned, onRemoved }) {
  const { notify } = useSession();
  const [busy, setBusy] = useState(false);

  async function remove() {
    setBusy(true);
    try {
      await request(`/api/items/${item.id}/status`, "PUT", { owned, wished: false }); // 하트만 끄고 보유 표시는 그대로 둔다.
      notify(`${item.name}의 하트를 껐어요.`);
      onRemoved();
    } catch (error) {
      notify(error.message);
      setBusy(false);
    }
  }

  return (
    <li className={`${cardClass} flex flex-col items-center p-4 text-center`}>
      <button
        type="button"
        aria-label={`${item.name} 위시 빼기`}
        disabled={busy}
        onClick={remove}
        className="absolute top-1 right-1 z-10 size-11 cursor-pointer text-xl text-[#c8234a] disabled:opacity-40"
      >
        ♥
      </button>
      <ItemPicture name={item.name} index={item.sort_order} goodsType={series.goods_type} photoPath={item.photo_path} />
      <h3 className="mt-2 font-bold wrap-anywhere">
        <Link href={`/series/${series.id}`} className={cardLinkClass}>
          {item.name}
        </Link>
      </h3>
      <p className="text-sm text-[#535B73]">{series.name}</p>
      {owned && <p className="mt-1 text-sm font-bold">가지고 있어요</p>}
    </li>
  );
}

function MyReviews({ seriesList, onSaved }) {
  const { notify } = useSession();
  const { data, error, reload } = useData("/api/reviews?mine=1");
  const [editing, setEditing] = useState(null); // 고치는 중인 후기의 번호

  function saved(message) {
    notify(message);
    setEditing(null);
    reload();
    onSaved(); // 후기에서 고른 구성품이 보유로 바뀌었을 수 있다.
  }

  async function remove(review) {
    try {
      await request(`/api/reviews/${review.id}`, "DELETE");
      notify("후기를 지웠어요. 보유 표시는 그대로 남아요.");
      reload();
    } catch (error) {
      notify(error.message);
    }
  }

  return (
    <Section title="내가 쓴 후기" count={data?.reviews.length} error={error} empty="아직 없어요. 시리즈 상세에서 후기를 써 보세요.">
      <ul className="space-y-4">
        {data?.reviews.map((review) => {
          const series = seriesList.find((s) => s.id === review.series_id);
          if (editing === review.id && series) {
            return (
              <li key={review.id}>
                <ReviewForm series={series} old={review} onSaved={saved} onClose={() => setEditing(null)} />
              </li>
            );
          }
          const details = [`산 것: ${review.items.map((item) => item.name).join(", ")}`, boughtText(review), review.shop_name].filter(Boolean);
          return (
            <li key={review.id} className="rounded-2xl bg-white p-5">
              <p className="text-sm text-[#535B73]">{review.is_public ? "공개" : "나만 보기"}</p>
              <SeriesLink id={review.series_id} series={review.series} />
              {review.photo_url && (
                // eslint-disable-next-line @next/next/no-img-element -- 잠깐만 열리는 주소라서 next/image를 쓰지 않는다.
                <img src={review.photo_url} alt="내 굿즈 사진" className="mt-3 max-h-60 rounded-xl" />
              )}
              {review.body && <p className="mt-3 whitespace-pre-line wrap-anywhere">{review.body}</p>}
              <p className="mt-3 text-sm text-[#535B73]">{details.join(" · ")}</p>
              <EditDelete onEdit={() => setEditing(review.id)} onDelete={() => remove(review)} />
            </li>
          );
        })}
      </ul>
    </Section>
  );
}

function MyStock() {
  const router = useRouter();
  const { notify } = useSession();
  const { data, error, reload } = useData("/api/stock?mine=1");

  async function remove(stock) {
    try {
      await request(`/api/stock/${stock.id}`, "DELETE");
      notify("재고를 지웠어요.");
      reload();
    } catch (error) {
      notify(error.message);
    }
  }

  return (
    <Section title="내가 올린 재고" count={data?.stock.length} error={error} empty="아직 없어요. 매장에서 본 재고를 올려 보세요.">
      <ul className="grid gap-4 sm:grid-cols-2">
        {data?.stock.map((stock) => (
          <li key={stock.id} className="rounded-2xl bg-white p-5">
            <SeriesLink id={stock.series_id} series={stock.series} />
            <p className="mt-2 wrap-anywhere">
              <b>{stockText(stock)}</b> · {stock.region} {stock.shop_name}
            </p>
            <p className="text-sm text-[#535B73]">{seenText(stock)}</p>
            <EditDelete onEdit={() => router.push(`/stock/${stock.id}/edit`)} onDelete={() => remove(stock)} />
          </li>
        ))}
      </ul>
    </Section>
  );
}

function SeriesLink({ id, series }) {
  return (
    <h3 className="font-bold">
      <Link href={`/series/${id}`} className="underline underline-offset-4">
        {series.works.name} {series.name}
      </Link>
    </h3>
  );
}
