"use client";

import Link from "next/link";
import Avatar from "@/components/Avatar";
import TitleTag from "@/components/TitleTag";
import { buttonClass, EmptyBox } from "@/components/ui";
import { useData } from "@/lib/client";
import { boughtText } from "@/lib/format";
import { countSeries } from "@/lib/share.mjs";

// 다른 사람이 보는 프로필: 사진, 이름, 공개한 구매 후기. 수집함을 공개하지 않았으면 사진과 이름만 나온다.
export default function SharedCollection({ id }) {
  const { data, error } = useData(`/api/collection/${id}`);
  if (!data) {
    return (
      <>
        <h1>수집함</h1>
        <p className="mt-3 text-sub">{error ?? "불러오는 중이에요."}</p>
      </>
    );
  }
  const { nickname, reviews } = data;
  return (
    <>
      <div className="flex items-center gap-4">
        <Avatar path={data.photo_path} character={data.character} className="size-16 sm:size-20" />
        <div className="min-w-0">
          <TitleTag title={data.title} />
          <h1 className="wrap-anywhere">{nickname}님의 수집함</h1>
          {reviews && (
            <p className="mt-1.5 text-sub">
              시리즈 {countSeries(reviews)}개 · 후기 {reviews.length}개
            </p>
          )}
        </div>
      </div>
      {data.mine && (
        <p className="mt-4 flex flex-wrap items-center gap-3 text-[15px]">
          {data.is_public ? "다른 사람에게 이렇게 보여요." : "아직 비공개라서 나만 볼 수 있어요. 공개하면 이렇게 보여요."}
          <Link href="/collection" className={buttonClass}>
            내 수집함으로
          </Link>
        </p>
      )}
      {!reviews && <EmptyBox className="mt-7">아직 수집함을 공개하지 않았어요.</EmptyBox>}
      {reviews?.length === 0 && <EmptyBox className="mt-7">아직 공개한 후기가 없어요.</EmptyBox>}
      <ul className="mt-7 grid items-start gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {reviews?.map((review) => (
          <SharedReview key={review.id} review={review} />
        ))}
      </ul>
    </>
  );
}

function SharedReview({ review }) {
  const place = review.shop_name && [review.region, review.shop_name].filter(Boolean).join(" ");
  const details = [boughtText(review), place].filter(Boolean).join(" · ");
  return (
    <li className="overflow-hidden rounded-2xl bg-white">
      {review.photo_url && (
        // eslint-disable-next-line @next/next/no-img-element -- 잠깐만 열리는 주소라서 next/image를 쓰지 않는다.
        <img src={review.photo_url} alt={`${review.series.name} 후기 사진`} className="h-60 w-full bg-photo object-cover" />
      )}
      <div className="p-5">
        <p className="text-sm text-sub">{review.series.works.name}</p>
        <h2 className="text-lg wrap-anywhere">
          <Link href={`/series/${review.series_id}`} className="underline underline-offset-4">
            {review.series.name}
          </Link>
        </h2>
        {review.body && <p className="mt-2 whitespace-pre-line wrap-anywhere">{review.body}</p>}
        <ul aria-label="산 것" className="mt-2.5 flex flex-wrap gap-1.5">
          {review.items.map((item) => (
            <li key={item.id} className="rounded-full bg-bg px-2.5 py-0.5 text-sm">
              {item.name}
            </li>
          ))}
        </ul>
        {details && <p className="mt-2 text-sm text-sub">{details}</p>}
      </div>
    </li>
  );
}
