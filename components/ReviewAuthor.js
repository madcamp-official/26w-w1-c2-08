"use client";

import Link from "next/link";
import Avatar from "@/components/Avatar";
import { useSession } from "@/components/Session";
import TitleTag from "@/components/TitleTag";
import { shortDate } from "@/lib/format";

// 쓴 사람의 프로필 사진과 이름, 쓴 날, 내 후기면 공개 여부. 사진이나 이름을 누르면 그 사람의 프로필(수집함)로 간다.
// wide면 이름 옆의 빈 곳을 눌러도 간다. 내 후기면 방금 바꾼 프로필이 바로 보이게 내 정보에서 읽는다.
export default function ReviewAuthor({ review, className = "", avatarClassName = "size-6", wide = false }) {
  const { user } = useSession();
  const author = review.mine && user ? user : review.author;
  const writtenOn = new Date(review.created_at).toLocaleDateString("sv-SE", { timeZone: "Asia/Seoul" });
  return (
    <div className={`flex items-center gap-2 text-sub ${className}`}>
      {/* relative z-10이 있어야 카드 전체를 덮은 링크 위에서도 따로 눌린다. */}
      <Link
        href={`/collection/${review.user_id}`}
        aria-label={`${review.nickname} 님의 프로필`}
        className={`relative z-10 -my-1 -ml-1 flex min-w-0 items-center gap-2 rounded-full py-1 pr-2.5 pl-1 hover:bg-bg active:scale-95 ${wide ? "flex-1" : ""}`}
      >
        <Avatar path={author.photo_path} character={author.character} className={avatarClassName} />
        <span className="min-w-0">
          <b className="block truncate font-semibold text-ink">{author.nickname}</b>
          <TitleTag small title={author.title} />
        </span>
      </Link>
      {/* 좁은 카드에서는 이름과 칭호 자리가 모자라지 않게 날짜와 공개 여부를 위아래로 놓는다. */}
      <span className={`flex shrink-0 gap-x-2 ${wide ? "flex-col items-end" : "items-center"}`}>
        {shortDate(writtenOn)}
        {review.mine && (
          <span className="rounded-md border border-edge px-1.5 text-xs leading-[18px] font-medium text-ink">{review.is_public ? "공개" : "나만 보기"}</span>
        )}
      </span>
    </div>
  );
}
