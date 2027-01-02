"use client";

import Link from "next/link";
import { useState } from "react";
import ItemPicture from "@/components/ItemPicture";
import ReviewForm from "@/components/ReviewForm";
import { useSession } from "@/components/Session";
import { EditDelete, EmptyBox, mainButtonClass } from "@/components/ui";
import { request, useData } from "@/lib/client";
import { boughtText, shortDate } from "@/lib/format";

// 시리즈 상세의 구매 후기: 목록, 쓰기, 수정, 삭제
// onSaved: 후기를 저장하면 산 구성품이 보유로 바뀌므로, 바깥 화면이 다시 읽을 수 있게 알린다.
export default function SeriesReviews({ series, onSaved }) {
  const { user, ready, notify } = useSession();
  const { data, error, reload } = useData(`/api/reviews?series=${series.id}`);
  const [open, setOpen] = useState(null); // null: 닫힘, "new": 새로 쓰기, 번호: 그 후기 수정

  function saved(message) {
    notify(message);
    setOpen(null);
    reload();
    onSaved();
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
    <section>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2>구매 후기 {data?.reviews.length}</h2>
        {user && open !== "new" && (
          <button onClick={() => setOpen("new")} className={mainButtonClass}>
            후기 쓰기
          </button>
        )}
        {ready && !user && (
          <Link href={`/login?next=/series/${series.id}`} className={mainButtonClass}>
            로그인하고 후기 쓰기
          </Link>
        )}
      </div>

      {user && open === "new" && <ReviewForm series={series} onSaved={saved} onClose={() => setOpen(null)} />}
      {!data && <p className="mt-3 text-sub">{error ?? "불러오는 중이에요."}</p>}
      {data?.reviews.length === 0 && open !== "new" && <EmptyBox className="mt-3">아직 후기가 없어요. 첫 후기를 남겨 보세요.</EmptyBox>}

      <ul className="mt-3 space-y-4">
        {data?.reviews.map((review) => (
          <li key={review.id}>
            {open === review.id ? (
              <ReviewForm series={series} old={review} onSaved={saved} onClose={() => setOpen(null)} />
            ) : (
              <ReviewCard review={review} series={series} onEdit={() => setOpen(review.id)} onDelete={() => remove(review)} />
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

function ReviewCard({ review, series, onEdit, onDelete }) {
  const place = review.shop_name && [review.region, review.shop_name].filter(Boolean).join(" ");
  const names = review.items.map((item) => item.name);
  const details = [boughtText(review), place].filter(Boolean).join(" · ");
  const writtenOn = new Date(review.created_at).toLocaleDateString("sv-SE", { timeZone: "Asia/Seoul" });
  return (
    <article className="overflow-hidden rounded-2xl bg-white sm:flex">
      <div className="flex min-h-40 flex-wrap items-center justify-center gap-3 bg-photo sm:w-55 sm:shrink-0">
        {review.photo_url ? (
          // 잠깐만 열리는 주소라서 next/image를 쓰지 않는다. 누르면 잘리지 않은 사진이 열린다.
          <a href={review.photo_url} target="_blank" rel="noreferrer" aria-label="후기 사진 크게 보기" className="size-full">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={review.photo_url} alt={`${names.join(", ")} 사진`} className="h-60 w-full object-cover sm:h-full sm:max-h-80" />
          </a>
        ) : (
          review.items
            .slice(0, 2)
            .map((item) => {
              const index = series.items.findIndex((i) => i.id === item.id);
              return (
                <ItemPicture
                  key={item.id}
                  name={item.name}
                  index={index}
                  goodsType={series.goods_type}
                  photoPath={series.items[index]?.photo_path}
                  className="size-22 shrink-0"
                />
              );
            })
        )}
      </div>
      <div className="min-w-0 flex-1 p-5">
        <p className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-sub">
          {review.collection_id ? (
            <Link href={`/collection/${review.collection_id}`} className="font-semibold text-ink underline underline-offset-4">
              {review.nickname}
            </Link>
          ) : (
            <b className="font-semibold text-ink">{review.nickname}</b>
          )}
          <span>{shortDate(writtenOn)}</span>
          {review.mine && (
            <span className="rounded-md border border-edge px-2 font-medium text-ink">{review.is_public ? "공개" : "나만 보기"}</span>
          )}
        </p>
        {review.body && <p className="mt-2 whitespace-pre-line wrap-anywhere">{review.body}</p>}
        <ul aria-label="산 것" className="mt-2.5 flex flex-wrap gap-1.5">
          {names.map((name) => (
            <li key={name} className="rounded-full bg-bg px-2.5 py-0.5 text-sm">
              {name}
            </li>
          ))}
        </ul>
        {details && <p className="mt-2 text-sm text-sub">{details}</p>}
        {review.mine && <EditDelete onEdit={onEdit} onDelete={onDelete} />}
      </div>
    </article>
  );
}
