"use client";

import Link from "next/link";
import { useState } from "react";
import { ReviewerAvatar } from "@/components/Avatar";
import ItemPicture from "@/components/ItemPicture";
import PhotoViewer from "@/components/PhotoViewer";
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

      <ul className="mt-3 grid gap-1.25 sm:grid-cols-2">
        {data?.reviews.map((review) => (
          <li key={review.id} className={open === review.id ? "sm:col-span-2" : ""}>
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

// 쓴 사람의 프로필 사진과 이름, 쓴 날, 내 후기면 공개 여부. 수집함을 공개한 사람이면 이름을 눌러 수집함으로 간다.
export function ReviewAuthor({ review, className = "", avatarClassName = "size-6" }) {
  const writtenOn = new Date(review.created_at).toLocaleDateString("sv-SE", { timeZone: "Asia/Seoul" });
  return (
    <p className={`flex flex-wrap items-center gap-x-2 text-sub ${className}`}>
      <ReviewerAvatar review={review} className={avatarClassName} />
      {review.collection_id ? (
        <Link href={`/collection/${review.collection_id}`} className="relative z-10 font-semibold text-ink underline underline-offset-4">
          {review.nickname}
        </Link>
      ) : (
        <b className="font-semibold text-ink">{review.nickname}</b>
      )}
      <span>{shortDate(writtenOn)}</span>
      {review.mine && (
        <span className="rounded-md border border-edge px-1.5 text-xs leading-[18px] font-medium text-ink">
          {review.is_public ? "공개" : "나만 보기"}
        </span>
      )}
    </p>
  );
}

function ReviewCard({ review, series, onEdit, onDelete }) {
  const place = review.shop_name && [review.region, review.shop_name].filter(Boolean).join(" ");
  const names = review.items.map((item) => item.name);
  const details = [boughtText(review), place].filter(Boolean).join(" · ");
  // 후기 사진이 없으면 산 구성품 가운데 첫 번째 그림을 보여준다.
  const index = series.items.findIndex((item) => item.id === review.items[0]?.id);
  const item = series.items[index];
  return (
    <article className="relative flex h-full gap-2.5 rounded-2xl bg-white p-1.25">
      {review.photo_url ? (
        <PhotoViewer
          url={review.photo_url}
          alt={`${names.join(", ")} 후기 사진`}
          className="size-20 self-start rounded-xl"
          imageClassName="size-full object-cover object-[50%_25%]"
          iconClassName="right-1 bottom-1 size-6"
        />
      ) : (
        <div className="size-20 shrink-0 overflow-hidden rounded-xl bg-photo">
          {item && (
            <ItemPicture
              name={item.name}
              index={index}
              goodsType={series.goods_type}
              photoPath={item.photo_path}
              className={`size-full ${item.photo_path ? "" : "p-2"}`}
            />
          )}
        </div>
      )}
      <div className="min-w-0 flex-1 py-0.5 text-sm">
        <ReviewAuthor review={review} className={review.mine ? "pr-24" : ""} />
        {review.body && <p className="mt-0.5 pr-2 text-base whitespace-pre-line wrap-anywhere">{review.body}</p>}
        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
          <ul aria-label="산 것" className="flex flex-wrap gap-1">
            {names.map((name) => (
              <li key={name} className="rounded-full bg-bg px-2.5">
                {name}
              </li>
            ))}
          </ul>
          {details && <span className="text-sub">{details}</span>}
        </div>
      </div>
      {review.mine && (
        <div className="absolute -top-1.25 right-0">
          <EditDelete onEdit={onEdit} onDelete={onDelete} />
        </div>
      )}
    </article>
  );
}
