"use client";

import Link from "next/link";
import { useState } from "react";
import ReviewForm from "@/components/ReviewForm";
import { useSession } from "@/components/Session";
import { EditDelete, mainButtonClass } from "@/components/ui";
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
    <section className="mt-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-bold">구매 후기 {data?.reviews.length}</h2>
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
      {!data && <p className="mt-4">{error ?? "불러오는 중이에요."}</p>}
      {data?.reviews.length === 0 && open !== "new" && <p className="mt-4">아직 후기가 없어요. 첫 후기를 남겨 보세요.</p>}

      <ul className="mt-4 space-y-4">
        {data?.reviews.map((review) => (
          <li key={review.id}>
            {open === review.id ? (
              <ReviewForm series={series} old={review} onSaved={saved} onClose={() => setOpen(null)} />
            ) : (
              <ReviewCard review={review} onEdit={() => setOpen(review.id)} onDelete={() => remove(review)} />
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

function ReviewCard({ review, onEdit, onDelete }) {
  const place = review.shop_name && [review.region, review.shop_name].filter(Boolean).join(" ");
  const details = [boughtText(review), place].filter(Boolean).join(" · ");
  const writtenOn = new Date(review.created_at).toLocaleDateString("sv-SE", { timeZone: "Asia/Seoul" });
  return (
    <article className="rounded-2xl bg-white p-5">
      <p className="text-sm text-[#535B73]">
        <b className="text-[#1b2036]">{review.nickname}</b> · {shortDate(writtenOn)}
        {review.mine && ` · ${review.is_public ? "공개" : "나만 보기"}`}
      </p>
      {review.photo_url && (
        // 잠깐만 열리는 주소라서 next/image를 쓰지 않는다.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={review.photo_url} alt={`${review.items.map((item) => item.name).join(", ")} 사진`} className="mt-3 max-h-96 rounded-xl" />
      )}
      {review.body && <p className="mt-3 whitespace-pre-line wrap-anywhere">{review.body}</p>}
      <p className="mt-3 text-sm">산 것: {review.items.map((item) => item.name).join(", ")}</p>
      {details && <p className="mt-1 text-sm text-[#535B73]">{details}</p>}
      {review.mine && <EditDelete onEdit={onEdit} onDelete={onDelete} />}
    </article>
  );
}
