"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import ReviewForm from "@/components/ReviewForm";
import { ReviewPhoto } from "@/components/ReviewPhoto";
import { ReviewAuthor } from "@/components/SeriesReviews";
import { useSession } from "@/components/Session";
import { BackLink, buttonClass, EditDelete, Tag } from "@/components/ui";
import { request, useData } from "@/lib/client";
import { boughtText } from "@/lib/format";

// 구매 후기 상세. 구매 후기의 카드를 누르면 나온다. 내 후기면 여기서 고치고 지운다.
export default function ReviewDetail({ id }) {
  const router = useRouter();
  const { reloadUser, notify } = useSession();
  const { data, error, reload } = useData(`/api/reviews/${id}`);
  const { data: seriesData } = useData("/api/series"); // 고칠 때 구성품을 고르는 데 쓴다.
  const [editing, setEditing] = useState(false);
  const review = data?.review;
  const series = seriesData?.series.find((s) => s.id === review?.series_id);

  function saved(message) {
    notify(message);
    setEditing(false);
    reload();
    reloadUser(); // 산 구성품이 보유로 바뀐다.
  }

  async function remove() {
    try {
      await request(`/api/reviews/${id}`, "DELETE");
      notify("후기를 지웠어요. 보유 표시는 그대로 남아요.");
      router.push("/reviews");
    } catch (error) {
      notify(error.message);
    }
  }

  return (
    <>
      <BackLink href="/reviews">구매 후기로</BackLink>
      {!review && <p className="mt-4">{error ?? "불러오는 중이에요."}</p>}
      {review && editing && series && <ReviewForm series={series} old={review} onSaved={saved} onClose={() => setEditing(false)} />}
      {review && !(editing && series) && (
        <article className="mt-3 overflow-hidden rounded-2xl bg-white lg:grid lg:grid-cols-2">
          <ReviewPhoto review={review} className="h-72 sm:h-96 lg:h-full lg:min-h-115" pictureClassName="h-36 sm:h-44" />
          <div className="flex min-w-0 flex-col p-5 sm:p-7">
            <div className="flex flex-wrap gap-1.5">
              <Tag>{review.series.works.name}</Tag>
              <Tag round>{review.series.goods_type}</Tag>
            </div>
            <h1 className="mt-2 text-3xl wrap-anywhere">{review.series.name}</h1>
            <ul aria-label="산 것" className="mt-3 flex flex-wrap gap-1.5">
              {review.items.map((item) => (
                <li key={item.id} className="rounded-full bg-bg px-2.5 py-0.5 text-sm">
                  {item.name}
                </li>
              ))}
            </ul>
            {review.body && <p className="mt-4 whitespace-pre-line wrap-anywhere">{review.body}</p>}
            <p className="mt-4 text-sm text-sub">{[boughtText(review), placeText(review)].filter(Boolean).join(" · ")}</p>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
              <Link href={`/series/${review.series_id}`} className={buttonClass}>
                도감에서 시리즈 보기
              </Link>
              {review.mine && <EditDelete onEdit={() => setEditing(true)} onDelete={remove} />}
            </div>
            <div className="mt-auto pt-5">
              <ReviewAuthor review={review} avatarClassName="size-10" className="border-t border-track pt-4 text-[15px]" />
            </div>
          </div>
        </article>
      )}
    </>
  );
}

const placeText = (review) => review.shop_name && [review.region, review.shop_name].filter(Boolean).join(" ");
